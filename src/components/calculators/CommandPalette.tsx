'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calculator, FileText, CornerDownLeft, Sparkles } from 'lucide-react';
import Fuse from 'fuse.js';
import { CALCULATOR_DEFINITIONS, GraphNode } from '@/config/calcDefinitions';

interface CommandPaletteProps {
  onClose?: () => void;
  onSelect?: (calcId: string) => void;
}

export default function CommandPalette({ onClose, onSelect }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    return ['All', 'Startups & SaaS', 'Corporate Finance', 'Micro & Macroeconomics', 'Capital Markets', 'Working Capital & Operations', 'Valuation & M&A'];
  }, []);

  const fuse = useMemo(() => {
    return new Fuse(CALCULATOR_DEFINITIONS, {
      keys: ['name', 'category', 'description', 'id'],
      threshold: 0.35,
    });
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [onClose]);

  const filteredResults = useMemo(() => {
    let list: GraphNode[] = query
      ? fuse.search(query).map((r) => r.item)
      : CALCULATOR_DEFINITIONS;

    if (selectedCategory !== 'All') {
      list = list.filter((c) => c.category === selectedCategory);
    }
    return list.slice(0, 40); // Fast virtual slice
  }, [query, selectedCategory, fuse]);

  const handleSelect = (calcId: string) => {
    onSelect?.(calcId);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-md"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        transition={{ duration: 0.15 }}
        className="relative w-full max-w-3xl bg-white/95 backdrop-blur-2xl border border-white/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
      >
        {/* Search Input */}
        <div className="flex items-center px-5 py-4 border-b border-slate-200/60 bg-white/40">
          <Search className="text-emerald-500 mr-3 flex-shrink-0" size={22} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search across ${CALCULATOR_DEFINITIONS.length}+ quantitative financial calculators...`}
            className="flex-1 bg-transparent border-none outline-none text-base sm:text-lg text-slate-800 placeholder:text-slate-400 font-medium"
          />
          <button
            onClick={() => onClose?.()}
            className="text-slate-400 hover:text-slate-600 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-mono border border-slate-200"
          >
            ESC
          </button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 overflow-x-auto bg-slate-50/70 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredResults.length > 0 ? (
            filteredResults.map((calc, i) => (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.2) }}
                key={calc.id}
                onClick={() => handleSelect(calc.id)}
                className="w-full flex items-center p-3 rounded-2xl hover:bg-emerald-50/70 border border-transparent hover:border-emerald-200 cursor-pointer group transition-all text-left"
              >
                <div className="bg-emerald-100/60 p-2.5 rounded-xl mr-3 group-hover:bg-emerald-500 group-hover:text-white transition-colors text-emerald-600">
                  <Calculator size={18} />
                </div>
                <div className="flex-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <h4 className="text-slate-800 font-semibold text-sm group-hover:text-emerald-700 transition-colors">
                      {calc.name}
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      [{calc.unit}]
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5 truncate">{calc.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    {calc.category}
                  </span>
                  <CornerDownLeft size={14} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                </div>
              </motion.button>
            ))
          ) : (
            <div className="p-12 text-center text-slate-400">
              <FileText size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-sm font-medium">No calculators found matching &quot;{query}&quot;</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50/90 px-4 py-2.5 border-t border-slate-200/60 text-xs text-slate-500 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Sparkles size={14} className="text-emerald-500" />
            Showing {filteredResults.length} of {CALCULATOR_DEFINITIONS.length} DAG nodes (&lt;5ms evaluation)
          </span>
          <span className="font-mono text-slate-400">Press ↵ to run</span>
        </div>
      </motion.div>
    </div>
  );
}
