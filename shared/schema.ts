import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["admin", "broker"] }).default("broker").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const brokerProfiles = pgTable("broker_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  fullName: text("full_name").notNull(),
  slug: text("slug").unique(),
  bio: text("bio").notNull(),
  specialties: text("specialties").array(),
  experienceYears: integer("experience_years").notNull(),
  serviceAreas: text("service_areas").array(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  photoUrl: text("photo_url"),
  isVerified: boolean("is_verified").default(false),
  // Landing Page Customization
  landingHeroTitle: text("landing_hero_title"),
  landingHeroSubtitle: text("landing_hero_subtitle"),
  landingStatsExperienceLabel: text("landing_stats_experience_label"),
  landingStatsSpecialtiesLabel: text("landing_stats_specialties_label"),
  landingStatsSupportLabel: text("landing_stats_support_label"),
  landingStatsPrivacyLabel: text("landing_stats_privacy_label"),
  // Social Media Links
  socialLinkedIn: text("social_linkedin"),
  socialFacebook: text("social_facebook"),
  socialInstagram: text("social_instagram"),
  socialX: text("social_x"),
  // V2 Customization
  landingExpertiseTitle: text("landing_expertise_title"),
  landingExpertiseSubtitle: text("landing_expertise_subtitle"),
  landingSpecialtiesTitle: text("landing_specialties_title"),
  landingSpecialtiesSubtitle: text("landing_specialties_subtitle"),
  landingPhilosophyTitle: text("landing_philosophy_title"),
  landingPhilosophySubtitle: text("landing_philosophy_subtitle"),
  landingPhilosophyQuote: text("landing_philosophy_quote"),
  landingServicesTitle: text("landing_services_title"),
  landingServicesSubtitle: text("landing_services_subtitle"),
  landingContactTitle: text("landing_contact_title"),
  landingContactSubtitle: text("landing_contact_subtitle"),
  // Layouts
  layoutExpertiseImagePosition: text("layout_expertise_image_position", { enum: ["left", "right"] }).default("right"),
  layoutPhilosophyImagePosition: text("layout_philosophy_image_position", { enum: ["left", "right"] }).default("left"),
  layoutServicesImagePosition: text("layout_services_image_position", { enum: ["left", "right"] }).default("right"),
  // Additional Images
  expertiseImageUrl: text("expertise_image_url"),
  philosophyImageUrl: text("philosophy_image_url"),
  servicesImageUrl: text("services_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  brokerId: integer("broker_id").references(() => brokerProfiles.id), // Assigned broker
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  contactMethod: text("contact_method").notNull(), // Call, WhatsApp, Email
  interestedIn: text("interested_in").notNull(), // Investment, Insurance, etc.
  message: text("message"),
  status: text("status", { enum: ["New", "Contacted", "In Progress", "Converted", "Lost"] }).default("New").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const socialPosts = pgTable("social_posts", {
  id: serial("id").primaryKey(),
  brokerId: integer("broker_id").notNull().references(() => brokerProfiles.id),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  platform: text("platform", { enum: ["LinkedIn", "Facebook", "Instagram", "X"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const leadNotes = pgTable("lead_notes", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull().references(() => leads.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ one }) => ({
  profile: one(brokerProfiles, {
    fields: [users.id],
    references: [brokerProfiles.userId],
  }),
}));

export const brokerProfilesRelations = relations(brokerProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [brokerProfiles.userId],
    references: [users.id],
  }),
  leads: many(leads),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  broker: one(brokerProfiles, {
    fields: [leads.brokerId],
    references: [brokerProfiles.id],
  }),
  notes: many(leadNotes),
}));

export const socialPostsRelations = relations(socialPosts, ({ one }) => ({
  broker: one(brokerProfiles, {
    fields: [socialPosts.brokerId],
    references: [brokerProfiles.id],
  }),
}));

export const leadNotesRelations = relations(leadNotes, ({ one }) => ({
  lead: one(leads, {
    fields: [leadNotes.leadId],
    references: [leads.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true, role: true });

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  brokerId: integer("broker_id").notNull().references(() => brokerProfiles.id),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  date: timestamp("date").notNull(),
  status: text("status", { enum: ["Pending", "Confirmed", "Cancelled", "Completed"] }).default("Pending").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  broker: one(brokerProfiles, {
    fields: [appointments.brokerId],
    references: [brokerProfiles.id],
  }),
}));

export const insertAppointmentSchema = createInsertSchema(appointments, {
  date: z.string().transform((str) => new Date(str)),
}).omit({ id: true, status: true, createdAt: true });

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export const insertBrokerProfileSchema = createInsertSchema(brokerProfiles, {
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens"),
}).omit({ id: true, userId: true, createdAt: true, isVerified: true });

export const updateBrokerProfileSchema = insertBrokerProfileSchema.partial();
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, status: true, createdAt: true });
export const insertLeadNoteSchema = createInsertSchema(leadNotes).omit({ id: true, createdAt: true });
export const insertSocialPostSchema = createInsertSchema(socialPosts).omit({ id: true, createdAt: true });

// === TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type BrokerProfile = typeof brokerProfiles.$inferSelect;
export type InsertBrokerProfile = z.infer<typeof insertBrokerProfileSchema>;

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

export type LeadNote = typeof leadNotes.$inferSelect;
export type InsertLeadNote = z.infer<typeof insertLeadNoteSchema>;

export type SocialPost = typeof socialPosts.$inferSelect;
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;

export type CreateLeadRequest = InsertLead;
export type UpdateLeadStatusRequest = { status: "New" | "Contacted" | "In Progress" | "Converted" | "Lost" };
