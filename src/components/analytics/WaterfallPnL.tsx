'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ChevronRight, X, Database, FileSpreadsheet } from 'lucide-react';

interface WaterfallItem {
  name: string;
  val: number;
  type: 'total' | 'variance';
  records: { id: string; desc: string; amount: number; dept: string }[];
}

const waterfallData: WaterfallItem[] = [
  {
    name: 'Gross Sales', val: 30200, type: 'total',
    records: [
      { id: 'REC-101', desc: 'Direct Enterprise SaaS Contracts', amount: 26800, dept: 'Sales' },
      { id: 'REC-102', desc: 'Add-on Compute Modules', amount: 3400, dept: 'Product' },
    ]
  },
  {
    name: 'Discounts', val: -1400, type: 'variance',
    records: [
      { id: 'REC-103', desc: 'Multi-Year Enterprise Term Discounts', amount: -1400, dept: 'Finance' }
    ]
  },
  {
    name: 'Net Sales', val: 28800, type: 'total',
    records: [
      { id: 'REC-104', desc: 'GAAP Recognized Net Revenue', amount: 28800, dept: 'Finance' }
    ]
  },
  {
    name: 'COGS', val: -6200, type: 'variance',
    records: [
      { id: 'REC-105', desc: 'AWS/GCP Cloud Infrastructure Hosting', amount: -4800, dept: 'DevOps' },
      { id: 'REC-106', desc: 'GPU Cluster & Model Inference APIs', amount: -1400, dept: 'AI Ops' },
    ]
  },
  {
    name: 'Gross Profit', val: 22600, type: 'total',
    records: [
      { id: 'REC-107', desc: 'Gross Profit Contribution (78.4% Margin)', amount: 22600, dept: 'Executive' }
    ]
  },
  {
    name: 'R&D', val: -6700, type: 'variance',
    records: [
      { id: 'REC-108', desc: 'Core Engineering & Quant Scientist Payroll', amount: -5800, dept: 'Engineering' },
      { id: 'REC-109', desc: 'Tooling, Licenses & Data Providers', amount: -900, dept: 'R&D' }
    ]
  },
  {
    name: 'S&M', val: -8750, type: 'variance',
    records: [
      { id: 'REC-110', desc: 'Account Executives & SDR Compensation', amount: -5900, dept: 'Sales' },
      { id: 'REC-111', desc: 'Digital Acquisition & Institutional Events', amount: -2850, dept: 'Marketing' }
    ]
  },
  {
    name: 'G&A', val: -2580, type: 'variance',
    records: [
      { id: 'REC-112', desc: 'Legal, SEC Compliance & CA Audit Fees', amount: -1800, dept: 'G&A' },
      { id: 'REC-113', desc: 'Facilities & Administrative Insurance', amount: -780, dept: 'Operations' }
    ]
  },
  {
    name: 'EBITDA', val: 4570, type: 'total',
    records: [
      { id: 'REC-114', desc: 'Earnings Before Interest, Tax & D&A', amount: 4570, dept: 'Finance' }
    ]
  },
  {
    name: 'D&A', val: -420, type: 'variance',
    records: [
      { id: 'REC-115', desc: 'Server Hardware & Capitalized IP Amortization', amount: -420, dept: 'Accounting' }
    ]
  },
  {
    name: 'EBIT', val: 4150, type: 'total',
    records: [
      { id: 'REC-116', desc: 'Operating Profit (EBIT)', amount: 4150, dept: 'Executive' }
    ]
  },
  {
    name: 'Interest Inflow', val: 210, type: 'variance',
    records: [
      { id: 'REC-117', desc: 'Treasury T-Bill & Money Market Yield Inflow', amount: 210, dept: 'Treasury' }
    ]
  },
  {
    name: 'EBT', val: 4360, type: 'total',
    records: [
      { id: 'REC-118', desc: 'Earnings Before Tax Provisions', amount: 4360, dept: 'Finance' }
    ]
  },
  {
    name: 'Tax Provision', val: -750, type: 'variance',
    records: [
      { id: 'REC-119', desc: 'Net Tax Provision offset by Section 41 QRE', amount: -750, dept: 'Tax' }
    ]
  },
  {
    name: 'Net Income (PAT)', val: 3610, type: 'total',
    records: [
      { id: 'REC-120', desc: 'Audited Profit After Tax', amount: 3610, dept: 'Executive' }
    ]
  }
];

let runningTotal = 0;
const chartData = waterfallData.map((item) => {
  let bottom = 0;
  let top = 0;

  if (item.type === 'total') {
    bottom = 0;
    top = item.val;
    runningTotal = item.val;
  } else {
    bottom = runningTotal;
    top = runningTotal + item.val;
    runningTotal = top;
  }

  return {
    name: item.name,
    range: [bottom, top],
    val: item.val,
    type: item.type,
    records: item.records,
  };
});

export default function WaterfallPnL() {
  const [drillDownItem, setDrillDownItem] = useState<WaterfallItem | null>(null);

  const getColor = (item: any) => {
    if (item.type === 'total') {
      return item.name === 'Net Income (PAT)' ? '#10b981' : '#3b82f6';
    }
    return item.val < 0 ? '#ff6b6b' : '#10b981';
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-azure-deep border border-blue-200">
              Cascading Financial Bridge
            </span>
            <span className="text-xs text-slate-400 font-mono">Real-Time Source Drill-Down</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800">Dynamic P&L Waterfall Bridge</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any line item bar to inspect underlying raw ledger records and departmental cost centers ($ in Thousands)
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 uppercase font-semibold block">Net Income (PAT)</span>
          <span className="text-2xl font-extrabold font-mono text-emerald-deep">$3,610K</span>
        </div>
      </div>

      {/* Waterfall Bar Chart */}
      <div className="h-[420px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 65, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.7)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#94a3b8"
              angle={-45}
              textAnchor="end"
              height={70}
              interval={0}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <YAxis
              stroke="#94a3b8"
              tickFormatter={(v) => `$${v / 1000}M`}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="glass-panel p-4 rounded-2xl shadow-xl border border-slate-200 text-xs space-y-1">
                      <p className="font-bold text-slate-800 text-sm">{data.name}</p>
                      <div className="flex justify-between gap-6 pt-1">
                        <span className="text-slate-500">Amount:</span>
                        <span className={`font-mono font-bold ${data.val < 0 ? 'text-coral-deep' : 'text-emerald-deep'}`}>
                          {data.val > 0 && data.type !== 'total' ? '+' : ''}${Math.abs(data.val).toLocaleString()}K
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 italic pt-1">Click to drill-down into source records</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="range"
              radius={[4, 4, 4, 4]}
              onClick={(entry) => setDrillDownItem(entry as any)}
              cursor="pointer"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Drill-Down Modal / Drawer */}
      <AnimatePresence>
        {drillDownItem && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-emerald-600" />
                <h4 className="font-bold text-slate-800 text-sm">
                  Drill-Down Source Records: {drillDownItem.name}
                </h4>
              </div>
              <button
                onClick={() => setDrillDownItem(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2">
              {drillDownItem.records.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-800">{rec.desc}</span>
                    <span className="text-[10px] text-slate-400 ml-2 font-mono">[{rec.id} • {rec.dept}]</span>
                  </div>
                  <span className={`font-mono font-bold ${rec.amount < 0 ? 'text-coral-deep' : 'text-emerald-deep'}`}>
                    ${Math.abs(rec.amount).toLocaleString()}K
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
