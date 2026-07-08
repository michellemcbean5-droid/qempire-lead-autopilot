import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Rocket, Zap, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Autopilot() {
  const [niche, setNiche] = useState("");
  const [industry, setIndustry] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [stepsCount, setStepsCount] = useState("3");
  const [result, setResult] = useState<{
    campaignId: number;
    leadsScraped: number;
    emailsSent: number;
    stepsConfigured: number;
  } | null>(null);

  const launchMutation = trpc.campaigns.launchAutopilot.useMutation({
    onSuccess: (data) => {
      setResult(data);
      toast.success("Autopilot campaign launched successfully!");
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-ocean-royale mb-4 glow-purple">
          <Rocket className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">
          Launch Autopilot
        </h1>
        <p className="text-[#F0F0FF]/50 mt-2 max-w-md mx-auto">
          One button. Full automation. AI scrapes leads, scores them, generates personalized emails, and sends your first outreach — all in seconds.
        </p>
      </div>

      {/* Configuration */}
      {!result && (
        <div className="cyber-card p-8">
          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-[#00FFFF] mb-2 block">Campaign Name</label>
              <Input
                placeholder="e.g., Q1 Dental Clinics Outreach"
                value={campaignName}
                onChange={e => setCampaignName(e.target.value)}
                className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30 h-12"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[#00FFFF] mb-2 block">Target Niche</label>
                <Input
                  placeholder="e.g., dental clinics"
                  value={niche}
                  onChange={e => setNiche(e.target.value)}
                  className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30 h-12"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[#00FFFF] mb-2 block">Industry</label>
                <Input
                  placeholder="e.g., healthcare"
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30 h-12"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#00FFFF] mb-2 block">Follow-up Steps (1-10)</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={stepsCount}
                onChange={e => setStepsCount(e.target.value)}
                className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] w-32 h-12"
              />
            </div>

            <div className="pt-4">
              <Button
                onClick={() => {
                  if (!campaignName || !niche || !industry) {
                    toast.error("Please fill in all fields");
                    return;
                  }
                  launchMutation.mutate({
                    niche,
                    industry,
                    campaignName,
                    stepsCount: parseInt(stepsCount) || 3,
                  });
                }}
                disabled={launchMutation.isPending}
                size="lg"
                className="w-full h-14 text-lg font-bold gradient-ocean-royale text-white glow-blue transition-all hover:scale-[1.02]"
              >
                {launchMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    AI is working its magic...
                  </>
                ) : (
                  <>
                    <Rocket className="h-5 w-5 mr-2" />
                    Launch Autopilot
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Process Steps */}
          {launchMutation.isPending && (
            <div className="mt-6 pt-6 border-t border-[#4169E1]/20">
              <div className="space-y-3">
                {["Scraping leads from the web...", "Scoring leads with AI...", "Creating campaign...", "Generating personalized emails...", "Sending first outreach..."].map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Loader2 className="h-4 w-4 text-[#00FFFF] animate-spin" />
                    <span className="text-sm text-[#F0F0FF]/60">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Success Result */}
      {result && (
        <div className="cyber-card p-8 text-center glow-aqua">
          <CheckCircle2 className="h-16 w-16 text-[#00FFFF] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#F0F0FF] font-['Space_Grotesk'] mb-2">
            Autopilot Launched!
          </h2>
          <p className="text-[#F0F0FF]/60 mb-6">Your AI sales machine is now running.</p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-[#0A0A1A]">
              <p className="text-2xl font-bold text-[#4169E1]">{result.leadsScraped}</p>
              <p className="text-xs text-[#F0F0FF]/50">Leads Scraped</p>
            </div>
            <div className="p-4 rounded-lg bg-[#0A0A1A]">
              <p className="text-2xl font-bold text-[#BF00FF]">{result.emailsSent}</p>
              <p className="text-xs text-[#F0F0FF]/50">Emails Sent</p>
            </div>
            <div className="p-4 rounded-lg bg-[#0A0A1A]">
              <p className="text-2xl font-bold text-[#00FFFF]">{result.stepsConfigured}</p>
              <p className="text-xs text-[#F0F0FF]/50">Follow-up Steps</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => setResult(null)}
              className="gradient-ocean-royale text-white"
            >
              <Rocket className="h-4 w-4 mr-1" /> Launch Another
            </Button>
            <a
              href={`/campaigns/${result.campaignId}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#00FFFF]/30 text-[#00FFFF] text-sm font-medium hover:bg-[#00FFFF]/10"
            >
              View Campaign
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
