'use client'
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';

const waterfallData = [
  { name: 'Gross Sales', val: 1250, type: 'total' },
  { name: 'Discounts', val: -150, type: 'variance' },
  { name: 'Net Sales', val: 1100, type: 'total' },
  { name: 'COGS', val: -350, type: 'variance' },
  { name: 'Gross Profit', val: 750, type: 'total' },
  { name: 'R&D', val: -120, type: 'variance' },
  { name: 'S&M', val: -200, type: 'variance' },
  { name: 'G&A', val: -80, type: 'variance' },
  { name: 'EBITDA', val: 350, type: 'total' },
  { name: 'D&A', val: -50, type: 'variance' },
  { name: 'EBIT', val: 300, type: 'total' },
  { name: 'Interest', val: -20, type: 'variance' },
  { name: 'EBT', val: 280, type: 'total' },
  { name: 'Tax', val: -60, type: 'variance' },
  { name: 'Net Income', val: 220, type: 'total' }
];

let runningTotal = 0;
const chartData = waterfallData.map(item => {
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
    type: item.type
  };
});

export default function WaterfallPnL() {
  const getColor = (item: any) => {
    if (item.type === 'total') return item.name === 'Net Income' ? '#10B981' : '#3B82F6';
    return item.val < 0 ? '#FF6B6B' : '#10B981';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Layers className="text-azure-400" size={32} />
            P&L Waterfall Bridge
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Gross Sales to Net Income flow (in thousands)</p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl border border-white/10 h-[600px] bg-slate-900/50"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, bottom: 60, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" angle={-45} textAnchor="end" height={80} interval={0} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.7)' }} />
            <YAxis stroke="rgba(255,255,255,0.3)" tickFormatter={v => `$${v}k`} tick={{ fill: 'rgba(255,255,255,0.7)' }} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="glass-panel p-4 rounded-xl border border-white/20 bg-slate-900/95 shadow-2xl backdrop-blur-xl">
                      <p className="font-bold text-white mb-2 text-lg">{data.name}</p>
                      <div className="flex justify-between items-center gap-6">
                        <span className="text-slate-400 text-sm">{data.type === 'total' ? 'Total' : 'Variance'}</span>
                        <p className={`font-mono text-xl font-bold ${data.val < 0 ? 'text-coral-400' : 'text-emerald-400'}`}>
                          {data.val > 0 && data.type !== 'total' ? '+' : ''}{data.val < 0 ? '-' : ''}${Math.abs(data.val)}k
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="range" radius={[4, 4, 4, 4]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
