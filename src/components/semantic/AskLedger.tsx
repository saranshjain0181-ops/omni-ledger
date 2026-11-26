'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Search,
  CheckCircle2,
  HelpCircle,
  Layers,
  ArrowRight,
  Database,
  Tag,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import {
  MetricRegistry,
  AskLedgerStructuredQuery,
  CertifiedMetric
} from '@/lib/semantic/metricRegistry';

export default function AskLedger() {
  const registry = useMemo(() => new MetricRegistry(), []);
  const [queryInput, setQueryInput] = useState('What was net revenue retention for enterprise last quarter?');
  const [activeResult, setActiveResult] = useState<AskLedgerStructuredQuery | null>(() =>
    registry.parseNaturalLanguageQuery('What was net revenue retention for enterprise last quarter?')
  );
  const [metricsList] = useState<CertifiedMetric[]>(() => registry.getAllMetrics());

  const handleSearch = (q: string) => {
    setQueryInput(q);
    const res = registry.parseNaturalLanguageQuery(q);
    setActiveResult(res);
  };

  const sampleQuestions = [
    'What was net revenue retention for enterprise last quarter?',
    'Show GAAP recognized revenue for Q3',
    'What is our Bessemer Rule of 40 score?',
    'What is our gross margin percentage?'
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Ask-Ledger & Semantic Metrics Layer</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                METRICS-AS-CODE
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Constrained natural-language query compiler speaking strictly in certified financial definitions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200 text-purple-800 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-purple-600" />
          <span>Zero SQL Hallucination Engine</span>
        </div>
      </div>

      {/* Query Search Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="relative">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch(queryInput);
            }}
            placeholder="Ask any financial metric (e.g., 'What was our enterprise NRR in Q3?')..."
            className="w-full pl-12 pr-28 py-4 bg-white/90 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-inner"
          />
          <Search className="w-5 h-5 text-purple-500 absolute left-4 top-4" />
          <button
            onClick={() => handleSearch(queryInput)}
            className="absolute right-3 top-2.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-xs rounded-xl hover:shadow-md transition-all"
          >
            Ask Ledger
          </button>
        </div>

        {/* Suggested Quick Queries */}
        <div className="flex flex-wrap gap-2 items-center text-xs">
          <span className="text-slate-400 font-medium">Try asking:</span>
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSearch(q)}
              className="px-3 py-1 rounded-xl bg-slate-100/80 hover:bg-purple-50 hover:text-purple-700 text-slate-600 border border-slate-200/80 transition-all text-[11px]"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Answer & Certified Result Card */}
      {activeResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-5"
        >
          {/* Disambiguation Alert (if ambiguous) */}
          {activeResult.disambiguationOptions && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 text-xs font-bold">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Ambiguity Detected: Select specific accounting definition:
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {activeResult.disambiguationOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSearch(`Show ${opt}`)}
                    className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100/50 transition-all shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-slate-800">{activeResult.metricName}</h4>
                {activeResult.isCertified && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> CERTIFIED METRIC
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Metric ID: {activeResult.metricId} · Period: {activeResult.period}
              </p>
            </div>

            <div className="text-right">
              <div className="text-3xl font-black text-slate-900 font-mono">
                {activeResult.unit === '$' ? `$${activeResult.computedValue.toLocaleString()}` : `${activeResult.computedValue}${activeResult.unit}`}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Evaluated across dimensions</span>
            </div>
          </div>

          {/* Lineage & Provenance */}
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Database className="w-4 h-4 text-purple-600" />
              Lineage & Computation Provenance
            </div>
            <p className="text-xs text-slate-600 font-mono">{activeResult.provenance}</p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium">
                Dimensions: {Object.keys(activeResult.filters).length > 0 ? JSON.stringify(activeResult.filters) : 'Consolidated'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium">
                Calendar: 2026 Fiscal Calendar (Standard)
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Certified Metrics Catalogue Explorer */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            Certified Metrics Catalogue (Metrics-as-Code)
          </h4>
          <span className="text-xs font-mono text-slate-500">{metricsList.length} certified definitions</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metricsList.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm space-y-2.5 hover:border-purple-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{m.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {m.certification}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{m.description}</p>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 font-mono text-[10px] text-purple-700">
                Formula: {m.formulaDescription}
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <span>Owner: {m.owner}</span>
                <span>Unit: {m.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
