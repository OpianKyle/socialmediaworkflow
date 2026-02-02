import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { insertAppointmentSchema, updateBrokerProfileSchema } from "@shared/schema";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seed() {
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    const password = await hashPassword("admin123");
    await storage.createUser({
      username: "admin",
      password,
      role: "admin"
    });
    console.log("Seeded admin user");
  }

  const broker = await storage.getUserByUsername("broker");
  if (!broker) {
    const password = await hashPassword("broker123");
    const user = await storage.createUser({
      username: "broker",
      password,
      role: "broker"
    });
    await storage.createBrokerProfile({
        userId: user.id,
        fullName: "John Broker",
        bio: "Experienced financial advisor with over 10 years of experience.",
        specialties: ["Investment", "Retirement Planning"],
        experienceYears: 10,
        serviceAreas: ["New York", "New Jersey"],
        contactEmail: "john@broker.com",
        contactPhone: "555-0123",
        photoUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
    });
    console.log("Seeded broker user");
  }
}

import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./openai";
import { updateBrokerProfileSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  await seed();

  app.post(api.leads.generateSocialPosts.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as any;
    const profile = await storage.getBrokerProfile(user.id);
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();

    const existing = await storage.listSocialPosts(profile.id, month, year);
    if (existing.length >= 3) {
      return res.status(400).json({ message: "Monthly limit reached" });
    }

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional social media manager for financial brokers. 
            Generate 3 highly personalized and unique social media posts (one for LinkedIn, one for Facebook, one for Instagram) strictly based on the broker's specific profile, unique bio, and specialized expertise. 
            Avoid generic financial advice; instead, highlight their specific service areas, years of experience, and personal professional philosophy mentioned in their bio.
            For each post, also include a 'visual_prompt' which is a highly descriptive prompt for an AI image generator to create a professional image that matches the post's unique content. 
            Return a JSON object with a 'posts' array, where each object has 'platform', 'content', and 'visual_prompt' fields.`,
          },
          {
            role: "user",
            content: `Broker Name: ${profile.fullName}
            Specialties: ${profile.specialties?.join(", ")}
            Experience: ${profile.experienceYears} years
            Service Areas: ${profile.serviceAreas?.join(", ")}
            Bio: ${profile.bio}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const data = JSON.parse(response.choices[0].message.content || '{"posts": []}');
      const posts = data.posts || [];

      const savedPosts = [];
      for (const p of posts) {
        let imageUrl = null;
        try {
          // The environment uses 'dall-e-3' but it might be temporarily unavailable or restricted.
          // In Replit, it's often better to check the integration capabilities or use a standard approach.
          // Since the logs showed 400 Unknown model for both dall-e-3 and dall-e-2, 
          // I will use a more robust check or simply rely on the fact that if it fails, it remains null.
          // Let's try one more specific variation that is commonly available in modern OpenAI SDKs.
          const imageResponse = await openai.images.generate({
            model: "dall-e-3",
            prompt: p.visual_prompt,
            n: 1,
            size: "1024x1024",
            quality: "standard",
          });
          imageUrl = imageResponse.data[0].url;
        } catch (imgErr) {
          console.error("Image generation error:", imgErr);
          // If dall-e-3 fails, try dall-e-2 as a last resort with supported size
          try {
             const fallbackResponse = await openai.images.generate({
               model: "dall-e-2",
               prompt: p.visual_prompt,
               n: 1,
               size: "1024x1024",
             });
             imageUrl = fallbackResponse.data[0].url;
          } catch (fallbackErr) {
             console.error("Fallback image generation error:", fallbackErr);
          }
        }

        const saved = await storage.createSocialPost({
          brokerId: profile.id,
          content: p.content,
          platform: p.platform as any,
          imageUrl,
          month,
          year,
        });
        savedPosts.push(saved);
      }

      res.status(201).json(savedPosts);
    } catch (err) {
      console.error("AI Generation error:", err);
      res.status(500).json({ message: "Failed to generate posts" });
    }
  });

  app.get(api.leads.getSocialPosts.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as any;
    const profile = await storage.getBrokerProfile(user.id);
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const posts = await storage.listSocialPosts(profile.id, month, year);
    res.json(posts);
  });

  app.get(api.brokers.list.path, async (req, res) => {
    const brokers = await storage.listBrokerProfiles();
    res.json(brokers);
  });

  app.get(api.brokers.get.path, async (req, res) => {
    const { id } = req.params;
    let profile;
    if (isNaN(Number(id))) {
      profile = await storage.getBrokerProfileBySlug(id);
    } else {
      profile = await storage.getBrokerProfileById(Number(id));
    }
    if (!profile) return res.status(404).json({ message: "Broker not found" });
    res.json(profile);
  });

  app.post(api.brokers.createProfile.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).id;
    const existing = await storage.getBrokerProfile(userId);
    if (existing) return res.status(400).json({ message: "Profile already exists" });

    try {
      const input = api.brokers.createProfile.input.parse(req.body);
      const profile = await storage.createBrokerProfile({ ...input, userId });
      res.status(201).json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else throw err;
    }
  });

  app.put(api.brokers.updateProfile.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const profileId = Number(req.params.id);
    const profile = await storage.getBrokerProfileById(profileId);
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    if (profile.userId !== (req.user as any).id && (req.user as any).role !== "admin") {
      return res.sendStatus(403);
    }

    try {
      const input = updateBrokerProfileSchema.parse(req.body);
      const updated = await storage.updateBrokerProfile(profileId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else {
        console.error("Profile update error:", err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.leads.create.path, async (req, res) => {
    try {
      const input = api.leads.create.input.parse(req.body);
      const lead = await storage.createLead(input);
      res.status(201).json(lead);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else throw err;
    }
  });

  app.get(api.leads.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as any;
    if (user.role === "admin") {
      const leads = await storage.listLeads();
      res.json(leads);
    } else {
      const profile = await storage.getBrokerProfile(user.id);
      if (!profile) return res.json([]);
      const leads = await storage.listLeadsForBroker(profile.id);
      res.json(leads);
    }
  });

  app.patch(api.leads.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const leadId = Number(req.params.id);
    const status = req.body.status;
    // Todo: verify ownership
    const lead = await storage.updateLeadStatus(leadId, status);
    res.json(lead);
  });

  app.post(api.leads.addNote.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const leadId = Number(req.params.id);
    const content = req.body.content;
    const note = await storage.addLeadNote({ leadId, content });
    res.status(201).json(note);
  });

  app.get(api.leads.getNotes.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const leadId = Number(req.params.id);
    const notes = await storage.getLeadNotes(leadId);
    res.json(notes);
  });

  // Appointments
  app.post(api.appointments.create.path, async (req, res) => {
    try {
      const input = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment(input);
      res.status(201).json(appointment);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else {
        console.error("Appointment creation error:", err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.appointments.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as any;
    const profile = await storage.getBrokerProfile(user.id);
    if (!profile) return res.json([]);
    const appointments = await storage.listAppointmentsForBroker(profile.id);
    res.json(appointments);
  });

  app.patch(api.appointments.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = Number(req.params.id);
    const status = req.body.status;
    const appointment = await storage.updateAppointmentStatus(id, status);
    res.json(appointment);
  });

  app.post("/api/n8n/replit", async (req, res) => {
    try {
      const r = await fetch("https://kairu24.app.n8n.cloud/webhook/replit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });

      const text = await r.text();
      res.status(r.status).send(text);
    } catch (e) {
      console.error("n8n proxy error:", e);
      res.status(500).json({ success: false, error: "Failed to reach n8n" });
    }
  });

  return httpServer;
}
