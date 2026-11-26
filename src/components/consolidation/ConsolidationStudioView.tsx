'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe2,
  Building,
  CheckCircle2,
  Layers,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Sliders,
  DollarSign
} from 'lucide-react';
import {
  ConsolidationStudioEngine,
  LegalEntityNode,
  IntercompanyElimination,
  AccountingBasis
} from '@/lib/consolidation/consolidationStudio';

export default function ConsolidationStudioView() {
  const engine = useMemo(() => new ConsolidationStudioEngine(), []);
  const [entities] = useState<LegalEntityNode[]>(() => engine.getEntities());
  const [eliminations] = useState<IntercompanyElimination[]>(() => engine.getEliminations());
  const [activeBasis, setActiveBasis] = useState<AccountingBasis>('US_GAAP');

  const summary = useMemo(() => {
    return engine.generateConsolidatedSummary(activeBasis);
  }, [engine, activeBasis]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-md">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Multi-GAAP Consolidation Studio</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
                MULTI-ENTITY ELIMINATION
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Cross-border entity ownership atlas, automatic intercompany eliminations, and multi-basis GAAP adjustment layers.
            </p>
          </div>
        </div>

        {/* Basis Switcher */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          {(['US_GAAP', 'IFRS', 'LOCAL_STATUTORY'] as AccountingBasis[]).map((b) => (
            <button
              key={b}
              onClick={() => setActiveBasis(b)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeBasis === b
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {b.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Consolidated Summary Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gross Group Revenue</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">${summary.totalGrossRevenue.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Across 3 legal subsidiaries</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Intercompany Eliminations</div>
          <div className="text-3xl font-black text-rose-600 mt-2 font-mono">-${summary.intercompanyEliminations.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 mt-1 font-semibold">100% Balanced & Eliminated</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Consolidated Net Revenue</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">${summary.consolidatedNetRevenue.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-700 mt-1">External Third-Party Turnover</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Group Consolidated Net Income</div>
          <div className="text-3xl font-black text-indigo-600 mt-2 font-mono">${summary.groupConsolidatedNetIncome.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">After Minority Interest (NCI) of ${summary.nonControllingInterestNCI.toLocaleString()}</div>
        </div>
      </div>

      {/* Ownership Atlas Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-600" />
            Group Ownership Atlas & Subsidiary Ledger Balances
          </h4>
          <span className="text-xs font-mono text-slate-400">Presentation: {activeBasis}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Legal Entity</th>
                <th className="py-2.5 px-3">Jurisdiction</th>
                <th className="py-2.5 px-3 text-center">Functional Currency</th>
                <th className="py-2.5 px-3 text-center">Ownership %</th>
                <th className="py-2.5 px-3 text-right">Local Revenue (USD)</th>
                <th className="py-2.5 px-3 text-right">Local Net Income (USD)</th>
                <th className="py-2.5 px-3 text-center">Consolidation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entities.map((e) => (
                <tr key={e.entityId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{e.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{e.entityId} {e.isParent && '(Parent Entity)'}</div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{e.jurisdiction}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700">
                      {e.functionalCurrency}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-indigo-600">{e.ownershipPct}%</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-800">${e.localRevenue.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600">${e.localNetIncome.toLocaleString()}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      CONSOLIDATED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Intercompany Eliminations Matrix */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-600" />
              Intercompany Transactions & Elimination Ledger
            </h4>
            <p className="text-xs text-slate-500">Cross-border management fees, royalties, and shared services automatically eliminated</p>
          </div>
          <span className="text-xs font-mono text-slate-400">Zero Unexplained Variance</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eliminations.map((el) => (
            <div
              key={el.id}
              className="p-4 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{el.transactionType.replace(/_/g, ' ')}</span>
                <span className="text-[10px] font-mono text-slate-400">{el.id}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 font-mono text-[11px]">
                <span>{el.entityA}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span>{el.entityB}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 font-mono">
                <span className="text-slate-500">Eliminated Amount:</span>
                <span className="font-bold text-rose-600">-${el.eliminatedAmount.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
