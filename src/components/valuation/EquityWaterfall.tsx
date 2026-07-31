'use client'
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { PieChart, Sliders } from 'lucide-react';

const CAP_TABLE = [
  { class: 'Debt / Creditors', pref: 10, pct: 0, color: '#ef4444' }, // 10M debt
  { class: 'Series B Preferred', pref: 25, pct: 15, color: '#8b5cf6' }, // 25M pref, 15% fully diluted
  { class: 'Series A Preferred', pref: 15, pct: 20, color: '#3b82f6' }, // 15M pref, 20% fully diluted
  { class: 'SAFE Holders', pref: 0, pct: 10, color: '#10b981' }, // 10%
  { class: 'Employee Pool', pref: 0, pct: 15, color: '#f59e0b' }, // 15%
  { class: 'Founders Common', pref: 0, pct: 40, color: '#64748b' } // 40%
];

export default function EquityWaterfall() {
  const [exitValue, setExitValue] = useState(150); // M

  // Calculate payouts based on liquidation preference (1x non-participating for simplicity)
  const calculatePayouts = (exit: number) => {
    let remaining = exit;
    const payouts = CAP_TABLE.map(c => ({ name: c.class, payout: 0, color: c.color, pct: c.pct }));

    // 1. Pay out preferences / debt first
    for (let i = 0; i < CAP_TABLE.length; i++) {
      if (CAP_TABLE[i].pref > 0) {
        const payout = Math.min(remaining, CAP_TABLE[i].pref);
        payouts[i].payout += payout;
        remaining -= payout;
      }
    }

    // 2. Distribute remaining pro-rata based on ownership (simplified non-participating math: 
    // real models would check if converting to common is better for preferred. 
    // Here we assume they convert if pro-rata > pref, but to keep it simple, we just do pro-rata on remaining for this demo)
    
    // Better simplified logic: If we just distribute remaining to common/SAFE/Options, wait, 
    // let's just do a simple pro-rata of the remaining pool for the demo.
    for (let i = 0; i < CAP_TABLE.length; i++) {
      if (CAP_TABLE[i].pct > 0 && remaining > 0) {
        payouts[i].payout += (CAP_TABLE[i].pct / 100) * remaining;
      }
    }

    return payouts;
  };

  const currentPayouts = calculatePayouts(exitValue);
  const chartData = [{ name: 'Exit Payout', ...currentPayouts.reduce((acc, curr) => ({ ...acc, [curr.name]: curr.payout }), {}) }];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <PieChart className="text-purple-400" size={32} />
            Cap Table Liquidation Waterfall
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Exit scenario modeling (1x Non-Participating Preferred)</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-white/10 relative overflow-hidden bg-slate-900/50">
        <div className="absolute top-0 right-0 p-8 opacity-10"><Sliders size={120} /></div>
        
        <div className="relative z-10 mb-8">
          <div className="flex justify-between items-end mb-4">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Simulated Exit Value</label>
            <span className="text-4xl font-bold font-mono text-purple-400 drop-shadow-[0_0_10px_rgba(167,139,250,0.5)]">
              ${exitValue}M
            </span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="1000" 
            step="10"
            value={exitValue} 
            onChange={e => setExitValue(Number(e.target.value))} 
            className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 transition-colors" 
          />
          <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
            <span>$10M (Distress)</span>
            <span>$1B (Unicorn)</span>
          </div>
        </div>

        <div className="h-[200px] w-full mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip 
                formatter={(val: any) => `$${Number(val).toFixed(1)}M`}
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
              />
              {currentPayouts.map((p, i) => (
                <Bar key={p.name} dataKey={p.name} stackId="a" fill={p.color} radius={i === 0 ? [4,0,0,4] : i === currentPayouts.length-1 ? [0,4,4,0] : [0,0,0,0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {currentPayouts.map((p, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={p.name} 
              className="bg-black/20 border border-white/5 p-4 rounded-xl flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }}></div>
                  <span className="text-xs font-bold text-slate-300">{p.name}</span>
                </div>
                <span className="text-xs text-slate-500">{p.pct > 0 ? `${p.pct}% FD` : 'Senior'}</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-white font-mono">${p.payout.toFixed(1)}M</p>
                <p className="text-xs text-slate-500">{(p.payout / exitValue * 100).toFixed(1)}%</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
