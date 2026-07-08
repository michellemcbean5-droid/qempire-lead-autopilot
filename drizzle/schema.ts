import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Leads table — stores scraped/imported leads
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  company: varchar("company", { length: 255 }),
  website: varchar("website", { length: 512 }),
  role: varchar("role", { length: 255 }),
  industry: varchar("industry", { length: 255 }),
  niche: varchar("niche", { length: 255 }),
  score: mysqlEnum("score", ["hot", "warm", "cold"]).default("cold"),
  scoreSummary: text("scoreSummary"),
  pipelineValue: int("pipelineValue").default(0),
  status: mysqlEnum("status", ["new", "contacted", "replied", "converted", "lost"]).default("new"),
  source: varchar("source", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Campaigns table — email outreach campaigns
 */
export const campaigns = mysqlTable("campaigns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["draft", "active", "paused", "completed"]).default("draft"),
  niche: varchar("niche", { length: 255 }),
  industry: varchar("industry", { length: 255 }),
  totalLeads: int("totalLeads").default(0),
  emailsSent: int("emailsSent").default(0),
  emailsOpened: int("emailsOpened").default(0),
  emailsReplied: int("emailsReplied").default(0),
  conversions: int("conversions").default(0),
  scheduleCronTaskUid: varchar("scheduleCronTaskUid", { length: 65 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;

/**
 * Campaign steps — configurable follow-up sequence steps
 */
export const campaignSteps = mysqlTable("campaign_steps", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  stepNumber: int("stepNumber").notNull(),
  subject: varchar("subject", { length: 512 }),
  bodyTemplate: text("bodyTemplate"),
  delayHours: int("delayHours").default(24),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CampaignStep = typeof campaignSteps.$inferSelect;
export type InsertCampaignStep = typeof campaignSteps.$inferInsert;

/**
 * Email logs — tracks every email sent
 */
export const emailLogs = mysqlTable("email_logs", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  leadId: int("leadId").notNull(),
  stepNumber: int("stepNumber").notNull(),
  subject: varchar("subject", { length: 512 }),
  body: text("body"),
  status: mysqlEnum("status", ["queued", "sent", "opened", "replied", "bounced", "failed"]).default("queued"),
  sentAt: timestamp("sentAt"),
  openedAt: timestamp("openedAt"),
  repliedAt: timestamp("repliedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertEmailLog = typeof emailLogs.$inferInsert;

/**
 * Campaign leads — junction table linking leads to campaigns with their progress
 */
export const campaignLeads = mysqlTable("campaign_leads", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  leadId: int("leadId").notNull(),
  currentStep: int("currentStep").default(0),
  lastEmailSentAt: timestamp("lastEmailSentAt"),
  status: mysqlEnum("status", ["active", "paused", "completed", "replied", "converted"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CampaignLead = typeof campaignLeads.$inferSelect;
export type InsertCampaignLead = typeof campaignLeads.$inferInsert;

/**
 * Website audits — stores audit and competitor analysis results
 */
export const websiteAudits = mysqlTable("website_audits", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  targetUrl: varchar("targetUrl", { length: 512 }).notNull(),
  competitors: json("competitors"),
  auditResult: text("auditResult"),
  strategicPlan: text("strategicPlan"),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WebsiteAudit = typeof websiteAudits.$inferSelect;
export type InsertWebsiteAudit = typeof websiteAudits.$inferInsert;
