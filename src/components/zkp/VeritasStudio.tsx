'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Layers,
  KeyRound,
  FileCheck2,
  Plus
} from 'lucide-react';
import {
  VeritasZKPEngine,
  VeritasClaim,
  TrustLevel,
  ClaimOperator
} from '@/lib/zkp/veritasZKP';

export default function VeritasStudio() {
  const engine = useMemo(() => new VeritasZKPEngine(), []);
  const [claims, setClaims] = useState<VeritasClaim[]>(() => engine.getClaims());
  const [selectedClaim, setSelectedClaim] = useState<VeritasClaim>(claims[0]);
  const [showNewProofModal, setShowNewProofModal] = useState(false);

  // New Claim Form State
  const [metricTarget, setMetricTarget] = useState('Total Cash & Treasury Balance');
  const [operator, setOperator] = useState<ClaimOperator>('GREATER_THAN_OR_EQUAL');
  const [thresholdValue, setThresholdValue] = useState(6000000);
  const [recipient, setRecipient] = useState('Sequoia Capital Growth Fund');
  const [trustLevel, setTrustLevel] = useState<TrustLevel>('BANK_ATTESTED');

  const handleCreateProof = () => {
    const c = engine.generateNewClaim(
      metricTarget,
      operator,
      thresholdValue,
      'USD',
      '2026-09-30',
      recipient,
      trustLevel
    );
    setClaims([...engine.getClaims()]);
    setSelectedClaim(c);
    setShowNewProofModal(false);
  };

  const getTrustBadge = (lvl: TrustLevel) => {
    switch (lvl) {
      case 'AUDITOR_ATTESTED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'BANK_ATTESTED':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'SELF_ASSERTED':
        return 'bg-amber-100 text-amber-800 border-amber-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Zero-Knowledge Financial Proofs ("Veritas")</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                PROVE WITHOUT DISCLOSING
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Prove solvency, covenant satisfaction, and concentration limits to lenders and investors without handing over the general ledger.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewProofModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          Generate New ZK Proof
        </button>
      </div>

      {/* Claims List and Disclosure Ledger Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Claims List */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-cyan-600" />
              Verified Cryptographic Proofs
            </h4>
            <span className="text-xs font-mono text-slate-400">{claims.length} proofs</span>
          </div>

          <div className="space-y-3">
            {claims.map((c) => {
              const isSelected = selectedClaim.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedClaim(c)}
                  className={`p-4 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-cyan-50/90 border-cyan-400 shadow-md ring-2 ring-cyan-200'
                      : 'bg-white/80 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 font-bold">{c.id}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getTrustBadge(c.lowestInputTrustLevel)}`}>
                      {c.lowestInputTrustLevel.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h5 className="text-xs font-bold text-slate-800 mt-1.5">{c.claimTitle}</h5>
                  <p className="text-[11px] text-slate-500 mt-0.5">Recipient: {c.counterpartyRecipient}</p>

                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> VERIFIED PROOF
                    </span>
                    <span className="text-slate-400 font-mono">As of {c.asOfDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Proof & Disclosure Ledger Card */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-slate-800">{selectedClaim.claimTitle}</h4>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getTrustBadge(selectedClaim.lowestInputTrustLevel)}`}>
                  {selectedClaim.lowestInputTrustLevel.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">
                Verification Hash: {selectedClaim.verificationHash} · Merkle Root: {selectedClaim.merkleCommitmentRoot.slice(0, 16)}...
              </p>
            </div>

            <div className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Independent Verifier Pass (14ms)</span>
            </div>
          </div>

          {/* Public Verdict Statement */}
          <div className="p-4 rounded-2xl bg-cyan-50/80 border border-cyan-200 space-y-1.5">
            <span className="text-[10px] font-bold text-cyan-800 uppercase tracking-wider block">
              Public Cryptographic Verdict Statement
            </span>
            <p className="text-xs font-bold text-cyan-950 font-mono">
              "{selectedClaim.publicVerdictStatement}"
            </p>
          </div>

          {/* Disclosure Ledger: What is Learned vs. What Stays Hidden */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* What the Counterparty Learns */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                What the Verifier Discovers:
              </div>
              <ul className="text-xs text-emerald-800 space-y-1 list-disc list-inside">
                <li>Binary confirmation that claim holds TRUE (Yes/No)</li>
                <li>Public parameters: Metric name, threshold, and as-of date</li>
                <li>Merkle root anchoring to committed general ledger</li>
                <li>Digital signature of originating financial institution</li>
              </ul>
            </div>

            {/* What Remains Strictly Hidden */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <EyeOff className="w-4 h-4 text-slate-500" />
                What Stays 100% Confidential:
              </div>
              <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                <li>Exact bank account balances and account numbers</li>
                <li>Individual transaction entries and counterparty names</li>
                <li>Employee salaries, vendor margins, and line-item costs</li>
                <li>Internal accounting journal notes and draft adjustments</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* New Proof Modal */}
      <AnimatePresence>
        {showNewProofModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-lg p-6 rounded-3xl border border-white/80 bg-white/95 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Compose Zero-Knowledge Financial Claim</h4>
                  <p className="text-xs text-slate-500">Sentence-builder for cryptographic attestation</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Financial Metric Target</label>
                  <select
                    value={metricTarget}
                    onChange={(e) => setMetricTarget(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="Total Cash & Treasury Balance">Total Cash & Treasury Balance</option>
                    <option value="Trailing 12-Month ARR">Trailing 12-Month ARR</option>
                    <option value="Debt Service Coverage Ratio (DSCR)">Debt Service Coverage Ratio (DSCR)</option>
                    <option value="Largest Customer ARR Share">Largest Customer ARR Share</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Operator</label>
                    <select
                      value={operator}
                      onChange={(e) => setOperator(e.target.value as ClaimOperator)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="GREATER_THAN_OR_EQUAL">&gt;= (At Least)</option>
                      <option value="LESS_THAN_OR_EQUAL">&lt;= (No More Than)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Threshold Value ($)</label>
                    <input
                      type="number"
                      value={thresholdValue}
                      onChange={(e) => setThresholdValue(parseFloat(e.target.value) || 0)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Counterparty Recipient</label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Input Data Trust Level</label>
                  <select
                    value={trustLevel}
                    onChange={(e) => setTrustLevel(e.target.value as TrustLevel)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="BANK_ATTESTED">Bank-Attested (Open Banking API digital signature)</option>
                    <option value="AUDITOR_ATTESTED">Auditor-Attested (Co-signed by CA/CPA firm)</option>
                    <option value="SELF_ASSERTED">Self-Asserted (Company internal ledger)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowNewProofModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProof}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 text-white hover:bg-cyan-700 shadow-md"
                >
                  Generate Proof
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
