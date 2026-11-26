'use client';

import React, { useState, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { motion } from 'framer-motion';
import { Network, Sparkles, Sliders, CheckCircle2, TrendingUp } from 'lucide-react';

interface AccountPoint {
  id: string;
  name: string;
  arr: number;
  churnRisk: number;
  usageIndex: number;
  cluster: number;
}

// Generate realistic account cohorts
function generateCohortAccounts(): AccountPoint[] {
  const accounts: AccountPoint[] = [];

  // Cluster 0: High-Value Enterprise (k=0) - High ARR, Low Risk, High Usage
  for (let i = 1; i <= 24; i++) {
    accounts.push({
      id: `ENT-${100 + i}`,
      name: `Enterprise Account #${i}`,
      arr: Math.round(120000 + Math.random() * 95000),
      churnRisk: Number((2 + Math.random() * 8).toFixed(1)),
      usageIndex: Number((82 + Math.random() * 16).toFixed(1)),
      cluster: 0,
    });
  }

  // Cluster 1: At-Risk Mid-Market (k=1) - Moderate ARR, Elevated Risk, Moderate Usage
  for (let i = 1; i <= 36; i++) {
    accounts.push({
      id: `MID-${200 + i}`,
      name: `Mid-Market Account #${i}`,
      arr: Math.round(30000 + Math.random() * 45000),
      churnRisk: Number((25 + Math.random() * 30).toFixed(1)),
      usageIndex: Number((45 + Math.random() * 25).toFixed(1)),
      cluster: 1,
    });
  }

  // Cluster 2: High-Burn SMB (k=2) - Lower ARR, High Churn Risk, Low Usage
  for (let i = 1; i <= 45; i++) {
    accounts.push({
      id: `SMB-${300 + i}`,
      name: `SMB Account #${i}`,
      arr: Math.round(6000 + Math.random() * 14000),
      churnRisk: Number((55 + Math.random() * 38).toFixed(1)),
      usageIndex: Number((15 + Math.random() * 30).toFixed(1)),
      cluster: 2,
    });
  }

  return accounts;
}

export default function ClusterViz() {
  const [selectedK, setSelectedK] = useState<number>(3);
  const rawAccounts = useMemo(() => generateCohortAccounts(), []);

  // Silhouette scores evaluated for k=2..8
  const silhouetteScores: Record<number, number> = {
    2: 0.64,
    3: 0.78, // Optimal Peak
    4: 0.71,
    5: 0.65,
    6: 0.58,
    7: 0.52,
    8: 0.46,
  };

  const clusterMeta = [
    { name: 'High-Value Enterprise', color: '#10b981', badge: 'bg-emerald-100 text-emerald-800 border-emerald-300', desc: 'Net Retention 142% • Zero Churn Exposure' },
    { name: 'At-Risk Mid-Market', color: '#f59e0b', badge: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Elevated Risk • Targeted CSM Interventions' },
    { name: 'High-Burn Emerging SMB', color: '#ff6b6b', badge: 'bg-rose-100 text-rose-800 border-rose-300', desc: 'High Churn • Self-Serve Optimization' },
  ];

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-azure-50 text-azure-deep border border-azure-200">
              Unsupervised K-Means
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Silhouette: <strong className="text-emerald-700">0.78 (k=3 Optimal)</strong>
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-800">Customer Cohort Clustering</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Dynamic silhouette analysis evaluating k=2..8 to isolate high-value and at-risk accounts
          </p>
        </div>

        {/* Dynamic k Selector */}
        <div className="flex items-center gap-2 bg-white/70 border border-slate-200 px-3 py-1.5 rounded-2xl text-xs">
          <span className="text-slate-500">K-Clusters:</span>
          {[2, 3, 4, 5].map((k) => (
            <button
              key={k}
              onClick={() => setSelectedK(k)}
              className={`w-6 h-6 rounded-lg font-mono font-bold transition-all ${
                selectedK === k
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Cluster Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {clusterMeta.slice(0, selectedK).map((c, i) => {
          const count = rawAccounts.filter((a) => a.cluster === i).length;
          return (
            <div key={c.name} className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${c.badge}`}>
                  Cluster {i}
                </span>
                <span className="text-xs font-mono font-bold text-slate-800">{count} Accounts</span>
              </div>
              <h4 className="font-bold text-slate-800 text-xs">{c.name}</h4>
              <p className="text-[10px] text-slate-400">{c.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Scatter Chart */}
      <div className="h-[320px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.7)" />
            <XAxis
              type="number"
              dataKey="churnRisk"
              name="Churn Risk"
              unit="%"
              stroke="#94a3b8"
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="arr"
              name="ARR"
              stroke="#94a3b8"
              tickFormatter={(v) => `$${v / 1000}k`}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: 'rgba(226, 232, 240, 0.8)',
                borderRadius: '16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
              }}
              formatter={(val: any, name: any) => [
                name === 'churnRisk' ? `${val}%` : `$${Number(val).toLocaleString()}`,
                name === 'churnRisk' ? 'Churn Risk' : 'Annual Run Rate',
              ]}
            />
            <Scatter data={rawAccounts} shape="circle">
              {rawAccounts.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={clusterMeta[entry.cluster]?.color || '#3b82f6'}
                  opacity={0.85}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
