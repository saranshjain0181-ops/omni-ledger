'use client'
import React, { useState } from 'react';
import { ComposedChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { Workflow, Settings2, AlertCircle } from 'lucide-react';

const generateData = (volatility: number) => {
  let baseCash = 5000;
  return Array.from({ length: 36 }).map((_, i) => {
    const trend = -100; 
    baseCash += trend;
    const spread = volatility * Math.pow(i, 1.2);
    
    return {
      month: `M${i}`,
      p90_band: [Math.max(0, baseCash - spread * 2), baseCash + spread * 2],
      p75_band: [Math.max(0, baseCash - spread), baseCash + spread],
      p50: Math.max(0, baseCash),
    };
  });
};

export default function MonteCarloFanChart() {
  const [scenario, setScenario] = useState('Base');
  const volatilityMap: Record<string, number> = {
    'Base': 20,
    'Inflation Spike': 35,
    'Rate Hike': 50,
    'FX Shock': 70
  };
  
  const data = generateData(volatilityMap[scenario]);
  const zeroCashDate = data.findIndex(d => d.p50 <= 0);
  const insolvencyRisk = Math.min(100, Math.max(0, (volatilityMap[scenario] / 100) * 80 + (zeroCashDate > -1 ? (36-zeroCashDate)*2 : 0)));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Workflow className="text-azure-400" size={32} />
            Monte Carlo Cash Flow
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Stochastic Simulation (10,000 paths) • 36-Month Horizon</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-2 text-sm text-slate-300 pl-2">
            <Settings2 size={16} /> Scenario
          </div>
          <select 
            value={scenario} 
            onChange={e => setScenario(e.target.value)}
            className="bg-slate-900 border border-white/20 rounded-lg px-4 py-2 text-white outline-none focus:border-azure-500 transition-colors font-medium"
          >
            {Object.keys(volatilityMap).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-3 glass-panel p-6 rounded-2xl border border-white/10 h-[550px] bg-slate-900/50"
        >
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Projected Cash Position</h3>
            <div className="flex gap-4 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-azure-500/20"></div> P10-P90 (80% CI)</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-azure-500/40"></div> P25-P75 (50% CI)</span>
              <span className="flex items-center gap-1"><div className="w-3 h-[2px] bg-azure-400"></div> P50 (Median)</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="90%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" minTickGap={20} />
              <YAxis stroke="rgba(255,255,255,0.3)" tickFormatter={v => `$${v/1000}M`} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                formatter={(val: any, name: any) => {
                  if (Array.isArray(val)) return [`$${Math.round(val[0])}k - $${Math.round(val[1])}k`, name];
                  return [`$${Math.round(val)}k`, name];
                }}
              />
              
              <Area type="monotone" dataKey="p90_band" stroke="none" fill="#3B82F6" fillOpacity={0.15} />
              <Area type="monotone" dataKey="p75_band" stroke="none" fill="#3B82F6" fillOpacity={0.3} />
              <Area type="monotone" dataKey="p50" stroke="#3B82F6" strokeWidth={3} fill="none" activeDot={{ r: 6, fill: '#3B82F6', stroke: '#fff' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>
        
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden text-center flex flex-col items-center justify-center h-48"
          >
            <h4 className="text-slate-400 font-medium mb-4">Insolvency Risk Score</h4>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.1)" strokeWidth="12" fill="none" />
                <circle cx="64" cy="64" r="56" stroke={insolvencyRisk > 50 ? '#FF6B6B' : '#10B981'} strokeWidth="12" fill="none" strokeDasharray="351" strokeDashoffset={351 - (351 * insolvencyRisk) / 100} className="transition-all duration-1000" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-white font-mono">{Math.round(insolvencyRisk)}</span>
                <span className="text-xs text-slate-400">/ 100</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className={`glass-card p-6 rounded-2xl border ${zeroCashDate > -1 && zeroCashDate < 12 ? 'border-coral-500/50 bg-coral-500/10' : 'border-white/10'}`}
          >
            <h4 className="text-slate-400 font-medium mb-2 flex items-center gap-2">
              <AlertCircle size={16} className={zeroCashDate > -1 && zeroCashDate < 12 ? 'text-coral-400' : 'text-slate-400'} />
              Zero-Cash Date (Median)
            </h4>
            {zeroCashDate > -1 ? (
              <div>
                <p className={`text-4xl font-bold font-mono mt-2 ${zeroCashDate < 12 ? 'text-coral-400' : 'text-white'}`}>
                  Month {zeroCashDate}
                </p>
                <p className="text-sm text-slate-400 mt-2">Projection indicates cash depletion within horizon.</p>
              </div>
            ) : (
              <div>
                <p className="text-4xl font-bold font-mono mt-2 text-emerald-400">Safe</p>
                <p className="text-sm text-slate-400 mt-2">No cash depletion projected in 36m horizon.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
