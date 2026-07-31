'use client';

import { useState } from 'react';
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
} from 'lucide-react';

const sections = [
  { id: 'cover', label: 'Cover Page', icon: FileText, enabled: true },
  { id: 'exec', label: 'Executive Summary', icon: FileText, enabled: true },
  { id: 'pnl', label: 'P&L Waterfall', icon: BarChart3, enabled: true },
  { id: 'cashflow', label: 'Cash Flow Analysis', icon: TrendingUp, enabled: true },
  { id: 'montecarlo', label: 'Monte Carlo Forecast', icon: TrendingUp, enabled: true },
  { id: 'audit', label: 'Audit & Compliance', icon: ShieldCheck, enabled: true },
  { id: 'fraud', label: 'Fraud Detection Report', icon: ShieldCheck, enabled: false },
  { id: 'valuation', label: 'Valuation Matrix', icon: Globe, enabled: true },
  { id: 'captable', label: 'Cap Table & Waterfall', icon: PieChart, enabled: true },
  { id: 'treasury', label: 'Treasury Optimization', icon: Landmark, enabled: true },
  { id: 'metrics', label: 'SaaS Metrics Dashboard', icon: Calculator, enabled: true },
  { id: 'ai', label: 'AI CFO Recommendations', icon: Bot, enabled: true },
];

export default function ReportGenerator() {
  const [selectedSections, setSelectedSections] = useState<Set<string>>(
    new Set(sections.filter((s) => s.enabled).map((s) => s.id))
  );
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const toggleSection = (id: string) => {
    const next = new Set(selectedSections);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedSections(next);
  };

  const handleGenerate = () => {
    setGenerating(true);
    setGenerated(false);
    // Simulate PDF generation
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 3000);
  };

  const handleDownload = () => {
    // Trigger a dummy download
    const blob = new Blob(['OMNI-LEDGER Investment Memo'], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OMNI-LEDGER_Investment_Memo.pdf';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Section Selector */}
      <div className="lg:col-span-2 glass-panel p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-1">Report Sections</h3>
        <p className="text-xs text-slate-500 mb-4">
          Select sections to include in your 20-page institutional investment memo
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sections.map((section) => {
            const Icon = section.icon;
            const isSelected = selectedSections.has(section.id);
            return (
              <motion.button
                key={section.id}
                onClick={() => toggleSection(section.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
                    : 'bg-white/40 border-white/30 text-slate-500 hover:bg-white/60'
                }`}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isSelected ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium flex-1">{section.label}</span>
                {isSelected && <Check className="w-4 h-4 text-emerald-500" />}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Preview & Generate */}
      <div className="space-y-4">
        <div className="glass-panel p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-3">Report Preview</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Selected Sections</span>
              <span className="font-semibold text-slate-700">{selectedSections.size}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Estimated Pages</span>
              <span className="font-semibold text-slate-700">{selectedSections.size * 2}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Format</span>
              <span className="font-semibold text-slate-700">PDF (Vector)</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Target</span>
              <span className="font-semibold text-slate-700">Tier-1 VC</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/30">
            {!generated ? (
              <motion.button
                onClick={handleGenerate}
                disabled={generating || selectedSections.size === 0}
                className="btn-primary w-full flex items-center justify-center gap-2"
                whileTap={{ scale: 0.98 }}
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Compiling Report...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Generate Investment Memo
                  </>
                )}
              </motion.button>
            ) : (
              <motion.button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-sm shadow-lg shadow-blue-200"
                whileTap={{ scale: 0.98 }}
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
              >
                <Download className="w-4 h-4" />
                Download PDF (20 pages)
              </motion.button>
            )}
          </div>
        </div>

        {/* Report format card */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <FileText className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-700">SEC-Grade Formatting</span>
          </div>
          <ul className="text-xs text-slate-500 space-y-1 ml-8">
            <li>• Vector-rendered charts & tables</li>
            <li>• jsPDF + AutoTable pipeline</li>
            <li>• Professional headers & footers</li>
            <li>• SHA-256 integrity hash</li>
          </ul>
        </div>

        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-4"
          >
            <div className="space-y-2">
              {['Capturing charts...', 'Rendering tables...', 'Compiling narrative...'].map(
                (step, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.8 }}
                    className="flex items-center gap-2 text-xs"
                  >
                    <Loader2 className="w-3 h-3 text-emerald-500 animate-spin" />
                    <span className="text-slate-500">{step}</span>
                  </motion.div>
                )
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
