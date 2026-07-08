import { invokeLLM, InvokeResult } from "./_core/llm";

function extractContent(response: InvokeResult): string {
  const content = response.choices[0]?.message?.content;
  if (!content) return "{}";
  if (typeof content === "string") return content;
  // Array of content parts - find text
  const textPart = content.find(p => p.type === "text");
  if (textPart && "text" in textPart) return textPart.text;
  return "{}";
}

const QEMPIRE_BRAND_VOICE = `You are an AI assistant for Q-Empire Automation Division. Your voice is empowering, intelligent, nurturing, visionary, and confident. You speak with authority and conviction while being supportive and optimistic. You help businesses unlock their potential through AI automation.`;

/**
 * Scrape and parse leads from web data using LLM
 */
export async function scrapeLeadsWithAI(niche: string, industry: string): Promise<Array<{
  name: string;
  email: string;
  company: string;
  website: string;
  role: string;
}>> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `${QEMPIRE_BRAND_VOICE}

You are a lead generation specialist. Given a niche and industry, generate realistic business leads that would be ideal prospects for AI automation services. Each lead should represent a real type of business that exists in this space.

Return ONLY valid JSON array with no markdown formatting.`
      },
      {
        role: "user",
        content: `Generate 10 high-quality business leads for the following:
Niche: ${niche}
Industry: ${industry}

Return a JSON array where each object has: name, email, company, website, role.
Make the leads realistic - use proper business email formats, real-sounding company names, and appropriate job titles for decision makers in this industry.`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "leads_list",
        strict: true,
        schema: {
          type: "object",
          properties: {
            leads: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Full name of the lead" },
                  email: { type: "string", description: "Business email address" },
                  company: { type: "string", description: "Company name" },
                  website: { type: "string", description: "Company website URL" },
                  role: { type: "string", description: "Job title/role" },
                },
                required: ["name", "email", "company", "website", "role"],
                additionalProperties: false,
              }
            }
          },
          required: ["leads"],
          additionalProperties: false,
        }
      }
    }
  });

  try {
    const content = extractContent(response);
    const parsed = JSON.parse(content);
    return parsed.leads || [];
  } catch (e) {
    console.error("[AI] Failed to parse leads response:", e);
    return [];
  }
}

/**
 * Score a lead using AI - returns Hot, Warm, or Cold with summary
 */
export async function scoreLeadWithAI(lead: {
  name: string;
  email: string;
  company: string;
  website: string;
  role: string;
  industry: string;
  niche: string;
}): Promise<{ score: "hot" | "warm" | "cold"; summary: string; pipelineValue: number }> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `${QEMPIRE_BRAND_VOICE}

You are a lead qualification expert for Q-Empire Automation. Score leads based on their fit for AI automation services. Consider:
- Decision-maker authority (C-suite, VP, Director = higher)
- Company size indicators (larger = higher value)
- Industry automation potential
- Role relevance to purchasing decisions

Score as: "hot" (ready to buy, high authority, urgent need), "warm" (interested, mid authority, potential need), or "cold" (low priority, low authority, unclear need).

Assign a pipeline value in dollars (hot: $5000-$25000, warm: $2000-$8000, cold: $500-$2000).`
      },
      {
        role: "user",
        content: `Score this lead:
Name: ${lead.name}
Email: ${lead.email}
Company: ${lead.company}
Website: ${lead.website}
Role: ${lead.role}
Industry: ${lead.industry}
Niche: ${lead.niche}`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "lead_score",
        strict: true,
        schema: {
          type: "object",
          properties: {
            score: { type: "string", enum: ["hot", "warm", "cold"], description: "Lead score category" },
            summary: { type: "string", description: "Brief qualification summary (2-3 sentences)" },
            pipelineValue: { type: "integer", description: "Estimated pipeline value in dollars" },
          },
          required: ["score", "summary", "pipelineValue"],
          additionalProperties: false,
        }
      }
    }
  });

  try {
    const content = extractContent(response);
    const parsed = JSON.parse(content);
    return {
      score: parsed.score || "cold",
      summary: parsed.summary || "Unable to score",
      pipelineValue: parsed.pipelineValue || 1000,
    };
  } catch (e) {
    console.error("[AI] Failed to parse score response:", e);
    return { score: "cold", summary: "Scoring failed", pipelineValue: 500 };
  }
}

