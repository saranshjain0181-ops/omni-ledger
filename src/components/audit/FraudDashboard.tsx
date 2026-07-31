'use client'
import React, { useState, useEffect } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';
import { motion } from 'framer-motion';
import { ShieldAlert, Users, Clock, SplitSquareHorizontal } from 'lucide-react';

const generateData = () => {
  const data = [];
  for (let i = 0; i < 150; i++) {
    const isAnomaly = Math.random() > 0.92;
    data.push({
      id: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: isAnomaly ? 45000 + Math.random() * 50000 : 500 + Math.random() * 10000,
      hour: isAnomaly ? Math.floor(Math.random() * 4) + 1 : Math.floor(Math.random() * 10) + 9, // Anomalies often at night
      riskScore: isAnomaly ? 85 + Math.random() * 14 : 10 + Math.random() * 30,
      type: isAnomaly ? 'anomaly' : 'normal'
    });
  }
  return data;
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass-panel p-4 rounded-xl border border-white/20 bg-slate-900/90 backdrop-blur-xl shadow-2xl">
        <p className="font-mono text-xs text-slate-400 mb-1">{data.id}</p>
        <p className="text-lg font-bold text-white mb-2">
          {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(data.amount)}
        </p>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-300">Time: {data.hour}:00</span>
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${data.type === 'anomaly' ? 'bg-coral-500/20 text-coral-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
            Risk: {data.riskScore.toFixed(1)}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const AnimatedCounter = ({ value, prefix = '' }: { value: number, prefix?: string }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = value / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{prefix}{count}</span>;
};

export default function FraudDashboard() {
  const [data] = useState(generateData());
  const normalData = data.filter(d => d.type === 'normal');
  const anomalyData = data.filter(d => d.type === 'anomaly');

  const riskCards = [
    { title: 'Total Anomalies', value: anomalyData.length, icon: ShieldAlert, color: 'text-coral-400', bg: 'bg-coral-400/10' },
    { title: 'Duplicate Vendors', value: 3, icon: Users, color: 'text-gold-400', bg: 'bg-gold-400/10' },
    { title: 'Off-Hours Entries', value: 12, icon: Clock, color: 'text-azure-400', bg: 'bg-azure-400/10' },
    { title: 'Round-Dollar Splits', value: 8, icon: SplitSquareHorizontal, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <ShieldAlert className="text-coral-400" size={32} />
            AI Fraud Detection
          </h2>
          <p className="text-slate-400 mt-1">Real-time ML anomaly detection across all ledgers</p>
        </div>
        <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 font-medium text-sm flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Model Active (99.8% Accuracy)
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {riskCards.map((card, i) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1, type: 'spring' }}
            key={card.title}
            className="glass-card p-5 rounded-2xl border border-white/10 relative overflow-hidden group"
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${card.bg} blur-2xl group-hover:scale-150 transition-transform duration-500`} />
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-1">{card.title}</p>
                <p className={`text-4xl font-bold ${card.color}`}>
                  <AnimatedCounter value={card.value} />
                </p>
              </div>
              <div className={`p-2.5 rounded-xl ${card.bg}`}>
                <card.icon className={card.color} size={20} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/10"
        >
          <h3 className="text-lg font-semibold text-white mb-6">Transaction Isolation Forest</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" dataKey="hour" name="Time of Day" stroke="rgba(255,255,255,0.3)" tickFormatter={(v) => `${v}:00`} />
                <YAxis type="number" dataKey="amount" name="Amount" stroke="rgba(255,255,255,0.3)" tickFormatter={(v) => `$${v / 1000}k`} />
                <ZAxis type="number" dataKey="riskScore" range={[50, 400]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                <Scatter name="Normal" data={normalData} fill="#3B82F6" opacity={0.6} />
                <Scatter name="Anomaly" data={anomalyData} fill="#FF6B6B" opacity={0.9} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-0 rounded-2xl border border-white/10 overflow-hidden flex flex-col"
        >
          <div className="p-6 border-b border-white/10 bg-white/5">
            <h3 className="text-lg font-semibold text-white">Flagged Transactions</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {anomalyData.sort((a, b) => b.riskScore - a.riskScore).map((item, i) => (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + (i * 0.1) }}
                key={item.id}
                className="p-4 rounded-xl border border-coral-500/20 bg-coral-500/5 hover:bg-coral-500/10 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-sm text-white font-medium">{item.id}</span>
                  <span className="text-xs font-bold text-coral-400 bg-coral-400/10 px-2 py-0.5 rounded border border-coral-400/20">
                    Risk: {item.riskScore.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xl font-bold text-coral-300">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(item.amount)}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={12} /> {item.hour}:00
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
