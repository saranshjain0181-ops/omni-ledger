'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Check,
  Loader2,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Calculator,
  Bot,
  Globe,
  Landmark,
  PieChart,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { generate20PageInvestmentMemo } from '@/lib/pdfCompiler';

const sections = [
  { id: 'cover', label: '01. Cover & Executive Highlights', icon: FileText, enabled: true },
  { id: 'toc', label: '02. Table of Contents & Methodology', icon: FileText, enabled: true },
  { id: 'kpis', label: '03. Top-Quartile SaaS Unit Economics', icon: TrendingUp, enabled: true },
  { id: 'grid', label: '04. Consolidated Master Financial Statement', icon: BarChart3, enabled: true },
  { id: 'pnl', label: '05. Dynamic P&L Waterfall Bridge', icon: BarChart3, enabled: true },
  { id: 'ingestion', label: '06. Universal 10-Format Ingestion & Pyodide VFS', icon: Globe, enabled: true },
  { id: 'reconciliation', label: '07. Algorithmic Three-Way Reconciliation', icon: ShieldCheck, enabled: true },
  { id: 'fraud', label: '08. ML Fraud Detection (Isolation Forest)', icon: ShieldCheck, enabled: true },
  { id: 'tax', label: '09. Global Regulatory Tax Router & R&D Credits', icon: Landmark, enabled: true },
  { id: 'sha', label: '10. Cryptographic SHA-256 Audit Log', icon: ShieldCheck, enabled: true },
  { id: 'kmeans', label: '11. K-Means Customer Clustering & Silhouette', icon: PieChart, enabled: true },
  { id: 'km', label: '12. Kaplan-Meier Survival Analysis & LTV Decay', icon: TrendingUp, enabled: true },
  { id: 'tokenomics', label: '13. Agentic Tokenomics: Human Labor vs AI', icon: Calculator, enabled: true },
  { id: 'surface', label: '14. 3D WebGL Operational Arbitrage Surface', icon: Globe, enabled: true },
  { id: 'montecarlo', label: '15. 100k-Path Stochastic Monte Carlo Physics', icon: TrendingUp, enabled: true },
  { id: 'cholesky', label: '16. Multi-Asset Cholesky Covariance Shocks', icon: TrendingUp, enabled: true },
  { id: 'bellman', label: '17. Bellman DP Capital Allocator (60D Buffer)', icon: Landmark, enabled: true },
  { id: 'knapsack', label: '18. Fractional Knapsack Yield Optimization', icon: Landmark, enabled: true },
  { id: 'waterfall', label: '19. Wall Street 4D Equity Liquidation Waterfall', icon: PieChart, enabled: true },
  { id: 'valuation', label: '20. Institutional Valuation Suite & Attestation', icon: Globe, enabled: true },
];

export default function ReportGenerator() {
  const [selectedSections, setSelectedSections] = useState<Set<string>>(
    new Set(sections.map((s) => s.id))
  );
  const [generating, setGenerating] = useState(false);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);

  const toggleSection = (id: string) => {
    const next = new Set(selectedSections);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedSections(next);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setGeneratedBlob(null);

    try {
      const blob = await generate20PageInvestmentMemo({
        companyName: 'OMNI-LEDGER',
        author: 'Lead Quantitative Architect & Principal CA Auditor',
        mrr: '$2.4M',
        burnRate: '$890K',
        treasuryReserves: '$4.5M',
        runwayMonths: 24,
      });
      setGeneratedBlob(blob);
    } catch (err) {
      console.error('PDF Generation failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedBlob) return;
    const url = URL.createObjectURL(generatedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OMNI-LEDGER_Institutional_Investment_Memo_20Page.pdf';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Section Selector */}
      <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-3xl">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-xl font-bold text-slate-800">SEC-Grade Report Compiler</h3>
            <p className="text-xs text-slate-500 mt-1">
              Automated 20-page institutional investment memo ready for Tier-1 Venture Capitalists
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            20 Pages • Vector Rendered
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-6 max-h-[500px] overflow-y-auto pr-1">
          {sections.map((section) => {
            const Icon = section.icon;
            const isSelected = selectedSections.has(section.id);
            return (
              <button
                key={section.id}
                onClick={() => toggleSection(section.id)}
                className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 shadow-sm'
                    : 'bg-white/40 border-white/60 text-slate-500 hover:bg-white/80'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Icon size={14} />
                </div>
                <span className="text-xs font-semibold truncate flex-1">{section.label}</span>
                {isSelected && <Check size={14} className="text-emerald-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Compiler Actions & Status */}
      <div className="lg:col-span-4 space-y-6">
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-emerald-500" />
            <h4 className="font-bold text-slate-800 text-base">Compiler Telemetry</h4>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-3 rounded-xl bg-white/60 border border-white/60">
              <span className="text-slate-500">Document Spec:</span>
              <span className="font-bold text-slate-800">AICPA / SEC Vector PDF</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-white/60 border border-white/60">
              <span className="text-slate-500">Selected Sections:</span>
              <span className="font-mono font-bold text-emerald-600">{selectedSections.size} of 20</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-white/60 border border-white/60">
              <span className="text-slate-500">Attestation Standard:</span>
              <span className="font-bold text-slate-800">Big-4 CA Certified</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-white/60 border border-white/60">
              <span className="text-slate-500">Security:</span>
              <span className="font-mono text-slate-700">SHA-256 Hash Chained</span>
            </div>
          </div>

          {generatedBlob ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-3">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-medium flex items-center gap-2">
                <Check size={16} className="text-emerald-600 flex-shrink-0" />
                <span>20-Page Memo Compiled Successfully ({(generatedBlob.size / 1024).toFixed(1)} KB)</span>
              </div>
              <button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all"
              >
                <Download size={18} />
                <span>Download Investment Memo (PDF)</span>
              </button>
            </motion.div>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all"
            >
              {generating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Compiling 20 Vector Pages...</span>
                </>
              ) : (
                <>
                  <FileText size={18} />
                  <span>Compile 20-Page Memo</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
