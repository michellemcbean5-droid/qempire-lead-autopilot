import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { ArrowLeft, Plus, Mail, Zap, Play, Pause, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function CampaignDetail({ id }: { id: number }) {
  const [, setLocation] = useLocation();
  const { data: campaign, refetch } = trpc.campaigns.getById.useQuery({ id });
  const { data: steps, refetch: refetchSteps } = trpc.campaigns.getSteps.useQuery({ campaignId: id });
  const { data: emails } = trpc.emails.byCampaign.useQuery({ campaignId: id });

  const [newSubject, setNewSubject] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newDelay, setNewDelay] = useState("24");
  const [editingStepId, setEditingStepId] = useState<number | null>(null);
  const [editStepData, setEditStepData] = useState<{ subject: string; bodyTemplate: string; delayHours: number }>({ subject: "", bodyTemplate: "", delayHours: 24 });

  const addStepMutation = trpc.campaigns.addStep.useMutation({
    onSuccess: () => { toast.success("Step added!"); refetchSteps(); setNewSubject(""); setNewBody(""); },
  });
  const updateStepMutation = trpc.campaigns.updateStep.useMutation({
    onSuccess: () => { toast.success("Step updated!"); setEditingStepId(null); refetchSteps(); },
  });
  const generateEmailsMutation = trpc.campaigns.generateEmails.useMutation({
    onSuccess: (data) => { toast.success(`Generated ${data.generated} emails!`); },
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = trpc.campaigns.update.useMutation({
    onSuccess: () => { toast.success("Campaign updated!"); refetch(); },
  });

  if (!campaign) return <div className="text-[#F0F0FF]/40 py-12 text-center">Loading campaign...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => setLocation("/campaigns")} className="text-[#00FFFF] hover:text-[#00FFFF]/80">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">{campaign.name}</h1>
          <p className="text-sm text-[#F0F0FF]/50">{campaign.niche} / {campaign.industry}</p>
        </div>
        <div className="flex gap-2">
          {campaign.status === "active" ? (
            <Button onClick={() => updateMutation.mutate({ id, status: "paused" })} className="border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]">
              <Pause className="h-4 w-4 mr-1" /> Pause
            </Button>
          ) : (
            <Button onClick={() => updateMutation.mutate({ id, status: "active" })} className="gradient-ocean-royale text-white">
              <Play className="h-4 w-4 mr-1" /> Activate
            </Button>
          )}
          <Button
            onClick={() => generateEmailsMutation.mutate({ campaignId: id })}
            disabled={generateEmailsMutation.isPending}
            className="border border-[#BF00FF]/40 bg-[#BF00FF]/10 text-[#BF00FF]"
          >
            <Zap className="h-4 w-4 mr-1" /> {generateEmailsMutation.isPending ? "Generating..." : "AI Generate Emails"}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Leads" value={campaign.totalLeads || 0} color="#4169E1" />
        <StatCard label="Emails Sent" value={campaign.emailsSent || 0} color="#BF00FF" />
        <StatCard label="Opened" value={campaign.emailsOpened || 0} color="#00FFFF" />
        <StatCard label="Conversions" value={campaign.conversions || 0} color="#D4AF37" />
      </div>

      {/* Campaign Steps */}
      <div className="cyber-card p-5">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-4 uppercase tracking-wider">Follow-up Sequence</h3>

        {steps && steps.length > 0 ? (
          <div className="space-y-3 mb-4">
            {steps.map((step) => (
              <div key={step.id} className="p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/15">
                {editingStepId === step.id ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full gradient-ocean-royale flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {step.stepNumber}
                      </div>
                      <Input
                        value={editStepData.subject}
                        onChange={e => setEditStepData({ ...editStepData, subject: e.target.value })}
                        placeholder="Subject line..."
                        className="h-8 text-sm bg-[#0D0D2B] border-[#00FFFF]/30 text-[#F0F0FF]"
                      />
                      <Input
                        type="number"
                        value={editStepData.delayHours}
                        onChange={e => setEditStepData({ ...editStepData, delayHours: parseInt(e.target.value) || 24 })}
                        className="h-8 text-sm bg-[#0D0D2B] border-[#00FFFF]/30 text-[#F0F0FF] w-20"
                      />
                    </div>
                    <Textarea
                      value={editStepData.bodyTemplate}
                      onChange={e => setEditStepData({ ...editStepData, bodyTemplate: e.target.value })}
                      placeholder="Email body template... Use {{name}}, {{company}} as placeholders."
                      className="text-sm bg-[#0D0D2B] border-[#00FFFF]/30 text-[#F0F0FF] min-h-[100px]"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => updateStepMutation.mutate({ id: step.id, ...editStepData })}
                        className="bg-green-500/20 text-green-400 border border-green-500/30 h-7 text-xs"
                      >
                        <Check className="h-3 w-3 mr-1" /> Save
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setEditingStepId(null)}
                        className="bg-red-500/20 text-red-400 border border-red-500/30 h-7 text-xs"
                      >
                        <X className="h-3 w-3 mr-1" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full gradient-ocean-royale flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {step.stepNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#F0F0FF] truncate">{step.subject || "AI-generated subject"}</p>
                      {step.bodyTemplate && (
                        <p className="text-xs text-[#F0F0FF]/40 truncate mt-0.5">{step.bodyTemplate.slice(0, 80)}...</p>
                      )}
                      <p className="text-xs text-[#F0F0FF]/30 mt-0.5">Delay: {step.delayHours}h after previous</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingStepId(step.id);
                        setEditStepData({
                          subject: step.subject || "",
                          bodyTemplate: step.bodyTemplate || "",
                          delayHours: step.delayHours || 24,
                        });
                      }}
                      className="p-1.5 rounded hover:bg-[#4169E1]/20 text-[#4169E1] shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#F0F0FF]/40 mb-4">No steps configured yet. Add follow-up steps below.</p>
        )}

        {/* Add Step */}
        <div className="pt-3 border-t border-[#4169E1]/15 space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder="Subject line (optional, AI generates if empty)"
              value={newSubject}
              onChange={e => setNewSubject(e.target.value)}
              className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30 flex-1"
            />
            <Input
              type="number"
              placeholder="Delay (hrs)"
              value={newDelay}
              onChange={e => setNewDelay(e.target.value)}
              className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] w-24"
            />
          </div>
          <Textarea
            placeholder="Body template (optional). Use {{name}}, {{company}} for personalization. Leave empty for AI generation."
            value={newBody}
            onChange={e => setNewBody(e.target.value)}
            className="bg-[#0A0A1A] border-[#4169E1]/30 text-[#F0F0FF] placeholder:text-[#F0F0FF]/30 min-h-[80px]"
          />
          <Button
            onClick={() => {
              addStepMutation.mutate({
                campaignId: id,
                stepNumber: (steps?.length || 0) + 1,
                subject: newSubject || undefined,
                bodyTemplate: newBody || undefined,
                delayHours: parseInt(newDelay) || 24,
              });
            }}
            className="border border-[#00FFFF]/40 bg-[#00FFFF]/10 text-[#00FFFF]"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Step
          </Button>
        </div>
      </div>

      {/* Email Logs */}
      <div className="cyber-card p-5">
        <h3 className="text-sm font-semibold text-[#00FFFF] mb-4 uppercase tracking-wider">Email Activity</h3>
        {!emails || emails.length === 0 ? (
          <p className="text-sm text-[#F0F0FF]/40">No emails sent yet for this campaign.</p>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {emails.slice(0, 20).map(email => (
              <div key={email.id} className="flex items-center gap-3 p-2 rounded bg-[#0A0A1A]/50">
                <EmailStatusDot status={email.status} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#F0F0FF] truncate">{email.subject}</p>
                  <p className="text-xs text-[#F0F0FF]/40">Step {email.stepNumber} • Lead #{email.leadId}</p>
                </div>
                <span className="text-xs text-[#F0F0FF]/30">{email.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="cyber-card p-4 text-center">
      <p className="text-2xl font-bold font-['Space_Grotesk']" style={{ color }}>{value}</p>
      <p className="text-xs text-[#F0F0FF]/50 mt-1">{label}</p>
    </div>
  );
}

function EmailStatusDot({ status }: { status: string | null }) {
  const colors: Record<string, string> = {
    queued: "#F0F0FF",
    sent: "#4169E1",
    opened: "#00FFFF",
    replied: "#D4AF37",
    bounced: "#ff4444",
    failed: "#ff4444",
  };
  return <div className="w-2 h-2 rounded-full shrink-0" style={{ background: colors[status || "queued"] }} />;
}
