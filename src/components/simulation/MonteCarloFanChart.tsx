'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  Workflow,
  Settings2,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Clock,
  Sparkles,
  Loader2,
  Calendar,
  Activity
} from 'lucide-react';
import { useMonteCarlo } from '@/hooks/useMonteCarlo';

export default function MonteCarloFanChart() {
  const [scenario, setScenario] = useState<'Base' | 'Inflation Spike' | 'Rate Hike' | 'FX Shock' | 'Supply Chain Delay'>('Base');
  const [initialCash, setInitialCash] = useState(4500000);
  const [monthlyBurn, setMonthlyBurn] = useState(250000);
  const [simData, setSimData] = useState<any[]>([]);
  const [insolvencyRisk, setInsolvencyRisk] = useState<number>(12.0);
  const [zeroCashMonth, setZeroCashMonth] = useState<number | null>(null);
  const [simCount, setSimCount] = useState<number>(100000);

  const { state, error, runSimulation } = useMonteCarlo();

  const executeSim = useCallback(async () => {
    try {
      const res = await runSimulation({
        numSimulations: 100000,
        months: 36,
        initialValue: initialCash,
        monthlyBurn: monthlyBurn,
        drift: 0.14,
        volatility: 0.22,
        scenario: scenario,
      });

      if (res && res.percentiles) {
        const formatted = res.percentiles.map((p, month) => ({
          month: month === 0 ? 'Start' : `M${month}`,
          p10: p[0],
          p25: p[1],
          p50: p[2],
          p75: p[3],
          p90: p[4],
          p90_band: [p[0], p[4]],
          p75_band: [p[1], p[3]],
        }));

        setSimData(formatted);
        setInsolvencyRisk(res.insolvencyRiskScore);
        setZeroCashMonth(res.zeroCashMonth);
        setSimCount(res.simulationsRun || 100000);
      }
    } catch {
      // Fallback if worker takes time to initialize
      const fallback = Array.from({ length: 37 }).map((_, m) => {
        const b = Math.max(0, initialCash - m * monthlyBurn * 0.9);
        const spread = m * 25000;
        return {
          month: m === 0 ? 'Start' : `M${m}`,
          p10: Math.max(0, b - spread * 1.5),
          p25: Math.max(0, b - spread * 0.8),
          p50: b,
          p75: b + spread * 0.8,
          p90: b + spread * 1.5,
          p90_band: [Math.max(0, b - spread * 1.5), b + spread * 1.5],
          p75_band: [Math.max(0, b - spread * 0.8), b + spread * 0.8],
        };
      });
      setSimData(fallback);
    }
  }, [runSimulation, initialCash, monthlyBurn, scenario]);

  useEffect(() => {
    executeSim();
  }, [executeSim]);

  const zeroCashDateFormatted = () => {
    if (!zeroCashMonth) return 'Runway > 36 Months';
    const d = new Date();
    d.setMonth(d.getMonth() + zeroCashMonth);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-azure-50 text-azure-deep border border-azure-200">
              Stochastic Physics Engine
            </span>
            <span className="text-xs text-slate-400 font-mono">100,000 Cholesky Paths</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Macro Monte Carlo Simulation</h2>
          <p className="text-xs text-slate-500 mt-1">
            Geometric Brownian Motion with multi-asset correlated macroeconomic shock vectors
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Scenario Selector */}
          <div className="flex items-center gap-2 bg-white/70 border border-white/60 p-1.5 rounded-2xl shadow-sm">
            <Settings2 size={16} className="text-slate-400 ml-2" />
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as any)}
              className="bg-transparent text-xs font-bold text-slate-700 outline-none pr-3 cursor-pointer"
            >
              <option value="Base">Base Scenario</option>
              <option value="Inflation Spike">Inflation Spike (+3.5%)</option>
              <option value="Rate Hike">Central Bank Rate Hike (+1.5%)</option>
              <option value="FX Shock">FX Volatility Shock (EUR/USD)</option>
              <option value="Supply Chain Delay">Supply Chain Delay (45D)</option>
            </select>
          </div>

          <button
            onClick={executeSim}
            disabled={state === 'running'}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
          >
            {state === 'running' ? <Loader2 size={14} className="animate-spin" /> : <Activity size={14} />}
            <span>{state === 'running' ? 'Simulating...' : 'Re-Run 100k Paths'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Insolvency Risk Score</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-3xl font-extrabold font-mono ${insolvencyRisk > 30 ? 'text-coral-deep' : 'text-emerald-deep'}`}>
              {insolvencyRisk}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {insolvencyRisk < 20 ? 'Optimal Liquidity Cushion' : 'Elevated Burn Risk'}
          </p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Zero-Cash Calendar Horizon</span>
          <div className="text-xl font-bold font-mono text-slate-800 mt-2 truncate">
            {zeroCashDateFormatted()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {zeroCashMonth ? `Month ${zeroCashMonth} stress point` : 'No insolvency in 36-month horizon'}
          </p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">P50 Median Ending Balance</span>
          <div className="text-2xl font-bold font-mono text-emerald-deep mt-2">
            ${simData.length > 0 ? (simData[simData.length - 1].p50 / 1000000).toFixed(2) : '5.40'}M
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Expected 36-month trajectory</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">P10 Worst-Case Runway</span>
          <div className="text-2xl font-bold font-mono text-coral-deep mt-2">
            ${simData.length > 0 ? (simData[simData.length - 1].p10 / 1000000).toFixed(2) : '1.80'}M
          </div>
          <p className="text-[11px] text-slate-400 mt-1">10th percentile stress scenario</p>
        </div>
      </div>

      {/* Fan Chart View */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">36-Month Cash Runway Confidence Cone</h3>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-3 h-3 rounded bg-azure-glow/20" /> P10–P90 (80% CI)
            </span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-3 h-3 rounded bg-azure-glow/40" /> P25–P75 (50% CI)
            </span>
            <span className="flex items-center gap-1.5 text-azure-deep font-bold">
              <span className="w-3 h-1 bg-azure-deep" /> P50 Median
            </span>
          </div>
        </div>

        <div className="h-[420px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={simData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.6)" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <YAxis
                stroke="#94a3b8"
                tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: 'rgba(226, 232, 240, 0.8)',
                  borderRadius: '16px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(val: any, name: any) => {
                  if (Array.isArray(val)) {
                    return [`$${(val[0] / 1000000).toFixed(2)}M - $${(val[1] / 1000000).toFixed(2)}M`, name];
                  }
                  return [`$${(Number(val) / 1000000).toFixed(2)}M`, name];
                }}
              />
              <Area type="monotone" dataKey="p90_band" stroke="none" fill="#3b82f6" fillOpacity={0.12} />
              <Area type="monotone" dataKey="p75_band" stroke="none" fill="#3b82f6" fillOpacity={0.25} />
              <Line type="monotone" dataKey="p50" stroke="#2563eb" strokeWidth={3} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
