import AdvancedURLInputCard from "@/components/AdvancedURLInputCard";
import AnimatedCanvas from "@/components/AnimatedCanvas";
import UserStatus from "@/components/UserStatus";
import { Shield, Zap, Eye } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white relative overflow-hidden -mt-16 pt-16">
      <AnimatedCanvas />
      <UserStatus />
      
      {/* Header */}
      <div className="relative z-10 text-center mb-8 px-6">
        <div className="flex items-center justify-center mb-4">
          <Shield className="w-12 h-12 text-[#00FFC6] mr-3" />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#00FFC6] to-[#0077FF] bg-clip-text text-transparent">
            PhishGuard
          </h1>
        </div>
        <p className="text-xl text-white/80 max-w-2xl mx-auto mb-2">
          Advanced URL Security Analyzer
        </p>
        <p className="text-sm text-white/60 max-w-xl mx-auto">
          Protect yourself from phishing attacks with our AI-powered heuristic analysis system
        </p>
      </div>

      {/* Main Input Section */}
      <div className="relative z-10 w-full max-w-4xl px-6">
        <AdvancedURLInputCard />
      </div>

      {/* Features */}
      <div className="relative z-10 mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl px-6">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
          <Zap className="w-8 h-8 text-[#00FFC6] mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">Real-time Analysis</h3>
          <p className="text-white/70 text-sm">
            Instant heuristic analysis of URLs using advanced pattern detection
          </p>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
          <Eye className="w-8 h-8 text-[#0077FF] mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">Comprehensive Checks</h3>
          <p className="text-white/70 text-sm">
            HTTPS validation, suspicious TLD detection, and entropy analysis
          </p>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
          <Shield className="w-8 h-8 text-[#00FFC6] mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">Security Score</h3>
          <p className="text-white/70 text-sm">
            Get a clear 0-100 security score with detailed breakdown
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-16 text-center text-white/50 text-sm">
        <p>© 2024 PhishGuard. Built with Next.js & AI-powered security analysis.</p>
      </div>
    </main>
  );
}
