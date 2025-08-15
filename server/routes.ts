import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertCaretakerProfileSchema,
  insertDoctorProfileSchema,
  insertRequestSchema,
  insertReferralSchema,
  insertNotificationSchema,
  insertMarketingAssetSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get('/api/caretaker/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const profile = await storage.getCaretakerProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching caretaker profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post('/api/caretaker/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const profileData = insertCaretakerProfileSchema.parse({ ...req.body, userId });
      
      const existingProfile = await storage.getCaretakerProfile(userId);
      let profile;
      
      if (existingProfile) {
        profile = await storage.updateCaretakerProfile(userId, profileData);
      } else {
        profile = await storage.createCaretakerProfile(profileData);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error saving caretaker profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  app.patch('/api/caretaker/toggle-availability', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { availability } = req.body;
      
      const profile = await storage.updateCaretakerProfile(userId, { availability });
      res.json(profile);
    } catch (error) {
      console.error("Error toggling availability:", error);
      res.status(500).json({ message: "Failed to toggle availability" });
    }
  });

  app.get('/api/doctor/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const profile = await storage.getDoctorProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching doctor profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post('/api/doctor/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const profileData = insertDoctorProfileSchema.parse({ ...req.body, userId });
      
      const existingProfile = await storage.getDoctorProfile(userId);
      let profile;
      
      if (existingProfile) {
        profile = await storage.updateDoctorProfile(userId, profileData);
      } else {
        profile = await storage.createDoctorProfile(profileData);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error saving doctor profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  // Request routes
  app.get('/api/requests', isAuthenticated, async (req: any, res) => {
    try {
      const { status, caretakerId } = req.query;
      const filters: any = {};
      if (status) filters.status = status;
      if (caretakerId) filters.caretakerId = caretakerId;
      
      const requests = await storage.getRequests(filters);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.post('/api/requests', isAuthenticated, async (req: any, res) => {
    try {
      const requestData = insertRequestSchema.parse(req.body);
      const request = await storage.createRequest(requestData);
      res.json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  app.patch('/api/requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // If accepting a request, set caretakerId
      if (updates.status === 'ACCEPTED') {
        updates.caretakerId = req.user.id;
      }
      
      const request = await storage.updateRequest(id, updates);
      res.json(request);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(500).json({ message: "Failed to update request" });
    }
  });

  // Referral routes
  app.get('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const { doctorId, status } = req.query;
      const filters: any = {};
      if (doctorId) filters.doctorId = doctorId;
      if (status) filters.status = status;
      
      const referrals = await storage.getReferrals(filters);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const referralData = insertReferralSchema.parse({ ...req.body, doctorId: userId });
      const referral = await storage.createReferral(referralData);
      res.json(referral);
    } catch (error) {
      console.error("Error creating referral:", error);
      res.status(500).json({ message: "Failed to create referral" });
    }
  });

  app.patch('/api/referrals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const referral = await storage.updateReferral(id, updates);
      res.json(referral);
    } catch (error) {
      console.error("Error updating referral:", error);
      res.status(500).json({ message: "Failed to update referral" });
    }
  });

  // Payment routes
  app.get('/api/payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const payments = await storage.getPayments(userId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Marketing asset routes
  app.get('/api/marketing', isAuthenticated, async (req: any, res) => {
    try {
      const { doctorId, status } = req.query;
      const filters: any = {};
      if (doctorId) filters.doctorId = doctorId;
      if (status) filters.status = status;
      
      const assets = await storage.getMarketingAssets(filters);
      res.json(assets);
    } catch (error) {
      console.error("Error fetching marketing assets:", error);
      res.status(500).json({ message: "Failed to fetch marketing assets" });
    }
  });

  app.post('/api/marketing', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const assetData = insertMarketingAssetSchema.parse({ ...req.body, doctorId: userId });
      const asset = await storage.createMarketingAsset(assetData);
      res.json(asset);
    } catch (error) {
      console.error("Error creating marketing asset:", error);
      res.status(500).json({ message: "Failed to create marketing asset" });
    }
  });

  app.patch('/api/marketing/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const asset = await storage.updateMarketingAsset(id, updates);
      res.json(asset);
    } catch (error) {
      console.error("Error updating marketing asset:", error);
      res.status(500).json({ message: "Failed to update marketing asset" });
    }
  });

  // Dashboard metrics routes
  app.get('/api/caretaker/metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const metrics = await storage.getCaretakerMetrics(userId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching caretaker metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  app.get('/api/doctor/metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const metrics = await storage.getDoctorMetrics(userId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching doctor metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
