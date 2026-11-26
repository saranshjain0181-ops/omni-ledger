'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Tv2, 
  Mic, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  FileText, 
  ShieldCheck, 
  GitFork, 
  Plus, 
  Volume2,
  Users2
} from 'lucide-react';
import { BoardroomEngine, BoardroomClaim, DecisionRecord } from '@/lib/boardroom/boardroomMode';

export default function BoardroomView() {
  const [engine] = useState(() => new BoardroomEngine());
  const [claims, setClaims] = useState<BoardroomClaim[]>(() => engine.getClaims());
  const [decisions, setDecisions] = useState<DecisionRecord[]>(() => engine.getDecisions());
  const [activeTab, setActiveTab] = useState<'stream' | 'decisions' | 'new_decision'>('stream');

  // New Decision Form State
  const [resTitle, setResTitle] = useState('');
  const [resImpact, setResImpact] = useState(1500000);
  const [resCategory, setResCategory] = useState<DecisionRecord['category']>('BUDGET_AUTHORIZATION');

  // Simulate incoming speech transcript
  const handleSimulateTranscript = () => {
    const speaker = 'Elena Rostova (Audit Committee Chair)';
    const statement = 'Our trailing twelve month operating cash burn is running at $420k per month.';
    engine.addClaim(speaker, statement);
    setClaims([...engine.getClaims()]);
  };

  const handleCreateDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;

    engine.recordDecision(resTitle, resCategory, resImpact, [
      'Sarah Jenkins (CEO)',
      'Marcus Vance (VP Sales)',
      'Elena Rostova (Audit Chair)'
    ]);

    setDecisions([...engine.getDecisions()]);
    setResTitle('');
    setActiveTab('decisions');
  };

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
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-rose-500 to-indigo-600 text-white shadow-md">
                <Tv2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-950 via-indigo-900 to-slate-800">
                  Boardroom Mode: Meeting-to-Ledger
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 9 · Real-Time Speech Claim Cross-Examination · Contradiction Gate · Binding Resolutions
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulateTranscript}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-rose-500 text-white shadow-sm hover:bg-rose-600 transition-all flex items-center gap-1.5"
            >
              <Mic className="w-3.5 h-3.5 animate-pulse" />
              Simulate Live Claim
            </button>
            <button
              onClick={() => setActiveTab('stream')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'stream'
                  ? 'bg-gradient-to-r from-rose-500 to-indigo-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Claims Feed ({claims.length})
            </button>
            <button
              onClick={() => setActiveTab('decisions')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'decisions'
                  ? 'bg-gradient-to-r from-rose-500 to-indigo-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Resolutions ({decisions.length})
            </button>
            <button
              onClick={() => setActiveTab('new_decision')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1 ${
                activeTab === 'new_decision'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Ratify Decision
            </button>
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Asserted Verbal Claims</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {claims.length} <span className="text-xs font-medium text-slate-500">Statements</span>
            </div>
            <div className="text-[11px] text-sky-600 font-semibold mt-0.5">
              Live speech-to-text pipeline
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Contradictions Detected</span>
            <div className="text-2xl font-black text-rose-600 mt-1">
              {claims.filter(c => c.status === 'CONTRADICTED').length}
            </div>
            <div className="text-[11px] text-rose-600 font-semibold mt-0.5">
              Flagged before board vote
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Confirmed Truth Rate</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {Math.round((claims.filter(c => c.status === 'CONFIRMED').length / claims.length) * 100)}%
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Verified against Semantic Metrics
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Ratified Resolutions</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              {decisions.length}
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Directly linked to Parallel Books
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Tab Panels */}
      {activeTab === 'stream' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-4"
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-rose-600 animate-pulse" />
              Live Executive Claims & Real-Time Ledger Verification
            </h3>
            <span className="text-[11px] text-slate-500 font-semibold bg-white/80 px-3 py-1 rounded-full border">
              Semantic Layer Integration Active
            </span>
          </div>

          <div className="space-y-4">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className={`p-5 rounded-xl border transition-all ${
                  claim.status === 'CONTRADICTED'
                    ? 'bg-rose-50/70 border-rose-300 ring-1 ring-rose-400'
                    : claim.status === 'CONFIRMED'
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : 'bg-amber-50/70 border-amber-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{claim.speaker}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{claim.timestamp}</span>
                  </div>

                  <span
                    className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase flex items-center gap-1 ${
                      claim.status === 'CONTRADICTED'
                        ? 'bg-rose-200 text-rose-900'
                        : claim.status === 'CONFIRMED'
                        ? 'bg-emerald-200 text-emerald-900'
                        : 'bg-amber-200 text-amber-900'
                    }`}
                  >
                    {claim.status === 'CONTRADICTED' && <XCircle className="w-3.5 h-3.5 text-rose-700" />}
                    {claim.status === 'CONFIRMED' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                    {claim.status === 'DISPUTED' && <AlertCircle className="w-3.5 h-3.5 text-amber-700" />}
                    {claim.status}
                  </span>
                </div>

                <div className="mt-3 p-3 rounded-lg bg-white/80 border border-white/90 text-xs italic text-slate-800">
                  &ldquo;{claim.statement}&rdquo;
                </div>

                {/* Ground Truth Comparator Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-white/60 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Verbal Assertion</span>
                    <div className="font-bold text-slate-900 mt-0.5">{claim.assertedValue}</div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white/60 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Ground Truth (Ledger / Metric)</span>
                    <div className="font-bold text-indigo-700 mt-0.5">{claim.groundTruthValue}</div>
                  </div>
                </div>

                <div className="mt-2 text-[11px] font-semibold text-slate-600">
                  <span className="text-slate-400">Analysis: </span>
                  {claim.varianceNote}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === 'decisions' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-4"
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Ratified Board Resolutions & Scenario Fork Commitments
            </h3>
            <span className="text-xs text-slate-500">Immutable Cryptographic Audit Trail</span>
          </div>

          <div className="space-y-4">
            {decisions.map((dec) => (
              <div
                key={dec.id}
                className="p-5 rounded-xl bg-white/80 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                      {dec.category.replace('_', ' ')}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{dec.resolutionTitle}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">{dec.id} · {dec.timestamp}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Authorized Amount</span>
                    <div className="text-base font-black text-indigo-900 font-mono">
                      ${dec.monetaryImpactUSD.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-2">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Users2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Signatories: {dec.approvedBy.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-indigo-600">
                    <GitFork className="w-3.5 h-3.5" />
                    <span>Branch: {dec.linkedScenarioBranchId}</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  Hash Seal: {dec.governanceHash}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === 'new_decision' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-xl mx-auto w-full rounded-2xl p-6 backdrop-blur-xl bg-white/80 border border-white/70 shadow-xl"
        >
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Ratify Binding Board Decision</h3>
          </div>

          <form onSubmit={handleCreateDecision} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Resolution Title</label>
              <input
                type="text"
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="e.g. Authorize Q1 Expansion of London Hub"
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Category</label>
                <select
                  value={resCategory}
                  onChange={(e) => setResCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                >
                  <option value="BUDGET_AUTHORIZATION">BUDGET AUTHORIZATION</option>
                  <option value="CAPEX_EXPANSION">CAPEX EXPANSION</option>
                  <option value="DIVIDEND_POLICY">DIVIDEND POLICY</option>
                  <option value="SHARE_REPURCHASE">SHARE REPURCHASE</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Impact Amount (USD)</label>
                <input
                  type="number"
                  value={resImpact}
                  onChange={(e) => setResImpact(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white font-mono"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
              Ratifying this decision will spawn an automated Scenario Branch in Feature 2 and lock an immutable SHA-256 seal signed by quorum.
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('decisions')}
                className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md hover:shadow-lg transition-all"
              >
                Ratify & Seal Resolution
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
}
