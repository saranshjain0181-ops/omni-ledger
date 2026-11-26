'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Sliders,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Lock,
  FileCheck2,
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  CovenantGuardianEngine,
  CovenantTest,
  CureScenarioResult
} from '@/lib/covenants/covenantGuardian';

export default function CovenantGuardianView() {
  const engine = useMemo(() => new CovenantGuardianEngine(), []);
  const [covenants] = useState<CovenantTest[]>(() => engine.getCovenants());
  const [selectedCovenantId, setSelectedCovenantId] = useState<string>(covenants[0]?.id || '');

  // Cure Sandbox Sliders
  const [equityCure, setEquityCure] = useState(1500000);
  const [capexDeferral, setCapexDeferral] = useState(1000000);
  const [showCertModal, setShowCertModal] = useState(false);

  const selectedCovenant = covenants.find(c => c.id === selectedCovenantId) || covenants[0];

  const cureResult: CureScenarioResult = useMemo(() => {
    return engine.simulateCure(selectedCovenant.id, equityCure, capexDeferral);
  }, [engine, selectedCovenant, equityCure, capexDeferral]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-md">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Covenant & Credit Guardian</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                AGREEMENT AS CODE
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Executable credit facility covenants, headroom forecasts, breach probability distributions, and cure planning sandbox.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCertModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-amber-600 to-rose-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all"
        >
          <FileCheck2 className="w-4 h-4" />
          Generate Compliance Certificate
        </button>
      </div>

      {/* Covenant Status Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {covenants.map((cov) => {
          const isSelected = selectedCovenant.id === cov.id;
          return (
            <div
              key={cov.id}
              onClick={() => setSelectedCovenantId(cov.id)}
              className={`glass-panel p-5 rounded-3xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-amber-50/80 border-amber-400 shadow-xl ring-2 ring-amber-200'
                  : 'bg-white/70 border-white/60 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 font-bold">{cov.id}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  cov.status === 'SAFE'
                    ? 'bg-emerald-100 text-emerald-800'
                    : cov.status === 'WARNING'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {cov.status}
                </span>
              </div>

              <h4 className="text-xs font-bold text-slate-800 mt-2">{cov.covenantName}</h4>
              <p className="text-[10px] text-slate-400 font-mono truncate">{cov.facilityName}</p>

              {/* Headroom Gauge Indicator */}
              <div className="mt-3 p-3 rounded-2xl bg-white/90 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Current Value:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {cov.currentValue}{cov.metricType === 'MIN_LIQUIDITY' ? ' USD' : 'x'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Covenant Limit:</span>
                  <span className="font-mono font-bold text-slate-700">
                    {cov.isMaxLimit ? 'Max ' : 'Min '}{cov.thresholdLimit}{cov.metricType === 'MIN_LIQUIDITY' ? ' USD' : 'x'}
                  </span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-semibold">Headroom Cushion:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    {cov.currentHeadroom > 1000 ? `$${(cov.currentHeadroom / 1000000).toFixed(2)}M` : `${cov.currentHeadroom}x`}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Breach Probability:</span>
                <span className={`font-mono font-bold ${cov.breachProbabilityPct > 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {cov.breachProbabilityPct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cure Sandbox Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-600" />
              Remedial Cure Planner Sandbox ({selectedCovenant.covenantName})
            </h4>
            <p className="text-xs text-slate-500">
              Model proactive cures (equity injections, capex deferrals, debt retirement) to de-risk upcoming test date ({selectedCovenant.nextTestDate})
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">Simulation Mode</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sliders */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/80 border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Equity Cure Capital Contribution</span>
                <span className="font-mono font-bold text-emerald-700">${(equityCure / 1000000).toFixed(2)}M</span>
              </div>
              <input
                type="range"
                min={0}
                max={5000000}
                step={250000}
                value={equityCure}
                onChange={(e) => setEquityCure(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>$0</span>
                <span>$2.5M</span>
                <span>$5.0M</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Capex Deferral & Cost Reduction</span>
                <span className="font-mono font-bold text-teal-700">${(capexDeferral / 1000000).toFixed(2)}M</span>
              </div>
              <input
                type="range"
                min={0}
                max={3000000}
                step={100000}
                value={capexDeferral}
                onChange={(e) => setCapexDeferral(parseFloat(e.target.value))}
                className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>$0</span>
                <span>$1.5M</span>
                <span>$3.0M</span>
              </div>
            </div>
          </div>

          {/* Revised Headroom & Breach Forecast */}
          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 uppercase">Simulated Cure Outcome</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                CURE ELIGIBLE
              </span>
            </div>

            <p className="text-xs text-amber-900 font-medium">{cureResult.cureAction}</p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white/90 border border-amber-200">
                <div className="text-[10px] text-slate-400 uppercase">Revised Headroom</div>
                <div className="text-xl font-black text-emerald-600 mt-1">
                  +{cureResult.revisedHeadroom}x
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Up from {selectedCovenant.currentHeadroom}x</div>
              </div>

              <div className="p-3 rounded-xl bg-white/90 border border-amber-200">
                <div className="text-[10px] text-slate-400 uppercase">Post-Cure Breach Risk</div>
                <div className="text-xl font-black text-emerald-600 mt-1">
                  {cureResult.newBreachProbabilityPct}%
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Down from {selectedCovenant.breachProbabilityPct}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Certificate Modal */}
      <AnimatePresence>
        {showCertModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-lg p-6 rounded-3xl border border-white/80 bg-white/95 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Officer Compliance Certificate</h4>
                  <p className="text-xs text-slate-500">Drafted per Section 7.2 of the Credit Agreement</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono">
                <div>Certification Date: <span className="font-bold text-slate-800">2026-11-04</span></div>
                <div>Borrower: <span className="font-bold text-slate-800">OmniLedger Operating Inc.</span></div>
                <div>Leverage Covenant: <span className="text-emerald-700 font-bold">2.70x (PASS vs. 3.50x Limit)</span></div>
                <div>DSCR Covenant: <span className="text-emerald-700 font-bold">1.62x (PASS vs. 1.25x Floor)</span></div>
                <div>Liquidity Floor: <span className="text-emerald-700 font-bold">$6.45M (PASS vs. $3.00M Floor)</span></div>
                <div className="pt-2 border-t border-slate-200 text-[10px] text-slate-500">
                  Ready for Authorized Officer Digital Co-Signature.
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setShowCertModal(false)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                >
                  Close & Archive
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
