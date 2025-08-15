import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enums
export const userRoleEnum = pgEnum('user_role', ['caretaker', 'doctor']);
export const requestStatusEnum = pgEnum('request_status', ['NEW', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
export const referralStatusEnum = pgEnum('referral_status', ['SUBMITTED', 'IN_REVIEW', 'ASSIGNED', 'COMPLETED', 'CANCELLED']);
export const paymentStatusEnum = pgEnum('payment_status', ['PENDING', 'PAID']);
export const marketingAssetStatusEnum = pgEnum('marketing_asset_status', ['PENDING', 'APPROVED', 'REJECTED']);
export const marketingAssetTypeEnum = pgEnum('marketing_asset_type', ['logo', 'banner', 'blurb']);

// Core tables
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull(),
  phone: varchar("phone"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const caretakerProfiles = pgTable("caretaker_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  services: text("services").array().default([]),
  experienceYears: integer("experience_years").default(0),
  address: text("address"),
  docsUrl: varchar("docs_url"),
  availability: boolean("availability").default(false),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const doctorProfiles = pgTable("doctor_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  hospitalName: varchar("hospital_name"),
  specialization: varchar("specialization"),
  address: text("address"),
  website: varchar("website"),
  logoUrl: varchar("logo_url"),
  banners: text("banners").array().default([]),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  details: text("details"),
  area: varchar("area"),
  scheduledAt: timestamp("scheduled_at"),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  status: requestStatusEnum("status").default('NEW'),
  caretakerId: varchar("caretaker_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  doctorId: varchar("doctor_id").references(() => users.id).notNull(),
  patientName: varchar("patient_name").notNull(),
  patientAge: integer("patient_age"),
  contact: varchar("contact"),
  serviceNeeded: varchar("service_needed").notNull(),
  notes: text("notes"),
  status: referralStatusEnum("status").default('SUBMITTED'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caretakerId: varchar("caretaker_id").references(() => users.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  status: paymentStatusEnum("status").default('PENDING'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(),
  title: varchar("title").notNull(),
  body: text("body"),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const marketingAssets = pgTable("marketing_assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  doctorId: varchar("doctor_id").references(() => users.id).notNull(),
  type: marketingAssetTypeEnum("type").notNull(),
  url: varchar("url"),
  text: text("text"),
  status: marketingAssetStatusEnum("status").default('PENDING'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const upsertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCaretakerProfileSchema = createInsertSchema(caretakerProfiles).omit({
  id: true,
  updatedAt: true,
});

export const insertDoctorProfileSchema = createInsertSchema(doctorProfiles).omit({
  id: true,
  updatedAt: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertMarketingAssetSchema = createInsertSchema(marketingAssets).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type CaretakerProfile = typeof caretakerProfiles.$inferSelect;
export type DoctorProfile = typeof doctorProfiles.$inferSelect;
export type Request = typeof requests.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type MarketingAsset = typeof marketingAssets.$inferSelect;

export type InsertCaretakerProfile = z.infer<typeof insertCaretakerProfileSchema>;
export type InsertDoctorProfile = z.infer<typeof insertDoctorProfileSchema>;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type InsertMarketingAsset = z.infer<typeof insertMarketingAssetSchema>;
