# Monetization Strategy

## 4-Tier Subscription System

### Tier 1: Free (Ad-Supported)
**Price**: $0/month
**Target**: Individual users, startups, testing the platform

**Features**:
- Up to 100 leads
- 3 campaigns
- Basic analytics (total leads, emails sent, open rate)
- Manual lead entry
- Community support
- Ad-supported (banner + interstitial ads)

**Limitations**:
- No AI lead scoring
- No website audits
- No team collaboration
- No API access
- No data export
- Ads displayed on all screens

**Monetization**: AdMob revenue (banner + interstitial + rewarded)

---

### Tier 2: Basic ($29.99/month)
**Price**: $29.99/month or $299.99/year (17% savings)
**Target**: Growing businesses, small sales teams

**Features**:
- Up to 500 leads
- 10 campaigns
- Advanced analytics (funnel, cohort, trend)
- AI lead scoring (Hot/Warm/Cold)
- Website audit tool (5 audits/month)
- Team collaboration (up to 5 members)
- Priority email support
- No ads
- Bulk actions (up to 50 leads)

**Upgrade Triggers**:
- Reaching 100 leads ("You're almost at your limit! Upgrade for 5x more")
- Creating 4th campaign ("Max campaigns reached. Unlock more with Basic")
- Attempting AI scoring ("AI scoring requires Basic tier. Try it free for 14 days")

---

### Tier 3: Pro ($79.99/month)
**Price**: $79.99/month or $799.99/year (17% savings)
**Target**: Scaling teams, agencies, mid-market

**Features**:
- Up to 5,000 leads
- 50 campaigns
- AI-powered insights and predictions
- Custom integrations (Zapier, Make)
- Advanced competitor tracking (unlimited)
- Team collaboration (up to 20 members)
- API access (1,000 requests/day)
- Data export (CSV, JSON, Excel)
- Dedicated support (24h response)
- Bulk actions (up to 500 leads)
- A/B testing for campaigns
- Advanced email templates

**Upgrade Triggers**:
- Reaching 500 leads
- Creating 11th campaign
- Requesting API access
- Team member limit reached
- Attempting custom integration

---

### Tier 4: Elite ($199.99/month)
**Price**: $199.99/month or $1,999.99/year (17% savings)
**Target**: Enterprise, large agencies, power users

**Features**:
- Unlimited leads
- Unlimited campaigns
- Full AI automation suite
- White-label options (custom branding)
- Full API access (unlimited requests)
- Unlimited team members
- Custom AI training (fine-tuned models)
- Dedicated account manager
- SLA guarantee (99.9% uptime)
- Priority feature requests
- Custom onboarding
- SSO/SAML authentication

**Upgrade Triggers**:
- Reaching 5,000 leads
- Team size exceeding 20
- Requesting white-label
- Enterprise security requirements

---

## Promo Code System

### Active Promo Codes
| Code | Tier | Duration | Discount |
|------|------|----------|----------|
| QEMPIRE50 | Pro | 30 days | 50% off first month |
| GROWTH2024 | Basic | 14 days | Free trial |
| ELITEVIP | Elite | 7 days | Free trial |
| STARTUP | Pro | 30 days | Free trial |
| FOUNDER | Elite | 14 days | 50% off first 3 months |

### Master Access Code
- Stored in environment variable: `MASTER_ACCESS_CODE`
- Grants Elite tier permanently
- For owner/admin use only
- Never committed to repository

---

## Referral Program

### How It Works
1. User gets unique referral code
2. Friend signs up with code
3. Both get rewards:
   - Referrer: +50 leads/month (Free) or +100 leads/month (Paid)
   - Referee: 14-day Pro trial

### Implementation
- Referral codes stored in user profile
- Tracking via `referralCode` field in subscription
- Rewards applied automatically on signup

---

## Revenue Projections

### Assumptions
- 10,000 monthly active users
- 5% conversion to paid (industry average)
- 3% churn monthly

### Revenue Mix
| Tier | Users | ARPU | Monthly Revenue |
|------|-------|------|-----------------|
| Free | 9,000 | $2 (ads) | $18,000 |
| Basic | 600 | $29.99 | $17,994 |
| Pro | 300 | $79.99 | $23,997 |
| Elite | 100 | $199.99 | $19,999 |
| **Total** | **10,000** | | **$79,990/mo** |

### Annual Revenue: ~$960,000

---

## Pricing Strategy

### Psychology
- **Anchoring**: Elite at $199.99 makes Pro at $79.99 look reasonable
- **Decoy Effect**: Basic at $29.99 makes Pro look like better value
- **Free Tier**: Reduces friction, allows viral growth
- **Annual Discount**: 17% savings encourages annual commitment

### A/B Testing Ideas
1. Test $24.99 vs $29.99 for Basic
2. Test "Most Popular" badge on Pro vs Basic
3. Test limited-time discounts vs permanent pricing
4. Test feature-based vs usage-based pricing

---

## Implementation Details

### Feature Gating
```typescript
// In useAppStore
const FEATURE_TIERS = {
  'ai-scraping': ['free', 'basic', 'pro', 'elite'],
  'lead-scoring': ['basic', 'pro', 'elite'],
  'website-audit': ['basic', 'pro', 'elite'],
  'api-access': ['pro', 'elite'],
  'white-label': ['elite'],
  // ... etc
};

const canAccessFeature = (feature: string) => {
  const tier = subscription?.tier || 'free';
  const allowed = FEATURE_TIERS[feature] || ['elite'];
  return allowed.includes(tier);
};
```

### Upgrade Prompts
- Show when user hits tier limit
- Contextual (e.g., when trying to use locked feature)
- Non-intrusive (dismissible banner, not modal)
- Value-focused ("Unlock 5x more leads")

### Ad Configuration
- Banner ads: Bottom of screen, free tier only
- Interstitial: Between major actions, max 1 per session
- Rewarded: Optional, for bonus features (e.g., "Watch ad to unlock 1 AI score")
