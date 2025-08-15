import {
  users,
  caretakerProfiles,
  doctorProfiles,
  requests,
  referrals,
  payments,
  notifications,
  marketingAssets,
  type User,
  type UpsertUser,
  type CaretakerProfile,
  type DoctorProfile,
  type Request,
  type Referral,
  type Payment,
  type Notification,
  type MarketingAsset,
  type InsertCaretakerProfile,
  type InsertDoctorProfile,
  type InsertRequest,
  type InsertReferral,
  type InsertPayment,
  type InsertNotification,
  type InsertMarketingAsset,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Profile operations
  getCaretakerProfile(userId: string): Promise<CaretakerProfile | undefined>;
  createCaretakerProfile(profile: InsertCaretakerProfile): Promise<CaretakerProfile>;
  updateCaretakerProfile(userId: string, updates: Partial<InsertCaretakerProfile>): Promise<CaretakerProfile>;
  
  getDoctorProfile(userId: string): Promise<DoctorProfile | undefined>;
  createDoctorProfile(profile: InsertDoctorProfile): Promise<DoctorProfile>;
  updateDoctorProfile(userId: string, updates: Partial<InsertDoctorProfile>): Promise<DoctorProfile>;
  
  // Request operations
  getRequests(filters?: { status?: string; caretakerId?: string }): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request>;
  
  // Referral operations
  getReferrals(filters?: { doctorId?: string; status?: string }): Promise<Referral[]>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  updateReferral(id: string, updates: Partial<InsertReferral>): Promise<Referral>;
  
  // Payment operations
  getPayments(caretakerId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  
  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<void>;
  
  // Marketing asset operations
  getMarketingAssets(filters?: { doctorId?: string; status?: string }): Promise<MarketingAsset[]>;
  createMarketingAsset(asset: InsertMarketingAsset): Promise<MarketingAsset>;
  updateMarketingAsset(id: string, updates: Partial<InsertMarketingAsset>): Promise<MarketingAsset>;
  
  // Dashboard metrics
  getCaretakerMetrics(caretakerId: string): Promise<{
    todayRequests: number;
    acceptedRequests: number;
    inProgressRequests: number;
    todayEarnings: number;
  }>;
  
  getDoctorMetrics(doctorId: string): Promise<{
    totalReferrals: number;
    conversionRate: number;
    avgAssignmentTime: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Profile operations
  async getCaretakerProfile(userId: string): Promise<CaretakerProfile | undefined> {
    const [profile] = await db
      .select()
      .from(caretakerProfiles)
      .where(eq(caretakerProfiles.userId, userId));
    return profile;
  }

  async createCaretakerProfile(profile: InsertCaretakerProfile): Promise<CaretakerProfile> {
    const [created] = await db
      .insert(caretakerProfiles)
      .values(profile)
      .returning();
    return created;
  }

  async updateCaretakerProfile(userId: string, updates: Partial<InsertCaretakerProfile>): Promise<CaretakerProfile> {
    const [updated] = await db
      .update(caretakerProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(caretakerProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getDoctorProfile(userId: string): Promise<DoctorProfile | undefined> {
    const [profile] = await db
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.userId, userId));
    return profile;
  }

  async createDoctorProfile(profile: InsertDoctorProfile): Promise<DoctorProfile> {
    const [created] = await db
      .insert(doctorProfiles)
      .values(profile)
      .returning();
    return created;
  }

  async updateDoctorProfile(userId: string, updates: Partial<InsertDoctorProfile>): Promise<DoctorProfile> {
    const [updated] = await db
      .update(doctorProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(doctorProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Request operations
  async getRequests(filters?: { status?: string; caretakerId?: string }): Promise<Request[]> {
    let query = db.select().from(requests);
    
    if (filters?.status || filters?.caretakerId) {
      const conditions = [];
      if (filters.status) conditions.push(eq(requests.status, filters.status as any));
      if (filters.caretakerId) conditions.push(eq(requests.caretakerId, filters.caretakerId));
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(requests.createdAt));
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const [created] = await db
      .insert(requests)
      .values(request)
      .returning();
    return created;
  }

  async updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request> {
    const [updated] = await db
      .update(requests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(requests.id, id))
      .returning();
    return updated;
  }

  // Referral operations
  async getReferrals(filters?: { doctorId?: string; status?: string }): Promise<Referral[]> {
    let query = db.select().from(referrals);
    
    if (filters?.doctorId || filters?.status) {
      const conditions = [];
      if (filters.doctorId) conditions.push(eq(referrals.doctorId, filters.doctorId));
      if (filters.status) conditions.push(eq(referrals.status, filters.status as any));
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(referrals.createdAt));
  }

  async createReferral(referral: InsertReferral): Promise<Referral> {
    const [created] = await db
      .insert(referrals)
      .values(referral)
      .returning();
    return created;
  }

  async updateReferral(id: string, updates: Partial<InsertReferral>): Promise<Referral> {
    const [updated] = await db
      .update(referrals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(referrals.id, id))
      .returning();
    return updated;
  }

  // Payment operations
  async getPayments(caretakerId: string): Promise<Payment[]> {
    return db
      .select()
      .from(payments)
      .where(eq(payments.caretakerId, caretakerId))
      .orderBy(desc(payments.createdAt));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [created] = await db
      .insert(payments)
      .values(payment)
      .returning();
    return created;
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return created;
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }

  // Marketing asset operations
  async getMarketingAssets(filters?: { doctorId?: string; status?: string }): Promise<MarketingAsset[]> {
    let query = db.select().from(marketingAssets);
    
    if (filters?.doctorId || filters?.status) {
      const conditions = [];
      if (filters.doctorId) conditions.push(eq(marketingAssets.doctorId, filters.doctorId));
      if (filters.status) conditions.push(eq(marketingAssets.status, filters.status as any));
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(marketingAssets.createdAt));
  }

  async createMarketingAsset(asset: InsertMarketingAsset): Promise<MarketingAsset> {
    const [created] = await db
      .insert(marketingAssets)
      .values(asset)
      .returning();
    return created;
  }

  async updateMarketingAsset(id: string, updates: Partial<InsertMarketingAsset>): Promise<MarketingAsset> {
    const [updated] = await db
      .update(marketingAssets)
      .set(updates)
      .where(eq(marketingAssets.id, id))
      .returning();
    return updated;
  }

  // Dashboard metrics
  async getCaretakerMetrics(caretakerId: string): Promise<{
    todayRequests: number;
    acceptedRequests: number;
    inProgressRequests: number;
    todayEarnings: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [todayRequests, acceptedRequests, inProgressRequests, todayEarnings] = await Promise.all([
      db.select({ count: sql<number>`count(*)` })
        .from(requests)
        .where(and(
          eq(requests.caretakerId, caretakerId),
          sql`DATE(${requests.createdAt}) = DATE(${today})`
        )),
      db.select({ count: sql<number>`count(*)` })
        .from(requests)
        .where(and(
          eq(requests.caretakerId, caretakerId),
          eq(requests.status, 'ACCEPTED')
        )),
      db.select({ count: sql<number>`count(*)` })
        .from(requests)
        .where(and(
          eq(requests.caretakerId, caretakerId),
          eq(requests.status, 'IN_PROGRESS')
        )),
      db.select({ sum: sql<number>`COALESCE(SUM(${payments.amount}), 0)` })
        .from(payments)
        .where(and(
          eq(payments.caretakerId, caretakerId),
          sql`DATE(${payments.createdAt}) = DATE(${today})`
        ))
    ]);

    return {
      todayRequests: Number(todayRequests[0]?.count || 0),
      acceptedRequests: Number(acceptedRequests[0]?.count || 0),
      inProgressRequests: Number(inProgressRequests[0]?.count || 0),
      todayEarnings: Number(todayEarnings[0]?.sum || 0),
    };
  }

  async getDoctorMetrics(doctorId: string): Promise<{
    totalReferrals: number;
    conversionRate: number;
    avgAssignmentTime: number;
  }> {
    const [totalReferrals, assignedReferrals] = await Promise.all([
      db.select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(eq(referrals.doctorId, doctorId)),
      db.select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(and(
          eq(referrals.doctorId, doctorId),
          eq(referrals.status, 'ASSIGNED')
        ))
    ]);

    const total = Number(totalReferrals[0]?.count || 0);
    const assigned = Number(assignedReferrals[0]?.count || 0);
    const conversionRate = total > 0 ? (assigned / total) * 100 : 0;

    return {
      totalReferrals: total,
      conversionRate: Math.round(conversionRate),
      avgAssignmentTime: 2.4, // Mock value for now
    };
  }
}

export const storage = new DatabaseStorage();
