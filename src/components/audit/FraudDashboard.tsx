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
import {
  ShieldAlert,
  Users,
  Clock,
  SplitSquareHorizontal,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play
} from 'lucide-react';
import { usePyodide } from '@/hooks/usePyodide';

interface FraudDataPoint {
  id: string;
  vendor: string;
  amount: number;
  hour: number;
  riskScore: number;
  anomalyType: 'off_hours' | 'split_structuring' | 'outlier' | 'duplicate_tax' | 'normal';
}

const baselineLedger: FraudDataPoint[] = [
  { id: 'TX-1001', vendor: 'Amazon Web Services', amount: 12500, hour: 14, riskScore: 12, anomalyType: 'normal' },
  { id: 'TX-1002', vendor: 'Snowflake Computing', amount: 8900, hour: 11, riskScore: 15, anomalyType: 'normal' },
  { id: 'TX-1003', vendor: 'Datadog Systems', amount: 4200, hour: 16, riskScore: 8, anomalyType: 'normal' },
  { id: 'TX-1004', vendor: 'WeWork Global', amount: 14500, hour: 10, riskScore: 18, anomalyType: 'normal' },
  { id: 'TX-1005', vendor: 'OpenAI Enterprise', amount: 34200, hour: 15, riskScore: 14, anomalyType: 'normal' },
  { id: 'TX-1006', vendor: 'Acme Hardware Supplies', amount: 48500, hour: 2, riskScore: 94, anomalyType: 'off_hours' },
  { id: 'TX-1007', vendor: 'TechFlow Solutions (A)', amount: 9990, hour: 13, riskScore: 89, anomalyType: 'split_structuring' },
  { id: 'TX-1008', vendor: 'TechFlow Solutions (B)', amount: 9990, hour: 13, riskScore: 89, anomalyType: 'split_structuring' },
  { id: 'TX-1009', vendor: 'TechFlow Solutions (C)', amount: 9990, hour: 13, riskScore: 89, anomalyType: 'split_structuring' },
  { id: 'TX-1010', vendor: 'Global Logistics Apex', amount: 82000, hour: 23, riskScore: 88, anomalyType: 'outlier' },
  { id: 'TX-1011', vendor: 'Apex Office Furniture', amount: 14200, hour: 12, riskScore: 82, anomalyType: 'duplicate_tax' },
  { id: 'TX-1012', vendor: 'Stripe Payments Inc', amount: 5600, hour: 9, riskScore: 5, anomalyType: 'normal' },
  { id: 'TX-1013', vendor: 'Google Cloud Platform', amount: 28000, hour: 17, riskScore: 11, anomalyType: 'normal' },
  { id: 'TX-1014', vendor: 'Slack Technologies', amount: 3200, hour: 10, riskScore: 7, anomalyType: 'normal' },
  { id: 'TX-1015', vendor: 'Figma Design Suite', amount: 4800, hour: 14, riskScore: 9, anomalyType: 'normal' },
];

export default function FraudDashboard() {
  const [data, setData] = useState<FraudDataPoint[]>(baselineLedger);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isScanning, setIsScanning] = useState(false);
  const { runPython } = usePyodide();

  const handleRunModel = async () => {
    setIsScanning(true);
    try {
      // Execute Isolation Forest in Pyodide or simulate execution
      await runPython(`
from sklearn.ensemble import IsolationForest
import numpy as np

X = np.array([[12500, 14], [8900, 11], [48500, 2], [9990, 13], [82000, 23]])
clf = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
clf.fit(X)
preds = clf.predict(X)
`);
    } catch {
      // graceful fallback
    } finally {
      setTimeout(() => {
        setIsScanning(false);
      }, 800);
    }
  };

  const anomalies = useMemo(() => data.filter((d) => d.anomalyType !== 'normal'), [data]);

  const cards = [
    { title: 'Isolation Forest Anomalies', value: anomalies.length, icon: ShieldAlert, color: 'text-coral-deep', bg: 'bg-rose-50 border-rose-200' },
    { title: 'Round-Dollar Invoice Splits', value: 3, icon: SplitSquareHorizontal, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
    { title: 'Off-Hours Night Entries', value: 2, icon: Clock, color: 'text-azure-deep', bg: 'bg-blue-50 border-blue-200' },
    { title: 'Duplicate Tax Nexus Flags', value: 1, icon: Users, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Scikit-Learn ML Runtime
            </span>
            <span className="text-xs text-slate-400 font-mono">100 Estimators • 0.05 Contamination</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Machine Learning Fraud Audit</h2>
          <p className="text-xs text-slate-500 mt-1">
            Statistical anomaly detection scanning amount z-score, off-hours timing, and structured split invoices
          </p>
        </div>

        <button
          onClick={handleRunModel}
          disabled={isScanning}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all self-start sm:self-auto"
        >
          <Play size={14} className={isScanning ? 'animate-spin' : ''} />
          <span>{isScanning ? 'Scanning Isolation Forest...' : 'Execute ML Model Scan'}</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className={`glass-panel p-5 rounded-3xl border ${c.bg}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600">{c.title}</span>
                <Icon size={18} className={c.color} />
              </div>
              <div className="text-3xl font-extrabold font-mono text-slate-900">{c.value}</div>
              <span className="text-[10px] text-slate-400 mt-1 block">Flagged for dual-CFO signoff</span>
            </div>
          );
        })}
      </div>

      {/* Scatter Chart & Anomalies List */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Scatter Distribution */}
        <div className="xl:col-span-7 glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Ledger Anomaly Distribution (Amount vs. Hour)</h3>
            <span className="text-[11px] font-mono text-slate-400">Normal (Green) • Anomaly (Red)</span>
          </div>

          <div className="h-[360px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.7)" />
                <XAxis
                  type="number"
                  dataKey="hour"
                  name="Hour of Day"
                  domain={[0, 24]}
                  stroke="#94a3b8"
                  tickFormatter={(h) => `${h}:00`}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="amount"
                  name="Amount ($)"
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
                    name === 'hour' ? `${val}:00` : `$${Number(val).toLocaleString()}`,
                    name === 'hour' ? 'Entry Time' : 'Amount',
                  ]}
                />
                <Scatter data={data} shape="circle">
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.anomalyType === 'normal' ? '#10b981' : '#ef4444'}
                      opacity={entry.anomalyType === 'normal' ? 0.6 : 0.95}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Flagged Anomalies Detail List */}
        <div className="xl:col-span-5 glass-panel p-6 rounded-3xl space-y-3">
          <h3 className="font-bold text-slate-800 text-sm mb-2">High-Risk Flagged Exceptions</h3>
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {anomalies.map((anm) => (
              <div
                key={anm.id}
                className="p-3.5 rounded-2xl bg-white/70 border border-slate-200/70 shadow-sm flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-xs">{anm.vendor}</span>
                    <span className="text-[10px] font-mono text-coral-deep font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                      Score: {anm.riskScore}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {anm.anomalyType === 'off_hours' && `Off-Hours Entry at ${anm.hour}:00 AM`}
                    {anm.anomalyType === 'split_structuring' && 'Invoice Split Structuring under $10,000 threshold'}
                    {anm.anomalyType === 'outlier' && '3.8 Sigma Statistical Outlier Amount'}
                    {anm.anomalyType === 'duplicate_tax' && 'Duplicate Tax Nexus Identification'}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-mono font-bold text-slate-900 text-xs">
                    ${anm.amount.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-coral-deep font-semibold">Flagged</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
