'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { PieChart, Sliders, Sparkles, TrendingUp, DollarSign } from 'lucide-react';

interface SecurityClass {
  name: string;
  type: 'Debt' | 'Senior Preferred' | 'Pari-Passu Preferred' | 'SAFE' | 'Options' | 'Common';
  preferenceMultiple: number; // 1x, 2x etc
  investedAmount: number;
  ownershipPct: number;
  isParticipating: boolean;
  participationCapMultiple?: number;
  seniorityRank: number; // 1 is most senior
  color: string;
}

const CAPITAL_STRUCTURE: SecurityClass[] = [
  { name: 'Senior Secured Venture Debt', type: 'Debt', preferenceMultiple: 1.0, investedAmount: 10000000, ownershipPct: 0, isParticipating: false, seniorityRank: 1, color: '#ef4444' },
  { name: 'Series B Preferred (Senior 1x)', type: 'Senior Preferred', preferenceMultiple: 1.0, investedAmount: 25000000, ownershipPct: 15.0, isParticipating: false, seniorityRank: 2, color: '#8b5cf6' },
  { name: 'Series A Preferred (Pari-Passu 1x)', type: 'Pari-Passu Preferred', preferenceMultiple: 1.0, investedAmount: 15000000, ownershipPct: 20.0, isParticipating: false, seniorityRank: 3, color: '#3b82f6' },
  { name: 'Post-Money SAFE Holders ($15M Cap)', type: 'SAFE', preferenceMultiple: 0, investedAmount: 2500000, ownershipPct: 10.0, isParticipating: true, seniorityRank: 4, color: '#10b981' },
  { name: 'Employee Stock Option Pool', type: 'Options', preferenceMultiple: 0, investedAmount: 0, ownershipPct: 15.0, isParticipating: true, seniorityRank: 5, color: '#f59e0b' },
  { name: 'Founders Common Stock', type: 'Common', preferenceMultiple: 0, investedAmount: 0, ownershipPct: 40.0, isParticipating: true, seniorityRank: 6, color: '#0f766e' },
];

export default function EquityWaterfall() {
  const [exitValue, setExitValue] = useState<number>(150000000); // Default $150M

  // Precise Liquidation Preference Waterfall
  const waterfallResult = useMemo(() => {
    let remaining = exitValue;
    const payouts: Record<string, { preference: number; commonPool: number; total: number; moic: number }> = {};

    CAPITAL_STRUCTURE.forEach((s) => {
      payouts[s.name] = { preference: 0, commonPool: 0, total: 0, moic: 0 };
    });

    // 1. Pay Seniority Liquidation Preferences First
    const sorted = [...CAPITAL_STRUCTURE].sort((a, b) => a.seniorityRank - b.seniorityRank);

    for (const sec of sorted) {
      if (remaining <= 0) break;
      if (sec.preferenceMultiple > 0 && sec.investedAmount > 0) {
        const prefOwed = sec.investedAmount * sec.preferenceMultiple;
        const paid = Math.min(remaining, prefOwed);
        payouts[sec.name].preference = paid;
        remaining -= paid;
      }
    }

    // 2. Distribute Remaining Equity Pool to Participating and Common Stock
    // Check if converting to common is higher than preferred for Non-Participating
    const equityRemaining = Math.max(0, remaining);

    sorted.forEach((sec) => {
      if (sec.ownershipPct > 0) {
        const proRataShare = equityRemaining * (sec.ownershipPct / 100);

        if (sec.preferenceMultiple > 0 && !sec.isParticipating) {
          // If common proceeds > preference, investor converts to common
          const asCommon = exitValue * (sec.ownershipPct / 100);
          if (asCommon > payouts[sec.name].preference) {
            payouts[sec.name].commonPool = asCommon - payouts[sec.name].preference;
          }
        } else {
          payouts[sec.name].commonPool = proRataShare;
        }

        payouts[sec.name].total = payouts[sec.name].preference + payouts[sec.name].commonPool;
        payouts[sec.name].moic = sec.investedAmount > 0 ? payouts[sec.name].total / sec.investedAmount : 0;
      } else {
        payouts[sec.name].total = payouts[sec.name].preference;
        payouts[sec.name].moic = sec.investedAmount > 0 ? payouts[sec.name].total / sec.investedAmount : 0;
      }
    });

    return payouts;
  }, [exitValue]);

  const chartData = useMemo(() => {
    const row: any = { name: 'Exit Distribution' };
    CAPITAL_STRUCTURE.forEach((s) => {
      row[s.name] = Math.round(waterfallResult[s.name].total / 1000000);
    });
    return [row];
  }, [waterfallResult]);

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
              4D Equity Waterfall
            </span>
            <span className="text-xs text-slate-400 font-mono">Seniority & Pari-Passu Mechanics</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800">Cap Table Liquidation Engine</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulate exits from $5M (distressed) to $2B (unicorn) with participation caps and SAFE conversions
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 uppercase font-bold block">Simulated Exit Valuation</span>
          <span className="text-3xl font-extrabold font-mono text-purple-700">
            ${(exitValue / 1000000).toFixed(0)}M
          </span>
        </div>
      </div>

      {/* Exit Slider */}
      <div className="p-5 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
        <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
          <span>$5M (Distressed Downside)</span>
          <span>$500M (Target Exit)</span>
          <span>$2,000M (Apex Unicorn)</span>
        </div>
        <input
          type="range"
          min="5000000"
          max="2000000000"
          step="5000000"
          value={exitValue}
          onChange={(e) => setExitValue(Number(e.target.value))}
          className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
        />
      </div>

      {/* Stacked Horizontal Waterfall Bar */}
      <div className="h-[90px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" hide />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: 'rgba(226, 232, 240, 0.8)',
                borderRadius: '16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
              }}
              formatter={(val: any) => [`$${val}M`, '']}
            />
            {CAPITAL_STRUCTURE.map((s, i) => (
              <Bar
                key={s.name}
                dataKey={s.name}
                stackId="stack"
                fill={s.color}
                radius={i === 0 ? [8, 0, 0, 8] : i === CAPITAL_STRUCTURE.length - 1 ? [0, 8, 8, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Payout Distribution Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-slate-600 font-bold">
              <th className="p-3">Shareholder Class</th>
              <th className="p-3">Diluted %</th>
              <th className="p-3">Preference</th>
              <th className="p-3">Pro-Rata Pool</th>
              <th className="p-3">Total Proceeds</th>
              <th className="p-3 text-right">MOIC</th>
            </tr>
          </thead>
          <tbody>
            {CAPITAL_STRUCTURE.map((sec) => {
              const res = waterfallResult[sec.name];
              return (
                <tr key={sec.name} className="border-b border-slate-100 hover:bg-purple-50/30 transition-colors">
                  <td className="p-3 font-semibold text-slate-800 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: sec.color }} />
                    <span>{sec.name}</span>
                  </td>
                  <td className="p-3 font-mono font-medium text-slate-600">{sec.ownershipPct}%</td>
                  <td className="p-3 font-mono text-slate-600">${(res.preference / 1000000).toFixed(2)}M</td>
                  <td className="p-3 font-mono text-slate-600">${(res.commonPool / 1000000).toFixed(2)}M</td>
                  <td className="p-3 font-mono font-bold text-slate-900">${(res.total / 1000000).toFixed(2)}M</td>
                  <td className="p-3 font-mono font-bold text-right text-emerald-700">
                    {res.moic > 0 ? `${res.moic.toFixed(2)}x` : '--'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
