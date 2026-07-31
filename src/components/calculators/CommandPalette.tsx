'use client'
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calculator, FileText, CornerDownLeft } from 'lucide-react';
import Fuse from 'fuse.js';

const CALCULATORS = [
  { id: 'saas-ltv', title: 'SaaS LTV/CAC Ratio', category: 'SaaS Metrics', desc: 'Calculate Customer Lifetime Value to Acquisition Cost ratio.' },
  { id: 'burn-runway', title: 'Burn Rate & Runway', category: 'Operations', desc: 'Estimate months until zero cash based on current burn.' },
  { id: 'cap-table', title: 'Cap Table Dilution', category: 'Valuation', desc: 'Model equity dilution for new funding rounds.' },
  { id: 'irr', title: 'Internal Rate of Return (IRR)', category: 'Corporate Finance', desc: 'Calculate the annualized return of a series of cash flows.' },
  { id: 'black-scholes', title: 'Black-Scholes Options Pricing', category: 'Markets', desc: 'Price European call/put options.' },
  { id: 'wacc', title: 'Weighted Average Cost of Capital', category: 'Corporate Finance', desc: 'Calculate firm\'s blended cost of capital.' },
  { id: 'dcf', title: 'DCF Valuation', category: 'Valuation', desc: 'Discounted cash flow analysis with terminal value.' },
  { id: 'rule-of-40', title: 'Rule of 40', category: 'SaaS Metrics', desc: 'Growth rate + profit margin benchmark.' },
  { id: 'altman-z', title: 'Altman Z-Score', category: 'Corporate Finance', desc: 'Bankruptcy prediction model.' },
  { id: 'capm', title: 'CAPM (Capital Asset Pricing)', category: 'Markets', desc: 'Expected return based on systematic risk.' },
];

const fuse = new Fuse(CALCULATORS, {
  keys: ['title', 'category', 'desc'],
  threshold: 0.3
});

interface CommandPaletteProps {
  onClose?: () => void;
  onSelect?: (calcId: string) => void;
}

export default function CommandPalette({ onClose, onSelect }: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [onClose]);

  const results = query ? fuse.search(query).map(r => r.item) : CALCULATORS;

  const handleSelect = (calcId: string) => {
    onSelect?.(calcId);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        transition={{ duration: 0.15 }}
        className="relative w-full max-w-2xl bg-white/90 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
      >
        <div className="flex items-center px-4 py-4 border-b border-slate-200/60">
          <Search className="text-emerald-500 mr-3" size={22} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 300+ financial calculators..."
            className="flex-1 bg-transparent border-none outline-none text-lg text-slate-800 placeholder:text-slate-400"
          />
          <button
            onClick={() => onClose?.()}
            className="text-slate-400 hover:text-slate-600 px-2 py-1 rounded bg-slate-100 text-xs font-mono"
          >
            ESC
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {results.length > 0 ? (
            results.map((calc, i) => (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                key={calc.id}
                onClick={() => handleSelect(calc.id)}
                className="w-full flex items-center p-3 rounded-xl hover:bg-emerald-50 cursor-pointer group transition-colors text-left"
              >
                <div className="bg-emerald-50 p-2.5 rounded-lg mr-3 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors text-slate-400">
                  <Calculator size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-slate-800 font-semibold text-sm group-hover:text-emerald-700 transition-colors">{calc.title}</h4>
                  <p className="text-slate-400 text-xs mt-0.5 truncate">{calc.desc}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{calc.category}</span>
                  <CornerDownLeft size={14} className="text-slate-300 group-hover:text-emerald-500" />
                </div>
              </motion.button>
            ))
          ) : (
            <div className="p-8 text-center text-slate-400">
              <FileText size={48} className="mx-auto mb-4 opacity-20" />
              <p>No calculators found matching &quot;{query}&quot;</p>
            </div>
          )}
        </div>

        <div className="bg-slate-50 p-3 border-t border-slate-200/60 text-xs text-slate-400 flex justify-between">
          <span>↑↓ to navigate • ↵ to select</span>
          <span className="flex items-center gap-1">Powered by <span className="font-bold text-emerald-500">OMNI-LEDGER</span></span>
        </div>
      </motion.div>
    </div>
  );
}
