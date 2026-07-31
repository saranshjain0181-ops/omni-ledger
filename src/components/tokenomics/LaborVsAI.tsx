'use client'
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';
import { Bot, User, Zap } from 'lucide-react';

export default function LaborVsAI() {
  const [humanSalary, setHumanSalary] = useState(85000);
  const [humanTasksPerMonth, setHumanTasksPerMonth] = useState(2000);
  
  const [aiCostPer1kTokens, setAiCostPer1kTokens] = useState(0.015);
  const [tokensPerTask, setTokensPerTask] = useState(1500);

  const humanCostPerTask = humanSalary / 12 / humanTasksPerMonth;
  const aiCostPerTask = (tokensPerTask / 1000) * aiCostPer1kTokens;

  const data = Array.from({ length: 12 }).map((_, i) => {
    const volume = (i + 1) * 1000;
    return {
      volume,
      humanCost: volume * humanCostPerTask,
      aiCost: volume * aiCostPerTask,
    };
  });

  const savingsMonthly = (humanCostPerTask - aiCostPerTask) * (humanTasksPerMonth * 2); // assuming 2x scale with AI

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Zap className="text-azure-400" size={32} />
            Labor vs. AI Compute Arbitrage
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Unit economic analysis of cognitive task automation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><User size={100} /></div>
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><User className="text-coral-400" /> Human Baseline</h3>
          <div className="space-y-4 relative z-10">
            <div>
              <label className="text-sm text-slate-400 block mb-1">Annual Fully-Loaded Salary ($)</label>
              <input type="number" value={humanSalary} onChange={e => setHumanSalary(Number(e.target.value))} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-coral-400 font-mono" />
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-1">Tasks Completed per Month</label>
              <input type="number" value={humanTasksPerMonth} onChange={e => setHumanTasksPerMonth(Number(e.target.value))} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-coral-400 font-mono" />
            </div>
            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              <span className="text-slate-300 font-medium">Cost per Task</span>
              <span className="text-2xl font-bold font-mono text-coral-400">${humanCostPerTask.toFixed(2)}</span>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Bot size={100} /></div>
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Bot className="text-azure-400" /> AI Agent</h3>
          <div className="space-y-4 relative z-10">
            <div>
              <label className="text-sm text-slate-400 block mb-1">Cost per 1K Tokens ($)</label>
              <input type="number" step="0.001" value={aiCostPer1kTokens} onChange={e => setAiCostPer1kTokens(Number(e.target.value))} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-azure-400 font-mono" />
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-1">Avg Tokens per Task</label>
              <input type="number" value={tokensPerTask} onChange={e => setTokensPerTask(Number(e.target.value))} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-azure-400 font-mono" />
            </div>
            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              <span className="text-slate-300 font-medium">Cost per Task</span>
              <span className="text-2xl font-bold font-mono text-azure-400">${aiCostPerTask.toFixed(4)}</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/10 h-[400px]">
          <h3 className="text-lg font-bold text-white mb-4">Cost Scaling vs. Volume</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="volume" stroke="rgba(255,255,255,0.3)" label={{ value: 'Tasks / Month', position: 'insideBottom', offset: -10, fill: 'rgba(255,255,255,0.5)' }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tickFormatter={v => `$${v}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ fontWeight: 'bold' }}
                formatter={(v: any) => `$${Number(v).toFixed(2)}`}
              />
              <Line type="monotone" dataKey="humanCost" name="Human Cost" stroke="#FF6B6B" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="aiCost" name="AI Cost" stroke="#3B82F6" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl border border-emerald-500/30 flex flex-col justify-center items-center text-center relative overflow-hidden bg-emerald-500/5">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.2)_0%,transparent_70%)] animate-pulse" />
          <h3 className="text-xl font-bold text-white mb-2 relative z-10">Projected Monthly Savings</h3>
          <p className="text-sm text-emerald-400 mb-6 relative z-10">Assuming 2x throughput scaling with AI</p>
          <motion.p 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="text-6xl font-bold font-mono text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] relative z-10"
          >
            ${Math.round(savingsMonthly).toLocaleString()}
          </motion.p>
          <p className="text-slate-400 mt-4 text-sm relative z-10">Margin Expansion: <span className="text-emerald-400 font-bold">+{(100 - (aiCostPerTask/humanCostPerTask)*100).toFixed(1)}%</span></p>
        </div>
      </div>
    </div>
  );
}
