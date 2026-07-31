'use client'
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';
import { Landmark, ArrowRight, TrendingUp } from 'lucide-react';

const portfolioData = [
  { name: 'T-Bills (3M)', value: 4500000, yield: 5.25, color: '#3B82F6' },
  { name: 'Money Market', value: 2500000, yield: 5.10, color: '#10B981' },
  { name: 'Commercial Paper', value: 1500000, yield: 5.45, color: '#F59E0B' },
  { name: 'USDC (DeFi)', value: 500000, yield: 8.50, color: '#8B5CF6' },
];

const timelineData = Array.from({ length: 30 }).map((_, i) => ({
  day: `D${i+1}`,
  tbills: 4000 + Math.random() * 500,
  mm: 2000 + Math.random() * 500,
  cp: 1500,
  usdc: 500 + Math.random() * 100
}));

export default function TreasuryDashboard() {
  const totalAssets = portfolioData.reduce((acc, curr) => acc + curr.value, 0);
  const weightedYield = portfolioData.reduce((acc, curr) => acc + (curr.yield * (curr.value / totalAssets)), 0);
  const netInterestIncome = (totalAssets * (weightedYield / 100)) / 12;

  const liquidityScore = 85;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Landmark className="text-gold-400" size={32} />
            Treasury & Capital Allocation
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Active yield optimization and liquidity management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-2xl border border-white/10 flex flex-col justify-center">
          <p className="text-slate-400 text-sm font-medium mb-2">Total Idle Cash Deployed</p>
          <p className="text-4xl font-bold text-white font-mono">${(totalAssets/1000000).toFixed(2)}M</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 rounded-2xl border border-white/10 flex flex-col justify-center">
          <p className="text-slate-400 text-sm font-medium mb-2">Weighted Average Yield</p>
          <p className="text-4xl font-bold text-emerald-400 font-mono">{weightedYield.toFixed(2)}%</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 rounded-2xl border border-gold-500/30 bg-gold-500/5 relative overflow-hidden flex flex-col justify-center">
          <div className="absolute top-0 right-0 p-4 opacity-20"><TrendingUp size={60} className="text-gold-400" /></div>
          <p className="text-gold-200/80 text-sm font-medium mb-2 relative z-10">Est. Monthly Net Interest</p>
          <p className="text-4xl font-bold text-gold-400 font-mono relative z-10">${Math.round(netInterestIncome).toLocaleString()}</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6">Asset Allocation</h3>
          <div className="flex-1 flex items-center">
            <div className="w-1/2 h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={portfolioData} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                    {portfolioData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => `$${(Number(value)/1000000).toFixed(2)}M`}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4 pl-4">
              {portfolioData.map(asset => (
                <div key={asset.name} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: asset.color }}></div>
                    <span className="text-sm text-slate-300 font-medium">{asset.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{(asset.value / totalAssets * 100).toFixed(0)}%</p>
                    <p className="text-xs text-slate-500 font-mono">{asset.yield}% APY</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Allocation Timeline (30D)</h3>
            <button className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-slate-300 transition-colors flex items-center gap-2 border border-white/10">
              <ArrowRight size={14} /> Rebalance
            </button>
          </div>
          <div className="flex-1 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10 }} tickFormatter={v => `${v/1000}M`} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="tbills" stackId="1" stroke="none" fill="#3B82F6" opacity={0.8} />
                <Area type="monotone" dataKey="mm" stackId="1" stroke="none" fill="#10B981" opacity={0.8} />
                <Area type="monotone" dataKey="cp" stackId="1" stroke="none" fill="#F59E0B" opacity={0.8} />
                <Area type="monotone" dataKey="usdc" stackId="1" stroke="none" fill="#8B5CF6" opacity={0.8} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
