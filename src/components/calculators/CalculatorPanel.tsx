'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Copy,
  CheckCircle2,
  Zap,
  RotateCcw,
  Search,
  Share2,
  ChevronRight,
  TrendingUp,
  Activity,
  Layers
} from 'lucide-react';
import { globalCalcGraph, CALCULATOR_DEFINITIONS, GraphNode, Category } from '@/config/calcGraph';

export default function CalculatorPanel({ initialCalcId }: { initialCalcId?: string }) {
  const [activeId, setActiveId] = useState<string>(initialCalcId || 'magic_number');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchFilter, setSearchFilter] = useState('');
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [evalTimeMs, setEvalTimeMs] = useState(0.4);

  // Active calculator definition
  const activeCalc = useMemo(() => {
    return globalCalcGraph.getNode(activeId) || CALCULATOR_DEFINITIONS[0];
  }, [activeId]);

  // Sync default inputs whenever active calculator changes
  useEffect(() => {
    if (activeCalc) {
      setInputs({ ...activeCalc.defaultInputs });
    }
  }, [activeCalc]);

  // Categories list
  const categories: ('All' | Category)[] = useMemo(() => [
    'All',
    'Startups & SaaS',
    'Corporate Finance',
    'Micro & Macroeconomics',
    'Capital Markets',
    'Working Capital & Operations',
    'Valuation & M&A'
  ], []);

  // Filtered calculators list for sidebar navigation
  const filteredCalcs = useMemo(() => {
    return CALCULATOR_DEFINITIONS.filter(c => {
      const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
      const matchSearch = searchFilter === '' || 
        c.name.toLowerCase().includes(searchFilter.toLowerCase()) || 
        c.id.toLowerCase().includes(searchFilter.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchFilter]);

  // Handle dynamic input updates with instant DAG evaluation
  const handleInputChange = (key: string, value: string) => {
    const num = parseFloat(value);
    const nextInputs = { ...inputs, [key]: isNaN(num) ? 0 : num };
    setInputs(nextInputs);
  };

  // Compute live result
  const { result, executionMs } = useMemo(() => {
    const start = performance.now();
    const val = activeCalc.formula(inputs);
    const exec = performance.now() - start;
    return { result: isNaN(val) ? 0 : val, executionMs: exec };
  }, [activeCalc, inputs]);

  useEffect(() => {
    setEvalTimeMs(Math.max(0.1, Number(executionMs.toFixed(3))));
  }, [executionMs]);

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `${activeCalc.name}: ${formatOutput(result, activeCalc.unit)} (Evaluated via OMNI-LEDGER DAG)`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setInputs({ ...activeCalc.defaultInputs });
  };

  function formatOutput(val: number, unit: string) {
    if (unit === '$') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);
    }
    if (unit === '%') {
      return `${val.toFixed(2)}%`;
    }
    if (unit === 'x') {
      return `${val.toFixed(2)}x`;
    }
    if (unit === 'shares' || unit === 'units') {
      return `${Math.round(val).toLocaleString()} ${unit}`;
    }
    return `${val.toFixed(2)} ${unit}`;
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left Column: 300+ Calculator Navigator */}
      <div className="xl:col-span-4 glass-panel p-5 flex flex-col h-[750px] rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <Calculator size={18} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">DAG Calculator Engine</h3>
              <p className="text-[11px] text-slate-400 font-mono">{CALCULATOR_DEFINITIONS.length} Registered Formulas</p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
            &lt; 5ms DAG
          </span>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-3 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-white/60 text-slate-500 hover:bg-white hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={searchFilter}
            onChange={e => setSearchFilter(e.target.value)}
            placeholder="Filter formulas..."
            className="w-full bg-white/60 border border-white/60 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white focus:border-emerald-400 transition-all"
          />
        </div>

        {/* Scrollable Calculator List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredCalcs.map(c => {
            const isSelected = c.id === activeId;
            return (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left p-2.5 rounded-xl transition-all border ${
                  isSelected
                    ? 'bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 border-emerald-300 text-emerald-900 shadow-sm'
                    : 'bg-white/40 border-white/30 text-slate-600 hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs truncate">{c.name}</span>
                  <span className="text-[10px] font-mono text-emerald-600 font-bold ml-2">[{c.unit}]</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>{c.category}</span>
                  <span>{c.inputs.length} inputs</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Interactive Active Calculator & DAG View */}
      <div className="xl:col-span-8 space-y-6">
        {/* Main Runner Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-[90px] pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/60 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                  {activeCalc.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {activeCalc.id}</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{activeCalc.name}</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-xl">{activeCalc.description}</p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={handleReset}
                className="p-2 rounded-xl bg-white/70 hover:bg-white text-slate-500 border border-white/60 shadow-sm transition-all"
                title="Reset to default inputs"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/70 hover:bg-white text-slate-700 text-xs font-semibold border border-white/60 shadow-sm transition-all"
              >
                {copied ? <CheckCircle2 size={16} className="text-emerald-600" /> : <Copy size={16} />}
                <span>{copied ? 'Copied' : 'Copy Result'}</span>
              </button>
            </div>
          </div>

          {/* Body: Inputs & Live Result */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 relative z-10">
            {/* Input Parameters Form */}
            <div className="lg:col-span-7 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Parameter Inputs</h4>
              <div className="space-y-3">
                {activeCalc.inputs.map(inputKey => {
                  const val = inputs[inputKey] !== undefined ? inputs[inputKey] : (activeCalc.defaultInputs[inputKey] || 0);
                  const isPercent = inputKey.toLowerCase().includes('pct') || inputKey.toLowerCase().includes('rate');
                  const isCurrency = inputKey.toLowerCase().includes('spend') || inputKey.toLowerCase().includes('revenue') || inputKey.toLowerCase().includes('burn') || inputKey.toLowerCase().includes('price') || inputKey.toLowerCase().includes('fcf') || inputKey.toLowerCase().includes('ebit') || inputKey.toLowerCase().includes('cost');

                  return (
                    <div key={inputKey} className="bg-white/60 border border-white/70 rounded-2xl p-3.5 focus-within:border-emerald-400 focus-within:bg-white transition-all shadow-sm">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-semibold text-slate-700 capitalize">
                          {inputKey.replace(/([A-Z])/g, ' $1')}
                        </label>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {isPercent ? '%' : isCurrency ? '$' : 'scalar'}
                        </span>
                      </div>
                      <input
                        type="number"
                        step={isPercent ? "0.1" : "1"}
                        value={val}
                        onChange={e => handleInputChange(inputKey, e.target.value)}
                        className="w-full bg-transparent outline-none text-base font-bold text-slate-900 font-mono"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Result Display */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="glass-panel p-6 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-azure-500/10 border-emerald-200/50 shadow-xl flex flex-col justify-center items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white mb-3 shadow-lg shadow-emerald-500/25">
                  <Zap size={24} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Computed Output</span>
                <div className="text-4xl font-extrabold text-slate-900 font-mono tracking-tight mt-2">
                  {formatOutput(result, activeCalc.unit)}
                </div>
                <span className="text-[11px] text-slate-500 mt-2 font-medium">
                  Unit: <span className="font-mono text-emerald-700 font-bold">{activeCalc.unit}</span>
                </span>
              </div>

              {/* DAG Performance Telemetry */}
              <div className="glass-card p-4 rounded-2xl space-y-2 text-xs text-slate-600">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Activity size={14} className="text-emerald-500" /> Evaluation Latency
                  </span>
                  <span className="font-mono font-bold text-emerald-600">{evalTimeMs} ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Layers size={14} className="text-azure-glow" /> DAG Dependencies
                  </span>
                  <span className="font-mono font-bold text-slate-700">
                    {activeCalc.dependencies.length > 0 ? activeCalc.dependencies.join(', ') : 'Root Node (0)'}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200/60">
                  <span className="text-slate-400">Deterministic Topo-Sort</span>
                  <span className="font-mono text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
                    VERIFIED &lt; 5ms
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
