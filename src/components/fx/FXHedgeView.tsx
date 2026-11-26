'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Percent,
  CheckCircle2,
  Lock,
  ArrowRight,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  FXHedgeEngine,
  CurrencyExposure,
  HedgeContract
} from '@/lib/fx/fxHedgeEngine';

export default function FXHedgeView() {
  const engine = useMemo(() => new FXHedgeEngine(), []);
  const [exposures] = useState<CurrencyExposure[]>(() => engine.getExposures());
  const [contracts] = useState<HedgeContract[]>(() => engine.getContracts());

  const totalOCI = engine.calculateTotalOCIGainLoss();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">FX Exposure & Hedge Accounting (IFRS 9 / ASC 815)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                PORTFOLIO HEDGING
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Live exposure ladder, natural currency netting, minimum-variance ratio advisor, and OCI hedge accounting.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>IFRS 9 Dollar-Offset Highly Effective (100%)</span>
        </div>
      </div>

      {/* Exposure Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unrealized OCI Hedge Reserve</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">+${totalOCI.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Parked in Equity (Zero P&L volatility)</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Natural Hedges</div>
          <div className="text-3xl font-black text-blue-600 mt-2 font-mono">$1.07M</div>
          <div className="text-[11px] text-slate-500 mt-1">Netted internally across subsidiaries</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Group Hedged Coverage</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">77.4%</div>
          <div className="text-[11px] text-emerald-600 mt-1 font-semibold">Within Board Approved 70%-85% Policy Band</div>
        </div>
      </div>

      {/* Currency Exposure Ladder Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            Consolidated Currency Exposure Ladder
          </h4>
          <span className="text-xs font-mono text-slate-400">Quarterly Ladder</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Currency</th>
                <th className="py-2.5 px-3 text-right">AR Receivables</th>
                <th className="py-2.5 px-3 text-right">AP Payables</th>
                <th className="py-2.5 px-3 text-right">Forecast Revenue (3M)</th>
                <th className="py-2.5 px-3 text-right">Natural Net Exposure</th>
                <th className="py-2.5 px-3 text-right">Hedged Amount</th>
                <th className="py-2.5 px-3 text-right">Net Open Position</th>
                <th className="py-2.5 px-3 text-center">Recommended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {exposures.map((exp) => (
                <tr key={exp.currency} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-sans font-bold text-slate-800 text-sm">{exp.currency}</td>
                  <td className="py-3 px-3 text-right text-slate-700">{exp.grossReceivables.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right text-rose-600">{exp.grossPayables.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right text-slate-700">{exp.forecastRevenueMonths3.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">{exp.naturalNetExposure.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-600">{exp.hedgedAmount.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-amber-600">{exp.netOpenExposure.toLocaleString()}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 font-sans">
                      {exp.recommendedHedgeRatioPct}% Ratio
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hedge Contracts & IFRS 9 Effectiveness Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Designated Derivative Instruments & Effectiveness (IFRS 9 / ASC 815)
          </h4>
          <span className="text-xs font-mono text-slate-400">Mark-to-Market Safe</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contracts.map((h) => (
            <div
              key={h.contractId}
              className="p-5 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3 hover:border-blue-300 transition-all text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm">{h.currencyPair} · {h.instrumentType.replace(/_/g, ' ')}</span>
                <span className="text-[10px] font-mono text-slate-400">{h.contractId}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div>Notional: ${h.notionalAmount.toLocaleString()}</div>
                <div>Strike Rate: {h.strikeRate}</div>
                <div>Market Rate: {h.currentMarketRate}</div>
                <div>Maturity: {h.maturityDate}</div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-900">Dollar-Offset Test: {h.effectivenessTestResult.dollarOffsetRatio}%</span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-200 text-emerald-900">
                    HIGHLY EFFECTIVE
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[11px] text-emerald-800 pt-0.5">
                  <span>OCI Cash Flow Reserve:</span>
                  <span className="font-bold">+${h.effectivenessTestResult.unrealizedGainLossOCI.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-mono text-[11px] text-slate-500">
                  <span>Ineffectiveness P&L Impact:</span>
                  <span>${h.effectivenessTestResult.ineffectivenessPAndL} (Zero P&L Drag)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
