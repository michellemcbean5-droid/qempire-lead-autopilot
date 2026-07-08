# API Reference - Q-Empire Lead Autopilot

## Base URL
```
Production: https://qempire-lead-autopilot.vercel.app
Development: http://localhost:3000
```

## Authentication
All API calls (except OAuth callback) require authentication via session cookie.

---

## tRPC Router Endpoints

### Auth Router
```typescript
auth.me          // GET - Current user info
auth.logout      // POST - Clear session cookie
```

### Dashboard Router
```typescript
dashboard.stats  // GET - KPIs: totalLeads, emailsSent, openRate, pipelineValue
```

### Leads Router
```typescript
leads.list       // GET - List leads (limit, offset)
leads.count      // GET - Total lead count
leads.getById    // GET - Single lead by ID
leads.scrape     // POST - AI scrape leads (niche, industry)
leads.score      // POST - AI score single lead (leadId)
leads.scoreAll   // POST - AI score all unscored leads
leads.update     // POST - Update lead (id, name, email, etc.)
leads.delete     // POST - Delete leads (ids: number[])
```

### Campaigns Router
```typescript
campaigns.list        // GET - List campaigns
campaigns.getById     // GET - Single campaign
campaigns.create      // POST - Create campaign (name, niche, industry)
campaigns.update      // POST - Update campaign (id, name, status)
campaigns.addLeads    // POST - Add leads to campaign (campaignId, leadIds)
campaigns.getLeads    // GET - Leads in campaign
campaigns.getSteps    // GET - Campaign steps
campaigns.addStep     // POST - Add step (campaignId, stepNumber, subject, bodyTemplate, delayHours)
campaigns.updateStep  // POST - Update step
campaigns.deleteStep  // POST - Delete step
campaigns.generateEmails  // POST - AI generate emails for campaign
campaigns.launchAutopilot // POST - One-click full pipeline
```

### Emails Router
```typescript
emails.byCampaign  // GET - Emails by campaign ID
emails.byLead      // GET - Emails by lead ID
emails.stats       // GET - Email stats for user
emails.markOpened  // POST - Mark email as opened (id)
emails.markReplied // POST - Mark email as replied (id)
```

### Audit Router
```typescript
audit.list      // GET - List audits
audit.create    // POST - Create audit (targetUrl, competitors)
audit.getById   // GET - Single audit (id)
```

---

## AI APIs Integrated

### 1. HuggingFace Inference API (Free Tier)
**Endpoint**: `https://api-inference.huggingface.co/models/{model}`
**Rate Limit**: 10,000 requests/month (free tier)
**Models Used**:
- `distilbert-base-uncased-finetuned-sst-2-english` - Sentiment analysis
- `facebook/bart-large-mnli` - Zero-shot classification

**Usage**:
```typescript
const response = await fetch(
  'https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs: text }),
  }
);
```

### 2. Custom Forge LLM API
**Endpoint**: `BUILT_IN_FORGE_API_URL` (from env)
**Purpose**: Lead scraping, scoring, email generation, website audits
**Features**:
- JSON schema response format
- Exponential backoff retry
- Brand voice enforcement

### 3. Local AI Fallback
When external APIs fail, the app uses local heuristic algorithms:
- **Sentiment Analysis**: Keyword-based scoring
- **Lead Scoring**: Role-based confidence calculation
- **Email Optimization**: Template-based personalization

---

## RevenueCat API
**Purpose**: Unified subscription management across iOS/Android
**Endpoints**:
- `GET /v1/subscribers/{app_user_id}` - Get subscriber info
- `POST /v1/receipts` - Process purchase receipt
- `GET /v1/offerings` - Get available offerings

---

## AdMob API
**Purpose**: Mobile ad monetization for free tier
**Ad Types**:
- Banner ads (bottom of screen)
- Interstitial ads (between screens)
- Rewarded ads (for premium feature unlocks)

**Unit IDs** (Test):
- Android Banner: `ca-app-pub-3940256099942544/6300978111`
- iOS Banner: `ca-app-pub-3940256099942544/2934735716`

---

## Expo Push Notifications
**Purpose**: Real-time alerts for lead replies, campaign events
**API**: `expo-notifications` package
**Token Registration**:
```typescript
const token = await Notifications.getExpoPushTokenAsync();
```

---

## Data Models

### Lead
```typescript
interface Lead {
  id: number;
  name: string;
  email: string;
  company: string;
  website: string;
  role: string;
  industry: string;
  niche: string;
  score: 'hot' | 'warm' | 'cold';
  scoreSummary: string;
  pipelineValue: number;
  status: 'new' | 'contacted' | 'replied' | 'converted' | 'lost';
  source: string;
  notes: string;
  createdAt: string;
}
```

### Campaign
```typescript
interface Campaign {
  id: number;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  niche: string;
  industry: string;
  totalLeads: number;
  emailsSent: number;
  emailsOpened: number;
  emailsReplied: number;
  conversions: number;
  createdAt: string;
}
```

### Email Log
```typescript
interface EmailLog {
  id: number;
  campaignId: number;
  leadId: number;
  stepNumber: number;
  subject: string;
  body: string;
  status: 'queued' | 'sent' | 'opened' | 'replied' | 'bounced' | 'failed';
  sentAt: string;
  openedAt: string;
  repliedAt: string;
}
```

### Website Audit
```typescript
interface WebsiteAudit {
  id: number;
  targetUrl: string;
  competitors: string[];
  auditResult: string;
  strategicPlan: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}
```

---

## Error Codes

| Code | Meaning | Resolution |
|------|---------|------------|
| 401 | Unauthorized | Re-authenticate |
| 403 | Forbidden | Check subscription tier |
| 404 | Not Found | Verify resource ID |
| 429 | Rate Limited | Wait and retry |
| 500 | Server Error | Contact support |
| 503 | AI Service Unavailable | Fallback to local mode |
