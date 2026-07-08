import { trpc } from "@/lib/trpc";
import { Users, Mail, Eye, DollarSign, Rocket, TrendingUp, BarChart3 } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">
            Command Center
          </h1>
          <p className="text-[#F0F0FF]/50 mt-1">Your AI-powered sales pipeline at a glance</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00FFFF]/30 bg-[#00FFFF]/5">
          <div className="w-2 h-2 rounded-full bg-[#00FFFF] animate-pulse-glow" />
          <span className="text-xs text-[#00FFFF] font-medium">System Active</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={Users}
          label="Total Leads"
          value={isLoading ? "..." : String(stats?.totalLeads ?? 0)}
          color="#4169E1"
          trend="+12%"
        />
        <MetricCard
          icon={Mail}
          label="Emails Sent"
          value={isLoading ? "..." : String(stats?.emailsSent ?? 0)}
          color="#BF00FF"
          trend="+8%"
        />
        <MetricCard
          icon={Eye}
          label="Open Rate"
          value={isLoading ? "..." : `${stats?.openRate ?? 0}%`}
          color="#00FFFF"
          trend="+3%"
        />
        <MetricCard
          icon={DollarSign}
          label="Pipeline Value"
          value={isLoading ? "..." : `$${(stats?.pipelineValue ?? 0).toLocaleString()}`}
          color="#D4AF37"
          trend="+15%"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="cyber-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#BF00FF]/20 flex items-center justify-center">
              <Rocket className="h-5 w-5 text-[#BF00FF]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F0F0FF] font-['Space_Grotesk']">Quick Launch</h3>
          </div>
          <p className="text-sm text-[#F0F0FF]/50 mb-4">
            Start a new autopilot campaign with one click. AI handles everything from lead scraping to email follow-ups.
          </p>
          <a
            href="/autopilot"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gradient-ocean-royale text-white text-sm font-medium transition-all hover:opacity-90"
          >
            <Rocket className="h-4 w-4" /> Go to Autopilot
          </a>
        </div>

        <div className="cyber-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#00FFFF]/20 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-[#00FFFF]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F0F0FF] font-['Space_Grotesk']">Pipeline Health</h3>
          </div>
          <p className="text-sm text-[#F0F0FF]/50 mb-4">
            Your pipeline is growing. Keep the momentum going by launching new campaigns and scoring your leads.
          </p>
          <a
            href="/analytics"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#00FFFF]/30 text-[#00FFFF] text-sm font-medium transition-all hover:bg-[#00FFFF]/10"
          >
            <BarChart3 className="h-4 w-4" /> View Analytics
          </a>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, trend }: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
  trend: string;
}) {
  return (
    <div className="cyber-card p-5 group hover:scale-[1.02] transition-transform duration-200">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <span className="text-xs font-medium text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
          {trend}
        </span>
      </div>
      <p className="text-2xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">{value}</p>
      <p className="text-xs text-[#F0F0FF]/50 mt-1">{label}</p>
    </div>
  );
}


