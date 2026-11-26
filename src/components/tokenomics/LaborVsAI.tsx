'use client';

import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, Zap, AlertTriangle, ShieldCheck, ArrowRight, Cpu } from 'lucide-react';
import { ModelSwitchRouter, ModelCost } from '@/lib/modelSwitchRouter';

const LLM_MODELS: (ModelCost & { name: string; badge: string })[] = [
  { id: 'gemini-flash', name: 'Google Gemini 2.0 Flash', provider: 'Google', inputCostPer1k: 0.0001, outputCostPer1k: 0.0004, latencyMs: 220, badge: 'High-Efficiency Leader' },
  { id: 'deepseek-r1', name: 'DeepSeek R1 / V3', provider: 'DeepSeek', inputCostPer1k: 0.00014, outputCostPer1k: 0.00028, latencyMs: 380, badge: 'Ultra-Low Cost' },
  { id: 'llama-3-hosted', name: 'Self-Hosted Llama-3 (8x H100)', provider: 'Self-Hosted', inputCostPer1k: 0.00004, outputCostPer1k: 0.00008, latencyMs: 180, badge: 'Max Margin Arbitrage' },
  { id: 'gpt-4o', name: 'OpenAI GPT-4o', provider: 'OpenAI', inputCostPer1k: 0.0025, outputCostPer1k: 0.010, latencyMs: 450, badge: 'Commercial Flagship' },
  { id: 'claude-35-sonnet', name: 'Anthropic Claude 3.5 Sonnet', provider: 'Anthropic', inputCostPer1k: 0.003, outputCostPer1k: 0.015, latencyMs: 510, badge: 'Coding & Reasoning' },
];

