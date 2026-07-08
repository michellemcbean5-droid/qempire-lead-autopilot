import { trpc } from "@/lib/trpc";
import { BarChart3, Mail, Eye, MessageSquare, Target } from "lucide-react";

export default function Analytics() {
  const { data: campaigns, isLoading } = trpc.campaigns.list.useQuery();
  const { data: emailStats } = trpc.emails.stats.useQuery();

  const totalSent = campaigns?.reduce((sum, c) => sum + (c.emailsSent || 0), 0) || 0;
  const totalOpened = campaigns?.reduce((sum, c) => sum + (c.emailsOpened || 0), 0) || 0;
  const totalReplied = campaigns?.reduce((sum, c) => sum + (c.emailsReplied || 0), 0) || 0;
  const totalConverted = campaigns?.reduce((sum, c) => sum + (c.conversions || 0), 0) || 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">Campaign Analytics</h1>
        <p className="text-[#F0F0FF]/50 mt-1">Track performance across all your campaigns</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <AnalyticCard icon={Mail} label="Total Sent" value={totalSent} color="#4169E1" />
        <AnalyticCard icon={Eye} label="Total Opened" value={totalOpened} color="#BF00FF" />
        <AnalyticCard icon={MessageSquare} label="Total Replied" value={totalReplied} color="#00FFFF" />
        <AnalyticCard icon={Target} label="Conversions" value={totalConverted} color="#D4AF37" />
      </div>

      {/* Funnel Visualization */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-6 uppercase tracking-wider">Sales Funnel</h3>
        <div className="space-y-3">
          <FunnelBar label="Emails Sent" value={totalSent} max={totalSent || 1} color="#4169E1" />
          <FunnelBar label="Opened" value={totalOpened} max={totalSent || 1} color="#BF00FF" />
          <FunnelBar label="Replied" value={totalReplied} max={totalSent || 1} color="#00FFFF" />
          <FunnelBar label="Converted" value={totalConverted} max={totalSent || 1} color="#D4AF37" />
        </div>
      </div>

      {/* Per-Campaign Breakdown */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-4 uppercase tracking-wider">Campaign Breakdown</h3>

        {isLoading ? (
          <p className="text-sm text-[#F0F0FF]/40">Loading...</p>
        ) : !campaigns || campaigns.length === 0 ? (
          <div className="text-center py-8">
            <BarChart3 className="h-12 w-12 text-[#4169E1]/30 mx-auto mb-3" />
            <p className="text-sm text-[#F0F0FF]/40">No campaign data yet. Launch your first autopilot campaign!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#4169E1]/20">
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase">Campaign</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Leads</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Sent</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Opened</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Replied</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Converted</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[#F0F0FF]/50 uppercase">Open Rate</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(campaign => {
                  const openRate = campaign.emailsSent ? Math.round(((campaign.emailsOpened || 0) / campaign.emailsSent) * 100) : 0;
                  return (
                    <tr key={campaign.id} className="border-b border-[#4169E1]/10 hover:bg-[#4169E1]/5">
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-[#F0F0FF]">{campaign.name}</span>
                        {campaign.niche && <span className="block text-xs text-[#F0F0FF]/40">{campaign.niche}</span>}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-[#F0F0FF]/70">{campaign.totalLeads || 0}</td>
                      <td className="px-4 py-3 text-center text-sm text-[#4169E1]">{campaign.emailsSent || 0}</td>
                      <td className="px-4 py-3 text-center text-sm text-[#BF00FF]">{campaign.emailsOpened || 0}</td>
                      <td className="px-4 py-3 text-center text-sm text-[#00FFFF]">{campaign.emailsReplied || 0}</td>
                      <td className="px-4 py-3 text-center text-sm text-[#D4AF37]">{campaign.conversions || 0}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-sm font-medium ${openRate > 30 ? 'text-green-400' : openRate > 15 ? 'text-[#D4AF37]' : 'text-[#F0F0FF]/50'}`}>
                          {openRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function AnalyticCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: number; color: string;
}) {
  return (
    <div className="cyber-card p-5 text-center">
      <Icon className="h-6 w-6 mx-auto mb-2" style={{ color }} />
      <p className="text-2xl font-bold font-['Space_Grotesk']" style={{ color }}>{value}</p>
      <p className="text-xs text-[#F0F0FF]/50 mt-1">{label}</p>
    </div>
  );
}

function FunnelBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const width = max > 0 ? Math.max((value / max) * 100, 2) : 2;
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs text-[#F0F0FF]/60 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-8 rounded bg-[#0A0A1A] overflow-hidden relative">
        <div
          className="h-full rounded transition-all duration-500"
          style={{ width: `${width}%`, background: color }}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#F0F0FF]">
          {value}
        </span>
      </div>
      <span className="text-xs text-[#F0F0FF]/40 w-12 text-right">
        {max > 0 ? Math.round((value / max) * 100) : 0}%
      </span>
    </div>
  );
}
