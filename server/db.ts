import { eq, and, desc, sql, count, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  leads, InsertLead, Lead,
  campaigns, InsertCampaign, Campaign,
  campaignSteps, InsertCampaignStep, CampaignStep,
  emailLogs, InsertEmailLog, EmailLog,
  campaignLeads, InsertCampaignLead, CampaignLead,
  websiteAudits, InsertWebsiteAudit, WebsiteAudit,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER HELPERS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) { values.lastSignedIn = new Date(); }
    if (Object.keys(updateSet).length === 0) { updateSet.lastSignedIn = new Date(); }
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ LEAD HELPERS ============

export async function createLead(lead: InsertLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(leads).values(lead);
  return result[0].insertId;
}

export async function createLeadsBulk(leadsData: InsertLead[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (leadsData.length === 0) return [];
  await db.insert(leads).values(leadsData);
  return true;
}

export async function getLeadsByUser(userId: number, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leads).where(eq(leads.userId, userId)).orderBy(desc(leads.createdAt)).limit(limit).offset(offset);
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0];
}

export async function updateLead(id: number, data: Partial<InsertLead>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(leads).set(data).where(eq(leads.id, id));
}

export async function deleteLeads(ids: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(leads).where(inArray(leads.id, ids));
}

export async function getLeadCountByUser(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(leads).where(eq(leads.userId, userId));
  return result[0]?.count ?? 0;
}

// ============ CAMPAIGN HELPERS ============

export async function createCampaign(campaign: InsertCampaign) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(campaigns).values(campaign);
  return result[0].insertId;
}

export async function getCampaignsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt));
}

export async function getCampaignById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  return result[0];
}

export async function updateCampaign(id: number, data: Partial<InsertCampaign>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaigns).set(data).where(eq(campaigns.id, id));
}

// ============ CAMPAIGN STEPS HELPERS ============

export async function createCampaignStep(step: InsertCampaignStep) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(campaignSteps).values(step);
  return result[0].insertId;
}

export async function getCampaignSteps(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaignSteps).where(eq(campaignSteps.campaignId, campaignId)).orderBy(campaignSteps.stepNumber);
}

export async function updateCampaignStep(id: number, data: Partial<InsertCampaignStep>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaignSteps).set(data).where(eq(campaignSteps.id, id));
}

export async function deleteCampaignStep(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(campaignSteps).where(eq(campaignSteps.id, id));
}

// ============ CAMPAIGN LEADS HELPERS ============

export async function addLeadsToCampaign(campaignId: number, leadIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const values = leadIds.map(leadId => ({ campaignId, leadId, currentStep: 0 }));
  await db.insert(campaignLeads).values(values);
}

export async function getCampaignLeads(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaignLeads).where(eq(campaignLeads.campaignId, campaignId));
}

export async function updateCampaignLead(id: number, data: Partial<InsertCampaignLead>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaignLeads).set(data).where(eq(campaignLeads.id, id));
}

export async function getActiveCampaignLeads(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaignLeads)
    .where(and(eq(campaignLeads.campaignId, campaignId), eq(campaignLeads.status, "active")));
}

// ============ EMAIL LOG HELPERS ============

export async function createEmailLog(log: InsertEmailLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(emailLogs).values(log);
  return result[0].insertId;
}

export async function getEmailLogsByCampaign(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emailLogs).where(eq(emailLogs.campaignId, campaignId)).orderBy(desc(emailLogs.createdAt));
}

export async function getEmailLogsByLead(leadId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emailLogs).where(eq(emailLogs.leadId, leadId)).orderBy(desc(emailLogs.createdAt));
}

export async function updateEmailLog(id: number, data: Partial<InsertEmailLog>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(emailLogs).set(data).where(eq(emailLogs.id, id));
}

export async function getEmailStatsByUser(userId: number) {
  const db = await getDb();
  if (!db) return { sent: 0, opened: 0, replied: 0 };
  const userCampaigns = await db.select({ id: campaigns.id }).from(campaigns).where(eq(campaigns.userId, userId));
  if (userCampaigns.length === 0) return { sent: 0, opened: 0, replied: 0 };
  const campaignIds = userCampaigns.map(c => c.id);
  const sentResult = await db.select({ count: count() }).from(emailLogs)
    .where(and(inArray(emailLogs.campaignId, campaignIds), eq(emailLogs.status, "sent")));
  const openedResult = await db.select({ count: count() }).from(emailLogs)
    .where(and(inArray(emailLogs.campaignId, campaignIds), eq(emailLogs.status, "opened")));
  const repliedResult = await db.select({ count: count() }).from(emailLogs)
    .where(and(inArray(emailLogs.campaignId, campaignIds), eq(emailLogs.status, "replied")));
  return {
    sent: sentResult[0]?.count ?? 0,
    opened: openedResult[0]?.count ?? 0,
    replied: repliedResult[0]?.count ?? 0,
  };
}

// ============ WEBSITE AUDIT HELPERS ============

export async function createWebsiteAudit(audit: InsertWebsiteAudit) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(websiteAudits).values(audit);
  return result[0].insertId;
}

export async function getWebsiteAuditsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(websiteAudits).where(eq(websiteAudits.userId, userId)).orderBy(desc(websiteAudits.createdAt));
}

export async function updateWebsiteAudit(id: number, data: Partial<InsertWebsiteAudit>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(websiteAudits).set(data).where(eq(websiteAudits.id, id));
}

// ============ DASHBOARD STATS ============

export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalLeads: 0, emailsSent: 0, openRate: 0, pipelineValue: 0 };

  const leadCount = await db.select({ count: count() }).from(leads).where(eq(leads.userId, userId));
  const pipelineResult = await db.select({ total: sql<number>`COALESCE(SUM(${leads.pipelineValue}), 0)` })
    .from(leads).where(eq(leads.userId, userId));

  const userCampaigns = await db.select({ id: campaigns.id }).from(campaigns).where(eq(campaigns.userId, userId));
  let emailsSent = 0;
  let emailsOpened = 0;

  if (userCampaigns.length > 0) {
    const campaignIds = userCampaigns.map(c => c.id);
    const sentResult = await db.select({ count: count() }).from(emailLogs)
      .where(inArray(emailLogs.campaignId, campaignIds));
    const openedResult = await db.select({ count: count() }).from(emailLogs)
      .where(and(inArray(emailLogs.campaignId, campaignIds), eq(emailLogs.status, "opened")));
    emailsSent = sentResult[0]?.count ?? 0;
    emailsOpened = openedResult[0]?.count ?? 0;
  }

  const openRate = emailsSent > 0 ? Math.round((emailsOpened / emailsSent) * 100) : 0;

  return {
    totalLeads: leadCount[0]?.count ?? 0,
    emailsSent,
    openRate,
    pipelineValue: pipelineResult[0]?.total ?? 0,
  };
}
