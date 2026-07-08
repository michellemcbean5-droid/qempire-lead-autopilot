import { Request, Response } from "express";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { campaigns, campaignLeads, campaignSteps, emailLogs, leads } from "../drizzle/schema";
import { generateEmailWithAI } from "./ai";
import { notifyOwner } from "./_core/notification";
import { sdk } from "./_core/sdk";

/**
 * Scheduled follow-up handler.
 * Called by the Heartbeat cron system at /api/scheduled/followUp.
 * Processes all active campaigns and sends the next follow-up email
 * to leads whose delay has elapsed since their last email.
 */
export async function handleScheduledFollowUp(req: Request, res: Response) {
  try {
    const user = await sdk.authenticateRequest(req);
    if (!user || !("isCron" in user) || !user.isCron || !user.taskUid) {
      return res.status(403).json({ error: "cron-only" });
    }

    if (!process.env.DATABASE_URL) {
      return res.status(500).json({ error: "Database not configured" });
    }

    const db = drizzle(process.env.DATABASE_URL);

    // Find the campaign associated with this cron task
    const campaign = (await db.select().from(campaigns)
      .where(eq(campaigns.scheduleCronTaskUid, user.taskUid)).limit(1))[0];

    if (!campaign) {
      return res.json({ ok: true, skipped: "orphan" });
    }

    if (campaign.status !== "active") {
      return res.json({ ok: true, skipped: "campaign_not_active" });
    }

    // Get campaign steps
    const steps = await db.select().from(campaignSteps)
      .where(eq(campaignSteps.campaignId, campaign.id));

    if (steps.length === 0) {
      return res.json({ ok: true, skipped: "no_steps" });
    }

    // Get active campaign leads
    const activeCampaignLeads = await db.select().from(campaignLeads)
      .where(and(
        eq(campaignLeads.campaignId, campaign.id),
        eq(campaignLeads.status, "active")
      ));

    let emailsSent = 0;
    let leadsCompleted = 0;

    for (const cl of activeCampaignLeads) {
      const currentStep = cl.currentStep || 0;
      const nextStep = currentStep + 1;

      // Check if there's a next step
      if (nextStep > steps.length) {
        // Lead has completed all steps
        await db.update(campaignLeads)
          .set({ status: "completed" })
          .where(eq(campaignLeads.id, cl.id));
        leadsCompleted++;
        continue;
      }

      const step = steps.find(s => s.stepNumber === nextStep);
      if (!step) continue;

      // Check delay
      const delayMs = (step.delayHours || 24) * 60 * 60 * 1000;
      const lastSent = cl.lastEmailSentAt ? new Date(cl.lastEmailSentAt).getTime() : 0;
      const now = Date.now();

      if (lastSent > 0 && (now - lastSent) < delayMs) {
        continue; // Not enough time has passed
      }

      // Get lead info
      const lead = (await db.select().from(leads).where(eq(leads.id, cl.leadId)).limit(1))[0];
      if (!lead) continue;

      // Generate or use template email
      let subject = step.subject;
      let body = step.bodyTemplate;

      if (!subject || !body) {
        const generated = await generateEmailWithAI(
          {
            name: lead.name || "",
            company: lead.company || "",
            role: lead.role || "",
            industry: lead.industry || "",
          },
          nextStep,
          steps.length
        );
        subject = subject || generated.subject;
        body = body || generated.body;
      }

      // Create email log
      await db.insert(emailLogs).values({
        campaignId: campaign.id,
        leadId: cl.leadId,
        stepNumber: nextStep,
        subject,
        body,
        status: "sent",
        sentAt: new Date(),
      });

      // Update campaign lead progress
      await db.update(campaignLeads)
        .set({ currentStep: nextStep, lastEmailSentAt: new Date() })
        .where(eq(campaignLeads.id, cl.id));

      emailsSent++;
    }

    // Update campaign stats
    if (emailsSent > 0) {
      await db.update(campaigns)
        .set({ emailsSent: (campaign.emailsSent || 0) + emailsSent })
        .where(eq(campaigns.id, campaign.id));
    }

    // Check if all leads are done
    if (leadsCompleted > 0 && activeCampaignLeads.length === leadsCompleted) {
      await db.update(campaigns)
        .set({ status: "completed" })
        .where(eq(campaigns.id, campaign.id));

      await notifyOwner({
        title: "Campaign Completed",
        content: `Campaign "${campaign.name}" has completed all follow-up sequences for all leads.`,
      });
    }

    res.json({
      ok: true,
      emailsSent,
      leadsCompleted,
      campaignId: campaign.id,
    });
  } catch (error: any) {
    console.error("[ScheduledFollowUp] Error:", error);
    res.status(500).json({
      error: error.message || "Unknown error",
      stack: error.stack,
      context: { url: req.url, taskUid: req.body?.taskUid },
      timestamp: new Date().toISOString(),
    });
  }
}
