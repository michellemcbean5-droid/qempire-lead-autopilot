import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search, Plus, Trash2, Zap, RefreshCw, Check, X } from "lucide-react";
import { toast } from "sonner";

export default function Leads() {
  const [niche, setNiche] = useState("");
  const [industry, setIndustry] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<{ name: string; company: string; email: string; role: string }>({ name: "", company: "", email: "", role: "" });

  const { data: leads, isLoading, refetch } = trpc.leads.list.useQuery();
  const scrapeMutation = trpc.leads.scrape.useMutation({
    onSuccess: (data) => {
      toast.success(`Scraped ${data.count} leads successfully!`);
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });
  const scoreAllMutation = trpc.leads.scoreAll.useMutation({
    onSuccess: (data) => {
      toast.success(`Scored ${data.scored} leads with AI!`);
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.leads.delete.useMutation({
    onSuccess: () => {
      toast.success("Leads deleted");
      setSelectedIds([]);
      refetch();
    },
  });
  const updateMutation = trpc.leads.update.useMutation({
    onSuccess: () => {
      toast.success("Lead updated");
      setEditingId(null);
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const filteredLeads = (leads || []).filter(lead =>
    !searchFilter ||
    lead.name?.toLowerCase().includes(searchFilter.toLowerCase()) ||
    lead.company?.toLowerCase().includes(searchFilter.toLowerCase()) ||
    lead.email?.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const startEditing = (lead: any) => {
    setEditingId(lead.id);
    setEditData({ name: lead.name || "", company: lead.company || "", email: lead.email || "", role: lead.role || "" });
  };

  const saveEdit = () => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...editData });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">Lead Database</h1>
          <p className="text-[#F0F0FF]/50 mt-1">Manage and score your scraped leads</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => scoreAllMutation.mutate()}
            disabled={scoreAllMutation.isPending}
            className="border border-[#BF00FF]/40 bg-[#BF00FF]/10 text-[#BF00FF] hover:bg-[#BF00FF]/20"
          >
            <Zap className="h-4 w-4 mr-1" /> {scoreAllMutation.isPending ? "Scoring..." : "AI Score All"}
          </Button>
        </div>
      </div>

      {/* Scrape Form */}
      <div className="cyber-card p-5">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-3 uppercase tracking-wider">Scrape New Leads</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Niche (e.g., dental clinics)"
            value={niche}
            onChange={e => setNiche(e.target.value)}
            className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
          />
          <Input
            placeholder="Industry (e.g., healthcare)"
            value={industry}
            onChange={e => setIndustry(e.target.value)}
            className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
          />
          <Button
            onClick={() => {
              if (!niche || !industry) { toast.error("Enter niche and industry"); return; }
              scrapeMutation.mutate({ niche, industry });
            }}
            disabled={scrapeMutation.isPending}
            className="gradient-ocean-royale text-white shrink-0"
          >
            <Plus className="h-4 w-4 mr-1" /> {scrapeMutation.isPending ? "Scraping..." : "Scrape Leads"}
          </Button>
        </div>
      </div>

      {/* Search & Bulk Actions */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#F0F0FF]/30" />
          <Input
            placeholder="Search leads..."
            value={searchFilter}
            onChange={e => setSearchFilter(e.target.value)}
            className="pl-9 bg-[#0D0D2B] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30"
          />
        </div>
        {selectedIds.length > 0 && (
          <Button
            variant="outline"
            onClick={() => deleteMutation.mutate({ ids: selectedIds })}
            className="border-red-500/40 text-red-400 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4 mr-1" /> Delete ({selectedIds.length})
          </Button>
        )}
        <Button variant="outline" onClick={() => refetch()} className="border-[#4169E1]/30 text-[#F0F0FF]/70">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* Leads Table */}
      <div className="cyber-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#4169E1]/20">
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(filteredLeads.map(l => l.id));
                      else setSelectedIds([]);
                    }}
                    className="rounded border-[#4169E1]/40"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Score</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Value</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#F0F0FF]/50 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#F0F0FF]/40">Loading leads...</td></tr>
              ) : filteredLeads.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#F0F0FF]/40">No leads yet. Scrape some above!</td></tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead.id} className="border-b border-[#4169E1]/10 hover:bg-[#4169E1]/5 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        className="rounded border-[#4169E1]/40"
                      />
                    </td>
                    {editingId === lead.id ? (
                      <>
                        <td className="px-4 py-2">
                          <Input
                            value={editData.name}
                            onChange={e => setEditData({ ...editData, name: e.target.value })}
                            className="h-8 text-xs bg-[#0A0A1A] border-[#00FFFF]/40 text-[#F0F0FF]"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <Input
                            value={editData.company}
                            onChange={e => setEditData({ ...editData, company: e.target.value })}
                            className="h-8 text-xs bg-[#0A0A1A] border-[#00FFFF]/40 text-[#F0F0FF]"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <Input
                            value={editData.email}
                            onChange={e => setEditData({ ...editData, email: e.target.value })}
                            className="h-8 text-xs bg-[#0A0A1A] border-[#00FFFF]/40 text-[#F0F0FF]"
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-[#F0F0FF]">{lead.name || "—"}</div>
                          <div className="text-xs text-[#F0F0FF]/40">{lead.role || ""}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-[#F0F0FF]/70">{lead.company || "—"}</td>
                        <td className="px-4 py-3 text-sm text-[#00FFFF]/80 font-mono">{lead.email || "—"}</td>
                      </>
                    )}
                    <td className="px-4 py-3"><ScoreBadge score={lead.score} /></td>
                    <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                    <td className="px-4 py-3 text-sm text-[#D4AF37] font-medium">
                      ${(lead.pipelineValue || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === lead.id ? (
                        <div className="flex gap-1">
                          <button onClick={saveEdit} className="p-1 rounded hover:bg-green-500/20 text-green-400">
                            <Check className="h-4 w-4" />
                          </button>
                          <button onClick={() => setEditingId(null)} className="p-1 rounded hover:bg-red-500/20 text-red-400">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEditing(lead)}
                          className="text-xs text-[#4169E1] hover:text-[#00FFFF] transition-colors"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: string | null }) {
  if (!score) return <span className="text-xs text-[#F0F0FF]/30">—</span>;
  const label = score.charAt(0).toUpperCase() + score.slice(1);
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold score-${score}`}>
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status) return null;
  const colors: Record<string, string> = {
    new: "text-[#4169E1] bg-[#4169E1]/10",
    contacted: "text-[#BF00FF] bg-[#BF00FF]/10",
    replied: "text-[#00FFFF] bg-[#00FFFF]/10",
    converted: "text-[#D4AF37] bg-[#D4AF37]/10",
    lost: "text-red-400 bg-red-400/10",
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${colors[status] || ""}`}>
      {status}
    </span>
  );
}
