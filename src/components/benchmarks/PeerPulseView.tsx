'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  ShieldCheck, 
  TrendingUp, 
  Lock, 
  BarChart3, 
  Layers, 
  HelpCircle,
  Award,
  Sparkles,
  Users
} from 'lucide-react';
import { PeerPulseEngine, PeerCohort, MetricBenchmark, PrivacyBudget } from '@/lib/benchmarks/peerPulse';

export default function PeerPulseView() {
  const [engine] = useState(() => new PeerPulseEngine());
  const [cohorts] = useState<PeerCohort[]>(() => engine.getCohorts());
  const [selectedCohortId, setSelectedCohortId] = useState<string>('COHORT-SAAS-AI-20M');
  const [benchmarks, setBenchmarks] = useState<MetricBenchmark[]>(() => engine.getBenchmarks('COHORT-SAAS-AI-20M'));
  const [budget, setBudget] = useState<PrivacyBudget>(() => engine.getPrivacyBudget());
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('net_revenue_retention');

  const selectedCohort = cohorts.find(c => c.id === selectedCohortId) || cohorts[0];
  const selectedMetric = benchmarks.find(m => m.key === selectedMetricKey) || benchmarks[0];

  const handleSelectCohort = (id: string) => {
    setSelectedCohortId(id);
    setBenchmarks(engine.getBenchmarks(id));
  };

  const handleRunPrivacyQuery = (key: string) => {
    setSelectedMetricKey(key);
    engine.queryMetric(selectedCohortId, key);
    setBudget(engine.getPrivacyBudget());
  };

  return (
    <div className="w-full h-full flex flex-col space-y-6 p-6">
      {/* Top Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 text-white shadow-md">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-950 via-indigo-900 to-slate-800">
                  Peer Pulse: Federated Private Benchmarks
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 6 · Secure Multi-Party Aggregation (SecAgg) · (ε, δ)-Differential Privacy · Cohort Quartiles
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cohorts.map((c) => (
              <button
                key={c.id}
                onClick={() => handleSelectCohort(c.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                  selectedCohortId === c.id
                    ? 'bg-gradient-to-r from-teal-500 to-indigo-600 text-white'
                    : 'bg-white/60 text-slate-700 hover:bg-white/80'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cohort Size</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {selectedCohort.peerCount} <span className="text-xs font-medium text-slate-500">Peers</span>
            </div>
            <div className="text-[11px] text-teal-600 font-semibold mt-0.5">
              {selectedCohort.arrBand}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Privacy Budget Remaining</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              ε = {budget.remainingEpsilon.toFixed(2)} <span className="text-xs font-medium text-slate-500">/ 5.0</span>
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Differential Privacy Noise Active
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Top Decile (P90) Metrics</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {benchmarks.filter(b => b.percentileRank >= 90).length} of {benchmarks.length}
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              NRR & Rule of 40 in Top Tier
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cryptographic Security</span>
            <div className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              SecAgg
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Zero Raw Data Exfiltration
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List of Benchmarked Metrics */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Federated Peer Quartile Comparisons
          </h3>

          <div className="space-y-4">
            {benchmarks.map((bm) => (
              <div
                key={bm.key}
                onClick={() => handleRunPrivacyQuery(bm.key)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                  selectedMetricKey === bm.key
                    ? 'bg-teal-50/70 border-teal-300 shadow-md ring-1 ring-teal-400'
                    : 'bg-white/70 border-white/80 hover:bg-white/90 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{bm.displayName}</h4>
                    <span className="text-[11px] text-slate-500">{bm.unit}</span>
                  </div>

                  <div className="text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        bm.percentileRank >= 90
                          ? 'bg-emerald-100 text-emerald-800'
                          : bm.percentileRank >= 50
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {bm.percentileRank}th Percentile
                    </span>
                    <div className="text-base font-black text-slate-900 font-mono mt-0.5">
                      {bm.myValue} {bm.unit}
                    </div>
                  </div>
                </div>

                {/* Percentile Distribution Range Bar */}
                <div className="mt-4 pt-2 border-t border-slate-100 space-y-2">
                  <div className="relative w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    {/* Background Quartile Bands */}
                    <div className="absolute top-0 bottom-0 left-0 w-1/4 bg-rose-200/50" />
                    <div className="absolute top-0 bottom-0 left-1/4 w-1/4 bg-amber-200/50" />
                    <div className="absolute top-0 bottom-0 left-2/4 w-1/4 bg-teal-200/50" />
                    <div className="absolute top-0 bottom-0 left-3/4 w-1/4 bg-emerald-200/60" />

                    {/* Omni-Ledger Position Indicator */}
                    <div
                      className="absolute top-0 bottom-0 w-2.5 bg-indigo-600 rounded-full ring-2 ring-white shadow-md transform -translate-x-1/2"
                      style={{ left: `${bm.percentileRank}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>P25: {bm.p25}</span>
                    <span>Median: {bm.median}</span>
                    <span>P75: {bm.p75}</span>
                    <span>P90: {bm.p90}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Deep-Dive Detail & Privacy Gauge */}
        <div className="lg:col-span-5 space-y-4">
          <motion.div
            key={selectedMetric.key}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-5"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-100 px-2.5 py-0.5 rounded-full">
                Metric Deep-Dive
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedMetric.displayName}</h3>
              <p className="text-xs text-slate-600 mt-1">{selectedMetric.interpretation}</p>
            </div>

            <div className="p-4 rounded-xl bg-white/80 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Strategic CFO Takeaway
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Operating at the <strong className="text-indigo-900">{selectedMetric.percentileRank}th percentile</strong> positions Omni-Ledger well ahead of the median peer in this cohort ({selectedMetric.median} {selectedMetric.unit}). This metric should be highlighted in Series B / Growth Round pitch presentations.
              </p>
            </div>

            {/* Differential Privacy Guarantee Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <Lock className="w-4 h-4 text-indigo-600" />
                <span>Zero-Knowledge Differential Privacy</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Peer figures are aggregated using homomorphic secret sharing. No company can reconstruct another member’s individual records. Query noise factor: <span className="font-mono text-indigo-700">±{budget.noiseScaleFactor}</span>.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