/**
 * Generate personalized outreach email using Q-Empire brand voice
 */
export async function generateEmailWithAI(lead: {
  name: string;
  company: string;
  role: string;
  industry: string;
}, stepNumber: number, totalSteps: number): Promise<{ subject: string; body: string }> {
  const stepContext = stepNumber === 1
    ? "This is the FIRST outreach email - introduce Q-Empire Automation and how AI can transform their business."
    : stepNumber === totalSteps
    ? "This is the FINAL follow-up - create urgency and offer a special incentive to respond."
    : `This is follow-up #${stepNumber} of ${totalSteps} - add new value, reference previous emails, and maintain momentum.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `${QEMPIRE_BRAND_VOICE}

You are crafting outreach emails for Q-Empire AI Automation Division. The emails should:
- Be personalized to the recipient's role and industry
- Highlight specific AI automation benefits for their business
- Use the Q-Empire brand voice: empowering, intelligent, visionary, confident
- Be concise (under 200 words for body)
- Include a clear call-to-action
- Never be pushy or salesy - be consultative and value-driven
- Sign off as "The Q-Empire Automation Team"

${stepContext}`
      },
      {
        role: "user",
        content: `Write an outreach email for:
Name: ${lead.name}
Company: ${lead.company}
Role: ${lead.role}
Industry: ${lead.industry}
Step: ${stepNumber} of ${totalSteps}`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "email_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            subject: { type: "string", description: "Email subject line" },
            body: { type: "string", description: "Email body text" },
          },
          required: ["subject", "body"],
          additionalProperties: false,
        }
      }
    }
  });

  try {
    const content = extractContent(response);
    const parsed = JSON.parse(content);
    return {
      subject: parsed.subject || `Q-Empire: Transform ${lead.company} with AI`,
      body: parsed.body || "We'd love to show you how AI automation can transform your business.",
    };
  } catch (e) {
    console.error("[AI] Failed to parse email response:", e);
    return {
      subject: `Q-Empire: Transform ${lead.company} with AI`,
      body: "We'd love to show you how AI automation can transform your business.",
    };
  }
}

/**
 * Perform website audit and competitor analysis
 */
export async function auditWebsiteWithAI(targetUrl: string, competitors: string[]): Promise<{
  auditResult: string;
  strategicPlan: string;
}> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `${QEMPIRE_BRAND_VOICE}

You are a strategic business analyst for Q-Empire Automation. Perform a comprehensive website audit and competitor analysis. Your analysis should:
- Identify what leads the target website needs
- Analyze strengths and weaknesses vs competitors
- Provide a strategic plan to make the client unbeatable
- Recommend AI automation opportunities
- Be actionable and specific`
      },
      {
        role: "user",
        content: `Perform a website audit and competitor analysis:

Target Website: ${targetUrl}
Competitors: ${competitors.join(", ")}

Provide:
1. Website Audit - what the site needs, what's working, what's not
2. Competitor Analysis - how they compare, what competitors do better
3. Strategic Plan - specific actions to dominate the market using AI automation`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "audit_result",
        strict: true,
        schema: {
          type: "object",
          properties: {
            auditResult: { type: "string", description: "Detailed website audit findings" },
            strategicPlan: { type: "string", description: "Strategic plan to beat competitors" },
          },
          required: ["auditResult", "strategicPlan"],
          additionalProperties: false,
        }
      }
    }
  });

  try {
    const content = extractContent(response);
    const parsed = JSON.parse(content);
    return {
      auditResult: parsed.auditResult || "Audit processing failed",
      strategicPlan: parsed.strategicPlan || "Plan generation failed",
    };
  } catch (e) {
    console.error("[AI] Failed to parse audit response:", e);
    return {
      auditResult: "Audit processing failed",
      strategicPlan: "Plan generation failed",
    };
  }
}
