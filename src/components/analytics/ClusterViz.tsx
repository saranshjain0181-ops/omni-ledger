'use client'
import React, { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { Network } from 'lucide-react';

const generateData = () => {
  const clusters = [
    { name: 'High-Value Enterprise', color: '#10B981', type: 'emerald' },
    { name: 'At-Risk Mid-Market', color: '#F59E0B', type: 'gold' },
    { name: 'High-Burn SMB', color: '#FF6B6B', type: 'coral' }
  ];
  
  const data = [];
  for (let i = 0; i < 20; i++) data.push({ cluster: 0, arr: 50000 + Math.random() * 50000, risk: Math.random() * 20, usage: 80 + Math.random() * 20, name: `Cust-${Math.floor(Math.random()*1000)}` });
  for (let i = 0; i < 20; i++) data.push({ cluster: 1, arr: 10000 + Math.random() * 20000, risk: 40 + Math.random() * 30, usage: 40 + Math.random() * 30, name: `Cust-${Math.floor(Math.random()*1000)}` });
  for (let i = 0; i < 15; i++) data.push({ cluster: 2, arr: 1000 + Math.random() * 5000, risk: 70 + Math.random() * 30, usage: 10 + Math.random() * 30, name: `Cust-${Math.floor(Math.random()*1000)}` });
  
  return { data, clusters };
};

export default function ClusterViz() {
  const [{ data, clusters }] = useState(generateData());

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      const c = clusters[p.cluster];
      return (
        <div className="glass-panel p-4 rounded-xl border border-white/20 bg-slate-900/95 backdrop-blur-xl shadow-2xl">
          <p className="font-bold text-white text-lg mb-1">{p.name}</p>
          <div className={`text-xs font-bold uppercase tracking-wider mb-3 px-2 py-1 rounded inline-block bg-${c.type}-500/20 text-${c.type}-400 border border-${c.type}-500/30`}>
            {c.name}
          </div>
          <div className="space-y-1.5 text-sm font-mono">
            <div className="flex justify-between gap-4"><span className="text-slate-400">ARR</span> <span className="text-white">${Math.round(p.arr).toLocaleString()}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-400">Risk Score</span> <span className="text-white">{p.risk.toFixed(1)}%</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-400">Usage Index</span> <span className="text-white">{p.usage.toFixed(1)}</span></div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Network className="text-azure-400" size={32} />
            Customer Segmentation (K-Means)
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Silhouette Score: <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">0.72</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {clusters.map((c, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={c.name} 
            className={`glass-card p-6 rounded-2xl border border-${c.type}-500/30 relative overflow-hidden group hover:border-${c.type}-400 transition-colors`}
          >
            <div className={`absolute -top-10 -right-10 w-40 h-40 bg-${c.type}-500/20 rounded-full blur-[40px] group-hover:scale-150 transition-transform duration-700`} />
            <h3 className={`text-lg font-bold text-${c.type}-400 mb-2 relative z-10`}>{c.name}</h3>
            <p className="text-4xl font-bold text-white relative z-10">{data.filter(d => d.cluster === i).length} <span className="text-sm font-normal text-slate-400">Accounts</span></p>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="glass-panel p-6 rounded-2xl border border-white/10 h-[500px] bg-slate-900/50"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" dataKey="risk" name="Churn Risk %" unit="%" stroke="rgba(255,255,255,0.3)" />
            <YAxis type="number" dataKey="arr" name="ARR" tickFormatter={v => `$${v/1000}k`} stroke="rgba(255,255,255,0.3)" />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter data={data} shape="circle">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={clusters[entry.cluster].color} opacity={0.8} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
