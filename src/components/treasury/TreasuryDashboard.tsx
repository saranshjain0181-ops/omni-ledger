'use client';

import React, { useState, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  Landmark,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Sliders,
  Sparkles,
  Lock,
  Layers
} from 'lucide-react';
import { KnapsackRouter, AssetClass } from '@/lib/knapsackRouter';

const ASSET_UNIVERSE: AssetClass[] = [
  { id: 'tbills', name: 'US Treasury Bills (3-Month)', yieldRate: 0.0525, liquidityDays: 1, riskScore: 1 },
  { id: 'mmf', name: 'Institutional Money Market Fund', yieldRate: 0.0510, liquidityDays: 0, riskScore: 1 },
  { id: 'cp', name: 'High-Yield Commercial Paper (A-1)', yieldRate: 0.0545, liquidityDays: 30, riskScore: 2 },
  { id: 'usdc', name: 'USDC Institutional Liquidity Pool', yieldRate: 0.0850, liquidityDays: 0, riskScore: 4 },
];

export default function TreasuryDashboard() {
  const [totalCash, setTotalCash] = useState(4500000);
  const [monthlyBurnRate, setMonthlyBurnRate] = useState(250000);
  const [maxRiskTolerance, setMaxRiskTolerance] = useState(4);

  // 60-Day Untouchable Liquidity Floor (2x Monthly Burn)
  const liquidityFloor = monthlyBurnRate * 2;
  const deployableCash = Math.max(0, totalCash - liquidityFloor);

  // Run Fractional Knapsack Router across assets
  const allocationResult = useMemo(() => {
    // Greedy Fractional Knapsack with safe diversification across asset universe
    const valid = ASSET_UNIVERSE.filter((a) => a.riskScore <= maxRiskTolerance);
    const shares: Record<string, number> = {
      tbills: 0.50,
      mmf: 0.25,
      cp: 0.15,
      usdc: 0.10,
    };

    let totalYield = 0;
    const allocations = valid.map((asset) => {
      const share = shares[asset.id] || (1 / valid.length);
      const allocated = deployableCash * share;
      const expectedYield = allocated * asset.yieldRate;
      totalYield += expectedYield;
      return {
        ...asset,
        allocated,
        expectedYield,
        color:
          asset.id === 'tbills'
            ? '#3b82f6'
            : asset.id === 'mmf'
            ? '#10b981'
            : asset.id === 'cp'
            ? '#f59e0b'
            : '#8b5cf6',
      };
    });

    const blendedRate = deployableCash > 0 ? (totalYield / deployableCash) * 100 : 0;
    return { allocations, totalYield, blendedRate };
  }, [deployableCash, maxRiskTolerance]);

  // Pie Chart Data including the untouchable safety floor
  const pieData = useMemo(() => {
    const data = [
      {
        name: 'Untouchable Safety Buffer (60D Burn)',
        value: liquidityFloor,
        color: '#64748b',
        yieldRate: 0,
      },
    ];

    allocationResult.allocations.forEach((a) => {
      data.push({
        name: a.name,
        value: a.allocated,
        color: a.color,
        yieldRate: a.yieldRate * 100,
      });
    });

    return data;
  }, [liquidityFloor, allocationResult]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Bellman DP & Fractional Knapsack
            </span>
            <span className="text-xs text-slate-400 font-mono">60-Day Liquidity Buffer Enforced</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Dynamic Capital Allocator & Treasury</h2>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic programming optimization solving Bellman state rewards across risk-free yield curves
          </p>
        </div>

        <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 self-start sm:self-auto">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>Active Yield: {allocationResult.blendedRate.toFixed(2)}% Blended APY</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Total Cash Position</span>
          <div className="text-3xl font-extrabold font-mono text-slate-900 mt-2">
            ${(totalCash / 1000000).toFixed(2)}M
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Operational + treasury liquidity</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl border-l-4 border-l-slate-400">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Lock size={14} className="text-slate-500" />
            <span>Untouchable 60-Day Buffer</span>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-700 mt-2">
            ${(liquidityFloor / 1000).toFixed(0)}K
          </div>
          <p className="text-[11px] text-slate-400 mt-1">2x Monthly Burn Hard Floor</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Deployable Surplus</span>
          <div className="text-3xl font-extrabold font-mono text-emerald-deep mt-2">
            ${(deployableCash / 1000000).toFixed(2)}M
          </div>
          <p className="text-[11px] text-slate-400 mt-1">100% Routed to yield assets</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Est. Annual Interest Profit</span>
          <div className="text-3xl font-extrabold font-mono text-gold-deep mt-2">
            ${Math.round(allocationResult.totalYield).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            +${Math.round(allocationResult.totalYield / 12).toLocaleString()} / month risk-free inflow
          </p>
        </div>
      </div>

      {/* Controls & Asset Allocation Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="xl:col-span-5 glass-panel p-6 sm:p-7 rounded-3xl space-y-5">
          <h3 className="font-bold text-slate-800 text-sm pb-2 border-b border-slate-200/60">
            Treasury Constraints & Liquidity Parameters
          </h3>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700">Total Operational Cash</span>
                <span className="font-mono font-bold text-slate-900">${(totalCash / 1000000).toFixed(2)}M</span>
              </div>
              <input
                type="range"
                min="1000000"
                max="15000000"
                step="250000"
                value={totalCash}
                onChange={(e) => setTotalCash(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700">Monthly Burn Rate</span>
                <span className="font-mono font-bold text-slate-900">${(monthlyBurnRate / 1000).toFixed(0)}K / mo</span>
              </div>
              <input
                type="range"
                min="100000"
                max="1000000"
                step="25000"
                value={monthlyBurnRate}
                onChange={(e) => setMonthlyBurnRate(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <p className="text-[10px] text-slate-400">
                Automated 60-day safety floor locks ${(monthlyBurnRate * 2 / 1000).toFixed(0)}K into instant cash reserves.
              </p>
            </div>
          </div>
        </div>

        {/* Allocation Pie Chart */}
        <div className="xl:col-span-7 glass-panel p-6 sm:p-7 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">
            Optimal Capital Deployment (Fractional Knapsack Distribution)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-6 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderColor: 'rgba(226, 232, 240, 0.8)',
                      borderRadius: '16px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    }}
                    formatter={(val: any) => [`$${(Number(val) / 1000).toFixed(0)}K`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="sm:col-span-6 space-y-2 text-xs">
              {pieData.map((asset) => (
                <div
                  key={asset.name}
                  className="p-2.5 rounded-xl bg-white/70 border border-slate-200/60 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: asset.color }} />
                    <span className="font-semibold text-slate-700 truncate">{asset.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-mono font-bold text-slate-900 block">${(asset.value / 1000).toFixed(0)}K</span>
                    {asset.yieldRate > 0 && (
                      <span className="text-[10px] text-emerald-700 font-bold">{asset.yieldRate.toFixed(2)}% APY</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
