'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  FileCheck,
  Layers,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { BitemporalLedger, generateChronosSeedData, RestatementDiff, AccountBalanceSnapshot } from '@/lib/chronos/bitemporalLedger';

export default function ChronosTimeTravel() {
  const ledger = useMemo(() => new BitemporalLedger(generateChronosSeedData()), []);

  // Time scrubber coordinates
  // Valid times: '2026-01-31', '2026-02-28', '2026-03-31'
  const validDates = ['2026-01-31', '2026-02-28', '2026-03-31'];
  // Known/Transaction dates: '2026-02-05' (Initial Close), '2026-03-15' (Post-Audit), '2026-04-01' (Restated Live)
  const knownDates = [
    { label: '05 Feb 2026 (As-Reported Q1 Close)', value: '2026-02-05' },
    { label: '15 Mar 2026 (Late Invoice Arrival)', value: '2026-03-15' },
    { label: '01 Apr 2026 (Audit Restatement)', value: '2026-04-01' }
  ];

  const [selectedValidIndex, setSelectedValidIndex] = useState(0);
  const [selectedKnownIndex, setSelectedKnownIndex] = useState(0);
  const [merkleRoot, setMerkleRoot] = useState<string>('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');

  const validDate = validDates[selectedValidIndex];
  const knownDateObj = knownDates[selectedKnownIndex];

  // Recalculate as-of snapshot
  const snapshots: AccountBalanceSnapshot[] = useMemo(() => {
    return ledger.queryAsOf({
      validAt: validDate,
      knownAt: knownDateObj.value
    });
  }, [ledger, validDate, knownDateObj]);

  // Recalculate restatement diff against initial as-reported date
  const restatements: RestatementDiff[] = useMemo(() => {
    return ledger.computeRestatementDiff(
      validDate,
      knownDates[0].value,
      knownDateObj.value
    );
  }, [ledger, validDate, knownDateObj]);

  const totalRevenue = snapshots.find(a => a.accountCode === '4000')?.creditTotal || 0;
  const totalExpenses = (snapshots.find(a => a.accountCode === '5000')?.debitTotal || 0) +
                        (snapshots.find(a => a.accountCode === '6100')?.debitTotal || 0);
  const netIncome = totalRevenue - totalExpenses;

  const isRestated = selectedKnownIndex > 0;

  return (
    <div className="space-y-6">
      {/* Historical Watermark Banner */}
      <AnimatePresence>
        {isRestated && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-xl flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-amber-900">
                  Chronos Bitemporal Time-Travel Active
                </h4>
                <p className="text-xs text-amber-700">
                  Viewing Economic Reality for <span className="font-semibold">{validDate}</span> as known on <span className="font-semibold">{knownDateObj.label}</span>.
                </p>
              </div>
            </div>
            <button
              onClick={() => { setSelectedKnownIndex(0); }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to As-Reported
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chronos Control Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md">
              <History className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-800 tracking-tight">Chronos Time-Travel Navigator</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-300">
                  BITEMPORAL
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Independent dual-axis inspection: What occurred then vs. What was known then.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600 ml-1.5" />
            <span className="text-[11px] font-mono text-slate-600 truncate max-w-[220px]">
              Merkle Root: {merkleRoot.slice(0, 16)}...
            </span>
          </div>
        </div>

        {/* Dual Scrubbers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Axis 1: Valid Time (Economic Occurrence) */}
          <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Axis 1: Economic Valid Date
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 font-mono text-xs font-semibold">
                {validDate}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={validDates.length - 1}
              step={1}
              value={selectedValidIndex}
              onChange={(e) => setSelectedValidIndex(parseInt(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[11px] font-medium text-slate-500">
              <span>31 Jan 2026</span>
              <span>28 Feb 2026</span>
              <span>31 Mar 2026</span>
            </div>
          </div>

          {/* Axis 2: Transaction Time (Knowledge State) */}
          <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                <Clock className="w-4 h-4 text-teal-500" />
                Axis 2: Knowledge / Known-At Date
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 font-mono text-xs font-semibold">
                {knownDateObj.value}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={knownDates.length - 1}
              step={1}
              value={selectedKnownIndex}
              onChange={(e) => setSelectedKnownIndex(parseInt(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[11px] font-medium text-slate-500">
              <span>Feb 05 (Initial)</span>
              <span>Mar 15 (Late Invoices)</span>
              <span>Apr 01 (Restated)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Health Summary as of Temporal Coordinates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recognized Revenue</div>
          <div className="text-2xl font-black text-slate-800 mt-2 font-mono">
            ${totalRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span>As known on {knownDateObj.value}</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Expenses & COGS</div>
          <div className="text-2xl font-black text-rose-600 mt-2 font-mono">
            ${totalExpenses.toLocaleString()}
          </div>
          <div className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
            {restatements.length > 0 ? (
              <>
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+${restatements.reduce((acc, r) => acc + Math.abs(r.variance), 0).toLocaleString()} late adjustments</span>
              </>
            ) : (
              <span>Zero late-arriving variances</span>
            )}
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Operating Income</div>
          <div className="text-2xl font-black text-emerald-600 mt-2 font-mono">
            ${netIncome.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
            <span>Operating Margin: {totalRevenue ? ((netIncome / totalRevenue) * 100).toFixed(1) : 0}%</span>
          </div>
        </div>
      </div>

      {/* Restatement Register & Ledger Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Restatement Diff Panel */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              Restatement Register
            </h4>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {restatements.length} adjustments
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Automatic variance attribution comparing original as-reported figures to subsequent knowledge revisions.
          </p>

          <div className="space-y-3">
            {restatements.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                No retroactive restatements recorded between these knowledge horizons.
              </div>
            ) : (
              restatements.map((r, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-white/90 border border-slate-200 shadow-sm space-y-2 hover:border-emerald-300 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 font-mono">{r.accountCode} - {r.accountName}</span>
                    <span className={`text-xs font-bold font-mono ${r.variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {r.variance < 0 ? '-' : '+'}${Math.abs(r.variance).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Original: ${r.originalBalance.toLocaleString()}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <span>Revised: ${r.revisedBalance.toLocaleString()}</span>
                  </div>
                  <div className="pt-1 flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Driver: {r.reason}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Reconstructed As-Of Balance Sheet / Trial Balance */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                As-Of Trial Balance Replay
              </h4>
              <p className="text-xs text-slate-500">
                Deterministic replay of immutable ledger state valid as of {validDate}
              </p>
            </div>
            <div className="text-xs font-mono bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-xl border border-emerald-200">
              100% REPRODUCIBLE
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3 text-right">Debit</th>
                  <th className="py-2.5 px-3 text-right">Credit</th>
                  <th className="py-2.5 px-3 text-right">Net Balance</th>
                  <th className="py-2.5 px-3 text-center">Events</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {snapshots.map((acc, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{acc.accountName}</div>
                      <div className="text-[10px] font-mono text-slate-400">Code: {acc.accountCode}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      ${acc.debitTotal.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      ${acc.creditTotal.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      ${acc.netBalance.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-500">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                        {acc.eventCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
