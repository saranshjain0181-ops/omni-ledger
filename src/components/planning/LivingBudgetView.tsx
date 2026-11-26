'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileSpreadsheet,
  TrendingUp,
  Sliders,
  Award,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  BarChart2
} from 'lucide-react';
import {
  LivingBudgetEngine,
  PlanningDriver,
  StatementLineItem,
  ModelTournamentCandidate
} from '@/lib/planning/livingBudget';

export default function LivingBudgetView() {
  const engine = useMemo(() => new LivingBudgetEngine(), []);
  const [drivers] = useState<PlanningDriver[]>(() => engine.getDrivers());
  const [statements] = useState<StatementLineItem[]>(() => engine.getStatements());
  const [tournament] = useState<ModelTournamentCandidate[]>(() => engine.getTournamentResults());

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Living Budget & Rolling Forecast</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                DRIVER-BASED DAG
              </span>
            </div>
            <p className="text-xs text-slate-500">
              3-statement automated reforecast, backtested model tournaments, and 80% conformal prediction intervals.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <Award className="w-4 h-4 text-emerald-600" />
          <span>Champion: Gradient Boosted Trees (3.4% WAPE)</span>
        </div>
      </div>

      {/* Driver Summary Ribbons */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {drivers.map((drv) => (
          <div key={drv.id} className="glass-panel p-4 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md space-y-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase">{drv.name}</div>
            <div className="text-xl font-black text-slate-800 font-mono">
              {drv.currentValue.toLocaleString()} {drv.unit}
            </div>
            <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{drv.projectedAnnualGrowthPct}% Annual Target</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3-Statement Rolling Forecast Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-emerald-600" />
            3-Statement Rolling Horizon (Actuals vs. Forecast)
          </h4>
          <span className="text-xs font-mono text-slate-400">80% Calibrated Intervals</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Statement Line</th>
                <th className="py-2.5 px-3 text-right">Q2 Actual</th>
                <th className="py-2.5 px-3 text-right">Q3 Actual</th>
                <th className="py-2.5 px-3 text-right bg-emerald-50/50">Q4 Forecast</th>
                <th className="py-2.5 px-3 text-right bg-emerald-50/50">Q1 '27 Forecast</th>
                <th className="py-2.5 px-3 text-right bg-emerald-50/50">Q2 '27 Forecast</th>
                <th className="py-2.5 px-3 text-center">80% Confidence Band</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {statements.map((st) => (
                <tr key={st.code} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-sans font-semibold text-slate-800">
                    <div>{st.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{st.code} · {st.statementType.replace(/_/g, ' ')}</div>
                  </td>
                  <td className="py-3 px-3 text-right text-slate-500">${st.historicalActualQ2.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-800">${st.historicalActualQ3.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-700 bg-emerald-50/30">
                    ${st.forecastQ4.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-700 bg-emerald-50/30">
                    ${st.forecastQ1_2027.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-700 bg-emerald-50/30">
                    ${st.forecastQ2_2027.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center text-[10px] text-slate-500 font-sans">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700">
                      ${(st.calibratedInterval80Pct[0] / 1000).toFixed(0)}k - ${(st.calibratedInterval80Pct[1] / 1000).toFixed(0)}k
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Tournament Leaderboard */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              Rolling-Origin Forecast Tournament Leaderboard
            </h4>
            <p className="text-xs text-slate-500">Models compete on rolling-origin historical backtests across 36 trailing months</p>
          </div>
          <span className="text-xs font-mono text-slate-400">Backtested Metrics</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {tournament.map((cand, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border transition-all space-y-2 ${
                cand.selectedChampion
                  ? 'bg-emerald-50/90 border-emerald-400 shadow-md ring-2 ring-emerald-200'
                  : 'bg-white/80 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{cand.modelName}</span>
                {cand.selectedChampion && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                    CHAMPION
                  </span>
                )}
              </div>

              <div className="text-xs font-mono space-y-1 text-slate-600 pt-1">
                <div className="flex justify-between">
                  <span>WAPE Error:</span>
                  <span className="font-bold text-emerald-700">{cand.wapeErrorPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Forecast Bias:</span>
                  <span className="font-bold text-slate-700">{cand.biasPct > 0 ? '+' : ''}{cand.biasPct}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
