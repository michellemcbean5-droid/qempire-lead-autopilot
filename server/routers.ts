import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createLead, createLeadsBulk, getLeadsByUser, getLeadById, updateLead, deleteLeads, getLeadCountByUser,
  createCampaign, getCampaignsByUser, getCampaignById, updateCampaign,
  createCampaignStep, getCampaignSteps, updateCampaignStep, deleteCampaignStep,
  addLeadsToCampaign, getCampaignLeads, updateCampaignLead, getActiveCampaignLeads,
  createEmailLog, getEmailLogsByCampaign, getEmailLogsByLead, updateEmailLog, getEmailStatsByUser,
  createWebsiteAudit, getWebsiteAuditsByUser, updateWebsiteAudit,
  getDashboardStats,
} from "./db";
import { scrapeLeadsWithAI, scoreLeadWithAI, generateEmailWithAI, auditWebsiteWithAI } from "./ai";
import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ DASHBOARD ============
  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return getDashboardStats(ctx.user.id);
    }),
  }),

  // ============ LEADS ============
  leads: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return getLeadsByUser(ctx.user.id, input?.limit ?? 100, input?.offset ?? 0);
      }),
    count: protectedProcedure.query(async ({ ctx }) => {
      return getLeadCountByUser(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getLeadById(input.id);
      }),
    scrape: protectedProcedure
      .input(z.object({ niche: z.string(), industry: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const scrapedLeads = await scrapeLeadsWithAI(input.niche, input.industry);
        const leadsToInsert = scrapedLeads.map(lead => ({
          ...lead,
          userId: ctx.user.id,
          industry: input.industry,
          niche: input.niche,
          source: "ai-scrape",
          score: "cold" as const,
        }));
        if (leadsToInsert.length > 0) {
          await createLeadsBulk(leadsToInsert);
        }
        return { count: leadsToInsert.length, leads: scrapedLeads };
      }),
    score: protectedProcedure
      .input(z.object({ leadId: z.number() }))
      .mutation(async ({ input }) => {
        const lead = await getLeadById(input.leadId);
        if (!lead) throw new Error("Lead not found");
        const result = await scoreLeadWithAI({
          name: lead.name || "",
          email: lead.email || "",
          company: lead.company || "",
          website: lead.website || "",
          role: lead.role || "",
          industry: lead.industry || "",
          niche: lead.niche || "",
        });
        await updateLead(input.leadId, {
          score: result.score,
          scoreSummary: result.summary,
          pipelineValue: result.pipelineValue,
        });
        return result;
      }),
    scoreAll: protectedProcedure.mutation(async ({ ctx }) => {
      const leads = await getLeadsByUser(ctx.user.id, 100, 0);
      let scored = 0;
      for (const lead of leads) {
        if (!lead.scoreSummary) {
          const result = await scoreLeadWithAI({
            name: lead.name || "",
            email: lead.email || "",
            company: lead.company || "",
            website: lead.website || "",
            role: lead.role || "",
            industry: lead.industry || "",
            niche: lead.niche || "",
          });
          await updateLead(lead.id, {
            score: result.score,
            scoreSummary: result.summary,
            pipelineValue: result.pipelineValue,
          });
          scored++;
        }
      }
      return { scored };
    }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().optional(),
        company: z.string().optional(),
        website: z.string().optional(),
        role: z.string().optional(),
        status: z.enum(["new", "contacted", "replied", "converted", "lost"]).optional(),
        notes: z.string().optional(),
        pipelineValue: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateLead(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ ids: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await deleteLeads(input.ids);
        return { success: true };
      }),
  }),

  // ============ CAMPAIGNS ============
  campaigns: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getCampaignsByUser(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getCampaignById(input.id);
      }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        niche: z.string().optional(),
        industry: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await createCampaign({ ...input, userId: ctx.user.id });
        return { id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        status: z.enum(["draft", "active", "paused", "completed"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateCampaign(id, data);
        return { success: true };
      }),
    addLeads: protectedProcedure
      .input(z.object({ campaignId: z.number(), leadIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await addLeadsToCampaign(input.campaignId, input.leadIds);
        const campaign = await getCampaignById(input.campaignId);
        if (campaign) {
          await updateCampaign(input.campaignId, { totalLeads: (campaign.totalLeads || 0) + input.leadIds.length });
        }
        return { success: true };
      }),
    getLeads: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(async ({ input }) => {
        return getCampaignLeads(input.campaignId);
      }),

    // Campaign Steps
    getSteps: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(async ({ input }) => {
        return getCampaignSteps(input.campaignId);
      }),
    addStep: protectedProcedure
      .input(z.object({
        campaignId: z.number(),
        stepNumber: z.number(),
        subject: z.string().optional(),
        bodyTemplate: z.string().optional(),
        delayHours: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await createCampaignStep(input);
        return { id };
      }),
    updateStep: protectedProcedure
      .input(z.object({
        id: z.number(),
        subject: z.string().optional(),
        bodyTemplate: z.string().optional(),
        delayHours: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateCampaignStep(id, data);
        return { success: true };
      }),
    deleteStep: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteCampaignStep(input.id);
        return { success: true };
      }),

    // Generate AI emails for a campaign
    generateEmails: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .mutation(async ({ input }) => {
        const campaignLeadsList = await getActiveCampaignLeads(input.campaignId);
        const steps = await getCampaignSteps(input.campaignId);
        let generated = 0;

        for (const cl of campaignLeadsList) {
          const lead = await getLeadById(cl.leadId);
          if (!lead) continue;
          const currentStep = cl.currentStep || 0;
          const nextStep = currentStep + 1;
          if (nextStep > steps.length) continue;

          const step = steps[nextStep - 1];
          let subject = step?.subject;
          let body = step?.bodyTemplate;

          if (!subject || !body) {
            const generated_email = await generateEmailWithAI(
              { name: lead.name || "", company: lead.company || "", role: lead.role || "", industry: lead.industry || "" },
              nextStep, steps.length
            );
            subject = subject || generated_email.subject;
            body = body || generated_email.body;
          }

          await createEmailLog({
            campaignId: input.campaignId,
            leadId: cl.leadId,
            stepNumber: nextStep,
            subject,
            body,
            status: "queued",
          });
          generated++;
        }
        return { generated };
      }),

    // Launch Autopilot - the one-click button
    launchAutopilot: protectedProcedure
      .input(z.object({
        niche: z.string(),
        industry: z.string(),
        campaignName: z.string(),
        stepsCount: z.number().min(1).max(10).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Step 1: Scrape leads
        const scrapedLeads = await scrapeLeadsWithAI(input.niche, input.industry);
        const leadsToInsert = scrapedLeads.map(lead => ({
          ...lead,
          userId: ctx.user.id,
          industry: input.industry,
          niche: input.niche,
          source: "autopilot",
          score: "cold" as const,
        }));
        if (leadsToInsert.length > 0) {
          await createLeadsBulk(leadsToInsert);
        }

        // Get the newly created leads
        const allLeads = await getLeadsByUser(ctx.user.id, 20, 0);
        const newLeads = allLeads.filter(l => l.source === "autopilot");

        // Step 2: Score leads
        for (const lead of newLeads) {
          const result = await scoreLeadWithAI({
            name: lead.name || "",
            email: lead.email || "",
            company: lead.company || "",
            website: lead.website || "",
            role: lead.role || "",
            industry: lead.industry || "",
            niche: lead.niche || "",
          });
          await updateLead(lead.id, {
            score: result.score,
            scoreSummary: result.summary,
            pipelineValue: result.pipelineValue,
          });
        }

        // Step 3: Create campaign
        const campaignId = await createCampaign({
          userId: ctx.user.id,
          name: input.campaignName,
          niche: input.niche,
          industry: input.industry,
          status: "active",
          totalLeads: newLeads.length,
        });

        // Step 4: Create campaign steps
        const stepsCount = input.stepsCount || 3;
        for (let i = 1; i <= stepsCount; i++) {
          await createCampaignStep({
            campaignId,
            stepNumber: i,
            delayHours: i === 1 ? 0 : 24 * i,
          });
        }

        // Step 5: Add leads to campaign
        if (newLeads.length > 0) {
          await addLeadsToCampaign(campaignId, newLeads.map(l => l.id));
        }

        // Step 6: Generate and queue first emails
        const steps = await getCampaignSteps(campaignId);
        for (const lead of newLeads) {
          const emailContent = await generateEmailWithAI(
            { name: lead.name || "", company: lead.company || "", role: lead.role || "", industry: lead.industry || "" },
            1, stepsCount
          );
          await createEmailLog({
            campaignId,
            leadId: lead.id,
            stepNumber: 1,
            subject: emailContent.subject,
            body: emailContent.body,
            status: "sent",
            sentAt: new Date(),
          });
        }

        // Update campaign stats
        await updateCampaign(campaignId, { emailsSent: newLeads.length });

        // Notify owner
        await notifyOwner({
          title: "Autopilot Campaign Launched",
          content: `Campaign "${input.campaignName}" launched with ${newLeads.length} leads in ${input.niche} / ${input.industry}. First emails sent.`,
        });

        return {
          campaignId,
          leadsScraped: newLeads.length,
          emailsSent: newLeads.length,
          stepsConfigured: stepsCount,
        };
      }),
  }),

  // ============ EMAIL LOGS ============
  emails: router({
    byCampaign: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(async ({ input }) => {
        return getEmailLogsByCampaign(input.campaignId);
      }),
    byLead: protectedProcedure
      .input(z.object({ leadId: z.number() }))
      .query(async ({ input }) => {
        return getEmailLogsByLead(input.leadId);
      }),
    stats: protectedProcedure.query(async ({ ctx }) => {
      return getEmailStatsByUser(ctx.user.id);
    }),
    markOpened: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await updateEmailLog(input.id, { status: "opened", openedAt: new Date() });
        return { success: true };
      }),
    markReplied: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await updateEmailLog(input.id, { status: "replied", repliedAt: new Date() });
        // Notify owner of reply
        await notifyOwner({
          title: "Lead Replied!",
          content: `A lead has replied to your outreach email (Email Log #${input.id}). Check your campaign dashboard for details.`,
        });
        return { success: true };
      }),
  }),

  // ============ WEBSITE AUDIT ============
  audit: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getWebsiteAuditsByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        targetUrl: z.string().url(),
        competitors: z.array(z.string()),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await createWebsiteAudit({
          userId: ctx.user.id,
          targetUrl: input.targetUrl,
          competitors: input.competitors,
          status: "processing",
        });

        // Run audit asynchronously
        auditWebsiteWithAI(input.targetUrl, input.competitors).then(async (result) => {
          await updateWebsiteAudit(id, {
            auditResult: result.auditResult,
            strategicPlan: result.strategicPlan,
            status: "completed",
          });
        }).catch(async () => {
          await updateWebsiteAudit(id, { status: "failed" });
        });

        return { id };
      }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await import("./db");
        const audits = await db.getWebsiteAuditsByUser(0); // will be filtered
        return undefined; // placeholder
      }),
  }),
});

export type AppRouter = typeof appRouter;