export default function LaborVsAI() {
  const [humanSalary, setHumanSalary] = useState(95000);
  const [benefitsRatePct, setBenefitsRatePct] = useState(25);
  const [humanTasksPerHour, setHumanTasksPerHour] = useState(12);
  const [workHoursPerMonth, setWorkHoursPerMonth] = useState(160);

  const [selectedModelId, setSelectedModelId] = useState('gemini-flash');
  const [inputTokensPerTask, setInputTokensPerTask] = useState(1200);
  const [outputTokensPerTask, setOutputTokensPerTask] = useState(450);
  const [monthlyTaskVolume, setMonthlyTaskVolume] = useState(50000);
  const [revenuePerTask, setRevenuePerTask] = useState(2.50);

  // Computed human unit economics
  const totalLoadedSalary = humanSalary * (1 + benefitsRatePct / 100);
  const humanHourlyCost = totalLoadedSalary / 12 / workHoursPerMonth;
  const humanCostPerTask = humanTasksPerHour > 0 ? humanHourlyCost / humanTasksPerHour : 0;

  // Selected AI model economics
  const activeModel = useMemo(() => {
    return LLM_MODELS.find((m) => m.id === selectedModelId) || LLM_MODELS[0];
  }, [selectedModelId]);

  const aiCostPerTask = useMemo(() => {
    const inCost = (inputTokensPerTask / 1000) * activeModel.inputCostPer1k;
    const outCost = (outputTokensPerTask / 1000) * activeModel.outputCostPer1k;
    return inCost + outCost;
  }, [inputTokensPerTask, outputTokensPerTask, activeModel]);

  // Model Router & Gross Margin check
  const grossMarginPct = useMemo(() => {
    if (revenuePerTask <= 0) return 0;
    return ((revenuePerTask - aiCostPerTask) / revenuePerTask) * 100;
  }, [revenuePerTask, aiCostPerTask]);

  const isMarginAlert = aiCostPerTask > revenuePerTask * 0.20;

  // Scaling curve data
  const chartData = useMemo(() => {
    return Array.from({ length: 10 }).map((_, i) => {
      const vol = (i + 1) * 10000;
      return {
        volume: `${vol / 1000}k`,
        humanTotalCost: Math.round(vol * humanCostPerTask),
        aiTotalCost: Math.round(vol * aiCostPerTask),
      };
    });
  }, [humanCostPerTask, aiCostPerTask]);

  const monthlySavings = (humanCostPerTask - aiCostPerTask) * monthlyTaskVolume;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-azure-50 text-azure-deep border border-azure-200">
              Compute Arbitrage Engine
            </span>
            <span className="text-xs text-slate-400 font-mono">Multi-Model Unit Economics</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Human Labor vs. AI Compute Matrix</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time financial crossover modeling & automated 20% gross margin defense
          </p>
        </div>

        {/* 20% Gross Margin Defense Alert */}
        {isMarginAlert ? (
          <div className="p-3 bg-rose-50 border border-rose-300 rounded-2xl flex items-center gap-2 text-rose-800 text-xs font-bold shadow-sm">
            <AlertTriangle size={16} className="text-rose-600 flex-shrink-0" />
            <span>Margin Collapse Alert: Token burn &gt; 20% of revenue. Rerouting recommended!</span>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center gap-2 text-emerald-800 text-xs font-bold shadow-sm">
            <ShieldCheck size={16} className="text-emerald-600 flex-shrink-0" />
            <span>Optimal Arbitrage: {grossMarginPct.toFixed(1)}% Gross Margin Protected</span>
          </div>
        )}
      </div>

      {/* Model Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {LLM_MODELS.map((model) => {
          const isSelected = model.id === selectedModelId;
          return (
            <button
              key={model.id}
              onClick={() => setSelectedModelId(model.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-emerald-50/90 border-emerald-400 text-emerald-950 shadow-md shadow-emerald-500/10'
                  : 'bg-white/60 border-slate-200/80 text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs truncate">{model.name}</span>
                {isSelected && <Zap size={14} className="text-emerald-600 flex-shrink-0" />}
              </div>
              <p className="text-[10px] text-slate-400 font-medium">{model.badge}</p>
              <div className="mt-2 pt-2 border-t border-slate-200/50 flex justify-between text-[10px] font-mono">
                <span className="text-slate-500">In: ${model.inputCostPer1k * 1000}/M</span>
                <span className="text-emerald-700 font-bold">Out: ${model.outputCostPer1k * 1000}/M</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Input Parameter Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Human Baseline Input Card */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
            <User size={18} className="text-coral-deep" />
            <h3 className="font-bold text-slate-800 text-sm">Human Baseline Assumptions</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Annual Base Salary ($)</label>
              <input
                type="number"
                value={humanSalary}
                onChange={(e) => setHumanSalary(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Health/Benefits Tax (%)</label>
              <input
                type="number"
                value={benefitsRatePct}
                onChange={(e) => setBenefitsRatePct(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Tasks Completed / Hour</label>
              <input
                type="number"
                value={humanTasksPerHour}
                onChange={(e) => setHumanTasksPerHour(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Fully Loaded Cost / Task</label>
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl font-mono font-extrabold text-coral-deep text-sm">
                ${humanCostPerTask.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* AI Agent Configuration Card */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
            <Bot size={18} className="text-azure-deep" />
            <h3 className="font-bold text-slate-800 text-sm">Autonomous Agent Configuration</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Avg Input Tokens / Task</label>
              <input
                type="number"
                value={inputTokensPerTask}
                onChange={(e) => setInputTokensPerTask(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Avg Output Tokens / Task</label>
              <input
                type="number"
                value={outputTokensPerTask}
                onChange={(e) => setOutputTokensPerTask(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">Revenue Earned / Task ($)</label>
              <input
                type="number"
                step="0.1"
                value={revenuePerTask}
                onChange={(e) => setRevenuePerTask(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 font-mono font-bold outline-none focus:border-emerald-400 shadow-sm"
              />
            </div>
            <div>
              <label className="text-slate-500 font-semibold block mb-1">AI Agent Cost / Task</label>
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-mono font-extrabold text-emerald-deep text-sm">
                ${aiCostPerTask.toFixed(5)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scaling Curve Chart & Monthly Savings Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 text-sm">Monthly Expenditure vs. Operational Task Volume</h4>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-coral-deep font-bold">
                <span className="w-3 h-1 bg-coral-deep" /> Human Labor
              </span>
              <span className="flex items-center gap-1.5 text-emerald-deep font-bold">
                <span className="w-3 h-1 bg-emerald-deep" /> AI Compute
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.7)" />
                <XAxis dataKey="volume" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis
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
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Line type="monotone" dataKey="humanTotalCost" stroke="#ef4444" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="aiTotalCost" stroke="#10b981" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Arbitrage Profit Card */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl flex flex-col justify-between space-y-4 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-200">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Net Arbitrage Surplus
            </span>
            <div className="text-3xl font-extrabold text-slate-900 font-mono mt-2">
              ${Math.round(monthlySavings).toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Monthly cash flow saved across {monthlyTaskVolume.toLocaleString()} automated tasks
            </p>
          </div>

          <div className="space-y-2.5 text-xs pt-4 border-t border-slate-200/60">
            <div className="flex justify-between">
              <span className="text-slate-500">Unit Cost Ratio:</span>
              <span className="font-mono font-bold text-emerald-700">
                {(humanCostPerTask / (aiCostPerTask || 0.00001)).toFixed(0)}x Cheaper
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Annualized Run Rate Savings:</span>
              <span className="font-mono font-bold text-slate-900">
                ${(Math.round(monthlySavings * 12) / 1000000).toFixed(2)}M / Year
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
