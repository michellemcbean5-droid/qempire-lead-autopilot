import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Globe, Plus, X, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function Audit() {
  const [targetUrl, setTargetUrl] = useState("");
  const [competitor, setCompetitor] = useState("");
  const [competitors, setCompetitors] = useState<string[]>([]);

  const { data: audits, isLoading, refetch } = trpc.audit.list.useQuery();
  const createMutation = trpc.audit.create.useMutation({
    onSuccess: () => {
      toast.success("Audit started! Results will appear shortly.");
      setTargetUrl("");
      setCompetitors([]);
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const addCompetitor = () => {
    if (competitor && !competitors.includes(competitor)) {
      setCompetitors([...competitors, competitor]);
      setCompetitor("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">Website Audit</h1>
        <p className="text-[#F0F0FF]/50 mt-1">Audit websites and analyze competitors to build winning strategies</p>
      </div>

      {/* Audit Form */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-4 uppercase tracking-wider">New Audit</h3>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#F0F0FF]/70 mb-2 block">Target Website URL</label>
            <Input
              placeholder="https://example.com"
              value={targetUrl}
              onChange={e => setTargetUrl(e.target.value)}
              className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#F0F0FF]/70 mb-2 block">Competitors</label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Add competitor URL..."
                value={competitor}
                onChange={e => setCompetitor(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCompetitor(); } }}
                className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
              />
              <Button onClick={addCompetitor} className="border border-[#4169E1]/40 bg-[#4169E1]/10 text-[#4169E1] shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {competitors.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {competitors.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#4169E1]/10 border border-[#4169E1]/30 text-xs text-[#F0F0FF]/70">
                    {c}
                    <button onClick={() => setCompetitors(competitors.filter((_, j) => j !== i))}>
                      <X className="h-3 w-3 text-[#F0F0FF]/40 hover:text-red-400" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => {
              if (!targetUrl) { toast.error("Enter a target URL"); return; }
              createMutation.mutate({ targetUrl, competitors });
            }}
            disabled={createMutation.isPending}
            className="gradient-ocean-royale text-white"
          >
            {createMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Globe className="h-4 w-4 mr-1" />}
            {createMutation.isPending ? "Starting Audit..." : "Run AI Audit"}
          </Button>
        </div>
      </div>

      {/* Audit Results */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-[#00FFFF] uppercase tracking-wider">Audit History</h3>

        {isLoading ? (
          <div className="text-center py-8 text-[#F0F0FF]/40">Loading audits...</div>
        ) : !audits || audits.length === 0 ? (
          <div className="cyber-card p-8 text-center">
            <Globe className="h-12 w-12 text-[#4169E1]/30 mx-auto mb-3" />
            <p className="text-sm text-[#F0F0FF]/40">No audits yet. Run your first one above.</p>
          </div>
        ) : (
          audits.map(audit => (
            <div key={audit.id} className="cyber-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#4169E1]" />
                  <span className="text-sm font-medium text-[#F0F0FF]">{audit.targetUrl}</span>
                </div>
                <AuditStatusBadge status={audit.status} />
              </div>

              {audit.auditResult && (
                <div className="mt-3 p-4 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-[#BF00FF]" />
                    <span className="text-xs font-semibold text-[#BF00FF] uppercase">Audit Result</span>
                  </div>
                  <div className="text-sm text-[#F0F0FF]/70 prose prose-invert prose-sm max-w-none">
                    <Streamdown>{audit.auditResult}</Streamdown>
                  </div>
                </div>
              )}

              {audit.strategicPlan && (
                <div className="mt-3 p-4 rounded-lg bg-[#0A0A1A] border border-[#00FFFF]/10">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-[#00FFFF]" />
                    <span className="text-xs font-semibold text-[#00FFFF] uppercase">Strategic Plan</span>
                  </div>
                  <div className="text-sm text-[#F0F0FF]/70 prose prose-invert prose-sm max-w-none">
                    <Streamdown>{audit.strategicPlan}</Streamdown>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AuditStatusBadge({ status }: { status: string | null }) {
  const styles: Record<string, string> = {
    pending: "text-[#F0F0FF]/50 bg-[#F0F0FF]/5",
    processing: "text-[#D4AF37] bg-[#D4AF37]/10",
    completed: "text-[#00FFFF] bg-[#00FFFF]/10",
    failed: "text-red-400 bg-red-400/10",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${styles[status || "pending"]}`}>
      {status === "processing" && <Loader2 className="h-3 w-3 animate-spin" />}
      {status || "pending"}
    </span>
  );
}
