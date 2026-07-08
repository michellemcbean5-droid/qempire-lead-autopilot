import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { Zap, Target, Mail, BarChart3, Rocket, Globe, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  if (user) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen" style={{ background: '#0A0A1A' }}>
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#4169E1] rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#BF00FF] rounded-full blur-[120px]" />
        </div>

        <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Zap className="h-7 w-7 text-[#00FFFF]" />
            <span className="text-2xl font-bold text-[#F0F0FF] font-['Space_Grotesk']">Q-Empire</span>
          </div>
          <Button
            onClick={() => startLogin()}
            className="gradient-ocean-royale text-white font-semibold px-6"
          >
            Sign In
          </Button>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4169E1]/40 bg-[#4169E1]/10 mb-8">
            <Rocket className="h-4 w-4 text-[#00FFFF]" />
            <span className="text-sm text-[#F0F0FF]/80">AI-Powered Sales Automation</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-[#F0F0FF] font-['Space_Grotesk'] leading-tight mb-6">
            Lead Generation on{" "}
            <span className="gradient-text-ocean">Autopilot</span>
          </h1>

          <p className="text-xl text-[#F0F0FF]/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Scrape leads, score them with AI, generate personalized emails, and close deals — all with a single button push. No cold calling needed.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => startLogin()}
              size="lg"
              className="gradient-ocean-royale text-white font-bold text-lg px-8 py-6 glow-blue"
            >
              Launch Autopilot <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-8 py-24">
        <h2 className="text-3xl font-bold text-center text-[#F0F0FF] font-['Space_Grotesk'] mb-4">
          Your AI Sales Machine
        </h2>
        <p className="text-center text-[#F0F0FF]/50 mb-16 max-w-xl mx-auto">
          Everything you need to fill your pipeline and close deals, powered by Q-Empire AI.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Target, title: "AI Lead Scraping", desc: "Enter a niche and industry — our AI finds decision-makers with verified emails.", color: "#4169E1" },
            { icon: Zap, title: "Smart Lead Scoring", desc: "AI evaluates every lead as Hot, Warm, or Cold with qualification summaries.", color: "#BF00FF" },
            { icon: Mail, title: "AI Email Generation", desc: "Personalized outreach crafted in Q-Empire's brand voice for each lead.", color: "#00FFFF" },
            { icon: Rocket, title: "One-Click Autopilot", desc: "Scrape → Score → Email → Follow-up. All automated with one button.", color: "#D4AF37" },
            { icon: BarChart3, title: "Campaign Analytics", desc: "Track opens, replies, and conversions with real-time visual dashboards.", color: "#2EC4B6" },
            { icon: Globe, title: "Competitor Analysis", desc: "Audit websites and build strategic plans to dominate your market.", color: "#4169E1" },
          ].map((feature, i) => (
            <div key={i} className="cyber-card p-6 group">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                style={{ background: `${feature.color}20` }}
              >
                <feature.icon className="h-6 w-6" style={{ color: feature.color }} />
              </div>
              <h3 className="text-lg font-semibold text-[#F0F0FF] mb-2 font-['Space_Grotesk']">
                {feature.title}
              </h3>
              <p className="text-sm text-[#F0F0FF]/50 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Mascot Section */}
      <section className="max-w-7xl mx-auto px-8 py-16">
        <div className="flex items-center justify-center gap-8">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center mx-auto mb-3 glow-purple animate-float" title="Michelle - The Q-Empire Mermaid">
              <span className="text-2xl">👑</span>
            </div>
            <p className="text-xs text-[#F0F0FF]/50">Michelle</p>
            <p className="text-xs text-[#F0F0FF]/30">Your AI Guide</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[#00FFFF]/20 border-2 border-[#00FFFF]/50 flex items-center justify-center mx-auto mb-3 glow-aqua animate-pulse-glow" title="Q-Bot - AI Companion">
              <Zap className="h-7 w-7 text-[#00FFFF]" />
            </div>
            <p className="text-xs text-[#F0F0FF]/50">Q-Bot</p>
            <p className="text-xs text-[#F0F0FF]/30">AI Companion</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-8 py-24 text-center">
        <div className="cyber-card p-12 relative overflow-hidden">
          <div className="absolute inset-0 gradient-ocean-royale opacity-10" />
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-[#F0F0FF] font-['Space_Grotesk'] mb-4">
              Ready to Automate Your Sales?
            </h2>
            <p className="text-[#F0F0FF]/60 mb-8 max-w-lg mx-auto">
              Join Q-Empire clients who are closing deals on autopilot while their competitors are still cold calling.
            </p>
            <Button
              onClick={() => startLogin()}
              size="lg"
              className="gradient-ocean-royale text-white font-bold text-lg px-8 py-6 glow-purple"
            >
              Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#4169E1]/20 py-8 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-[#00FFFF]" />
            <span className="text-sm text-[#F0F0FF]/60 font-['Space_Grotesk']">Q-Empire Automation Division</span>
          </div>
          <p className="text-xs text-[#F0F0FF]/40">Powered by AI. Built for closers.</p>
        </div>
      </footer>
    </div>
  );
}
