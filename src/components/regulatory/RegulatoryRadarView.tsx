'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Radar, 
  ShieldAlert, 
  PlayCircle, 
  CheckCircle2, 
  ToggleLeft, 
  ToggleRight, 
  Globe, 
  FileSpreadsheet, 
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Layers
} from 'lucide-react';
import { RegulatoryRadarEngine, RegulatoryAlert, ImpactReplayResult } from '@/lib/regulatory/regulatoryRadar';

export default function RegulatoryRadarView() {
  const [engine] = useState(() => new RegulatoryRadarEngine());
  const [alerts, setAlerts] = useState<RegulatoryAlert[]>(() => engine.getAlerts());
  const [selectedAlertId, setSelectedAlertId] = useState<string>('REG-2026-01');
  const [replayResult, setReplayResult] = useState<ImpactReplayResult | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [journalCommitted, setJournalCommitted] = useState<boolean>(false);

  const selectedAlert = alerts.find(a => a.id === selectedAlertId) || alerts[0];

  const handleToggleShadow = (id: string) => {
    engine.toggleShadowMode(id);
    setAlerts(engine.getAlerts());
  };

  const handleRunReplay = (id: string) => {
    setSelectedAlertId(id);
    const result = engine.runImpactReplay(id);
    setReplayResult(result);
    setJournalCommitted(false);
  };

  const filteredAlerts = activeFilter === 'ALL' 
    ? alerts 
    : alerts.filter(a => a.jurisdiction.startsWith(activeFilter));

  return (
    <div className="w-full h-full flex flex-col space-y-6 p-6">
      {/* Top Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-md">
                <Radar className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-950 via-rose-900 to-slate-800">
                  Regulatory Change Radar
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 20 · Global Gazette Monitor · Bitemporal Impact Replay · Parallel Book Shadowing
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {['ALL', 'OECD', 'IN', 'US'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all shadow-sm ${
                  activeFilter === filter
                    ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white'
                    : 'bg-white/60 text-slate-700 hover:bg-white/80'
                }`}
              >
                {filter === 'ALL' ? 'All Jurisdictions' : filter}
              </button>
            ))}
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Regulatory Alerts</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {alerts.length} <span className="text-xs font-medium text-slate-500">Standards</span>
            </div>
            <div className="text-[11px] text-amber-600 font-semibold mt-0.5">
              Across US, EU, UK & India
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Shadow-Mode Books</span>
            <div className="text-2xl font-black text-rose-600 mt-1">
              {alerts.filter(a => a.shadowModeActive).length} <span className="text-xs font-medium text-slate-500">Active</span>
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Simulated without altering GAAP production
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cumulative Net Tax Exposure</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              -${(alerts.reduce((s, a) => s + a.estimatedFinancialImpactUSD, 0) / 1000).toFixed(0)}k
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              Net benefit from Sec 174 expensing
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Replay Confidence</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              100%
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Deterministic bitemporal back-testing
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Alerts List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl p-5 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-3">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-600" />
                Monitored Standards & Directives
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">Real-time Gazette Feed</span>
            </div>

            <div className="space-y-3">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => handleRunReplay(alert.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedAlertId === alert.id
                      ? 'bg-amber-50/70 border-amber-300 shadow-md ring-1 ring-amber-400'
                      : 'bg-white/60 border-white/80 hover:bg-white/90 shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {alert.jurisdiction}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        alert.status === 'ENACTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {alert.status}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 mt-2 line-clamp-1">{alert.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{alert.summary}</p>

                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500">Effective: <span className="font-semibold text-slate-700">{alert.effectiveDate}</span></span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleShadow(alert.id);
                        }}
                        className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-amber-700"
                      >
                        {alert.shadowModeActive ? (
                          <ToggleRight className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-slate-400" />
                        )}
                        Shadow Mode
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Bitemporal Impact Replay Console */}
        <div className="lg:col-span-7">
          <motion.div
            key={selectedAlertId}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-6"
          >
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                    {selectedAlert.ruleCategory.replace('_', ' ')}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedAlert.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedAlert.issuingBody}</p>
                </div>

                <button
                  onClick={() => handleRunReplay(selectedAlert.id)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-rose-600 text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <PlayCircle className="w-4 h-4" />
                  Re-Run Bitemporal Replay
                </button>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-white/80 border border-slate-200 text-xs text-slate-700">
                {selectedAlert.summary}
              </div>
            </div>

            {/* Impact Replay Result */}
            {replayResult && (
              <div className="space-y-4 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Bitemporal Ledger Simulation Output
                </h4>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Baseline Tax Expense</span>
                    <div className="text-lg font-black text-slate-900 mt-1 font-mono">
                      ${(replayResult.baselineExpenseUSD / 1000).toFixed(0)}k
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Simulated Expense</span>
                    <div className="text-lg font-black text-indigo-700 mt-1 font-mono">
                      ${(replayResult.simulatedExpenseUSD / 1000).toFixed(0)}k
                    </div>
                  </div>

                  <div className={`p-3.5 rounded-xl border shadow-sm ${
                    replayResult.varianceUSD > 0 ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'
                  }`}>
                    <span className="text-[10px] font-bold uppercase text-slate-500">P&L Variance</span>
                    <div className={`text-lg font-black mt-1 font-mono flex items-center gap-1 ${
                      replayResult.varianceUSD > 0 ? 'text-rose-700' : 'text-emerald-700'
                    }`}>
                      {replayResult.varianceUSD > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {replayResult.varianceUSD > 0 ? '+' : '-'}${Math.abs(replayResult.varianceUSD / 1000).toFixed(1)}k
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 space-y-1">
                  <span className="font-bold">Recommendation:</span>
                  <p>{replayResult.recommendedAction}</p>
                  <p className="text-[11px] text-sky-700 font-mono">
                    Scanned {replayResult.affectedTransactionCount} ledger entries across {selectedAlert.affectedAccounts.join(', ')}.
                  </p>
                </div>

                {/* Transition Journal Entry Card */}
                <div className="p-4 rounded-xl bg-white/90 border border-slate-200 shadow-sm space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-900">Computed Transition Journal (Asc 250 / Ind AS 8)</span>
                    <span className="text-[10px] text-slate-500 font-mono">Status: Ready to Post</span>
                  </div>

                  <div className="font-mono text-xs text-slate-800 space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div className="flex justify-between">
                      <span>DR: {replayResult.journalAdjustment.debitAccount}</span>
                      <span className="font-bold">${replayResult.journalAdjustment.amountUSD.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>&nbsp;&nbsp;&nbsp;&nbsp;CR: {replayResult.journalAdjustment.creditAccount}</span>
                      <span className="font-bold">${replayResult.journalAdjustment.amountUSD.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setJournalCommitted(true)}
                      disabled={journalCommitted}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 ${
                        journalCommitted
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow'
                      }`}
                    >
                      {journalCommitted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Committed to Shadow Ledger
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet className="w-4 h-4" />
                          Commit to Parallel Book
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
