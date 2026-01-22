import { users, brokerProfiles, leads, leadNotes, socialPosts, appointments, type User, type InsertUser, type BrokerProfile, type InsertBrokerProfile, type Lead, type InsertLead, type LeadNote, type InsertLeadNote, type SocialPost, type InsertSocialPost, type Appointment, type InsertAppointment } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getBrokerProfile(userId: number): Promise<BrokerProfile | undefined>;
  getBrokerProfileById(id: number): Promise<BrokerProfile | undefined>;
  createBrokerProfile(profile: InsertBrokerProfile): Promise<BrokerProfile>;
  updateBrokerProfile(id: number, profile: Partial<InsertBrokerProfile>): Promise<BrokerProfile>;
  listBrokerProfiles(): Promise<BrokerProfile[]>;

  createLead(lead: InsertLead): Promise<Lead>;
  getLead(id: number): Promise<Lead | undefined>;
  listLeads(): Promise<Lead[]>;
  listLeadsForBroker(brokerId: number): Promise<Lead[]>;
  updateLeadStatus(id: number, status: string): Promise<Lead>;

  addLeadNote(note: InsertLeadNote): Promise<LeadNote>;
  getLeadNotes(leadId: number): Promise<LeadNote[]>;

  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
  listSocialPosts(brokerId: number, month: number, year: number): Promise<SocialPost[]>;

  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  listAppointmentsForBroker(brokerId: number): Promise<Appointment[]>;
  updateAppointmentStatus(id: number, status: "Pending" | "Confirmed" | "Cancelled" | "Completed"): Promise<Appointment>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBrokerProfile(userId: number): Promise<BrokerProfile | undefined> {
    const [profile] = await db.select().from(brokerProfiles).where(eq(brokerProfiles.userId, userId));
    return profile;
  }

  async getBrokerProfileById(id: number): Promise<BrokerProfile | undefined> {
    const [profile] = await db.select().from(brokerProfiles).where(eq(brokerProfiles.id, id));
    return profile;
  }

  async createBrokerProfile(profile: InsertBrokerProfile): Promise<BrokerProfile> {
    const [newProfile] = await db.insert(brokerProfiles).values(profile).returning();
    return newProfile;
  }

  async getBrokerProfileBySlug(slug: string): Promise<BrokerProfile | undefined> {
    const [profile] = await db.select().from(brokerProfiles).where(eq(brokerProfiles.slug, slug));
    return profile;
  }

  async updateBrokerProfile(id: number, updates: Partial<InsertBrokerProfile>): Promise<BrokerProfile> {
    const [updated] = await db.update(brokerProfiles).set(updates).where(eq(brokerProfiles.id, id)).returning();
    return updated;
  }

  async listBrokerProfiles(): Promise<BrokerProfile[]> {
    return await db.select().from(brokerProfiles);
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }

  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async listLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async listLeadsForBroker(brokerId: number): Promise<Lead[]> {
    return await db.select().from(leads).where(eq(leads.brokerId, brokerId)).orderBy(desc(leads.createdAt));
  }

  async updateLeadStatus(id: number, status: "New" | "Contacted" | "In Progress" | "Converted" | "Lost"): Promise<Lead> {
    const [updated] = await db.update(leads).set({ status }).where(eq(leads.id, id)).returning();
    return updated;
  }

  async addLeadNote(note: InsertLeadNote): Promise<LeadNote> {
    const [newNote] = await db.insert(leadNotes).values(note).returning();
    return newNote;
  }

  async getLeadNotes(leadId: number): Promise<LeadNote[]> {
    return await db.select().from(leadNotes).where(eq(leadNotes.leadId, leadId)).orderBy(desc(leadNotes.createdAt));
  }

  async createSocialPost(post: InsertSocialPost): Promise<SocialPost> {
    const [newPost] = await db.insert(socialPosts).values(post).returning();
    return newPost;
  }

  async listSocialPosts(brokerId: number, month: number, year: number): Promise<SocialPost[]> {
    return await db.select().from(socialPosts).where(and(eq(socialPosts.brokerId, brokerId), eq(socialPosts.month, month), eq(socialPosts.year, year)));
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async listAppointmentsForBroker(brokerId: number): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.brokerId, brokerId)).orderBy(desc(appointments.date));
  }

  async updateAppointmentStatus(id: number, status: "Pending" | "Confirmed" | "Cancelled" | "Completed"): Promise<Appointment> {
    const [updated] = await db.update(appointments).set({ status }).where(eq(appointments.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
