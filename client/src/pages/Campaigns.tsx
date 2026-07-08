import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Plus, Target, Mail, Users, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Campaigns() {
  const [newName, setNewName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [, setLocation] = useLocation();

  const { data: campaigns, isLoading, refetch } = trpc.campaigns.list.useQuery();
  const createMutation = trpc.campaigns.create.useMutation({
    onSuccess: () => {
      toast.success("Campaign created!");
      setNewName("");
      setShowCreate(false);
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">Campaigns</h1>
          <p className="text-[#F0F0FF]/50 mt-1">Manage your email outreach campaigns</p>
        </div>
        <Button
          onClick={() => setShowCreate(!showCreate)}
          className="gradient-ocean-royale text-white"
        >
          <Plus className="h-4 w-4 mr-1" /> New Campaign
        </Button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div className="cyber-card p-5">
          <h3 className="text-sm font-semibold text-[#00FFFF] mb-3 uppercase tracking-wider">Create Campaign</h3>
          <div className="flex gap-3">
            <Input
              placeholder="Campaign name..."
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
            />
            <Button
              onClick={() => {
                if (!newName) { toast.error("Enter a campaign name"); return; }
                createMutation.mutate({ name: newName });
              }}
              disabled={createMutation.isPending}
              className="gradient-ocean-royale text-white shrink-0"
            >
              {createMutation.isPending ? "Creating..." : "Create"}
            </Button>
          </div>
        </div>
      )}

      {/* Campaigns Grid */}
      {isLoading ? (
        <div className="text-center py-12 text-[#F0F0FF]/40">Loading campaigns...</div>
      ) : !campaigns || campaigns.length === 0 ? (
        <div className="cyber-card p-12 text-center">
          <Target className="h-12 w-12 text-[#4169E1]/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-[#F0F0FF]/70 mb-2">No campaigns yet</h3>
          <p className="text-sm text-[#F0F0FF]/40">Create your first campaign or use Autopilot to get started instantly.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map(campaign => (
            <div
              key={campaign.id}
              className="cyber-card p-5 cursor-pointer hover:scale-[1.02] transition-transform duration-200"
              onClick={() => setLocation(`/campaigns/${campaign.id}`)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-semibold text-[#F0F0FF] font-['Space_Grotesk'] truncate">
                  {campaign.name}
                </h3>
                <CampaignStatusBadge status={campaign.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-[#4169E1]" />
                  <span className="text-xs text-[#F0F0FF]/60">{campaign.totalLeads || 0} leads</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#BF00FF]" />
                  <span className="text-xs text-[#F0F0FF]/60">{campaign.emailsSent || 0} sent</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-3.5 w-3.5 text-[#00FFFF]" />
                  <span className="text-xs text-[#F0F0FF]/60">{campaign.emailsOpened || 0} opened</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span className="text-xs text-[#F0F0FF]/60">{campaign.conversions || 0} converted</span>
                </div>
              </div>

              {campaign.niche && (
                <div className="mt-3 pt-3 border-t border-[#4169E1]/10">
                  <span className="text-xs text-[#F0F0FF]/40">{campaign.niche} / {campaign.industry}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CampaignStatusBadge({ status }: { status: string | null }) {
  const styles: Record<string, string> = {
    draft: "text-[#F0F0FF]/50 bg-[#F0F0FF]/5 border-[#F0F0FF]/20",
    active: "text-[#00FFFF] bg-[#00FFFF]/10 border-[#00FFFF]/30",
    paused: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
    completed: "text-green-400 bg-green-400/10 border-green-400/30",
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${styles[status || "draft"] || styles.draft}`}>
      {status || "draft"}
    </span>
  );
}
