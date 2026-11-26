'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch,
  GitMerge,
  GitFork,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Plus,
  Play,
  Layers,
  ShieldCheck
} from 'lucide-react';
import {
  ScenarioBranchingEngine,
  ScenarioBranch,
  ScenarioIntervention,
  InterventionType
} from '@/lib/scenarios/scenarioBranching';

export default function ScenarioBranchView() {
  const engine = useMemo(() => new ScenarioBranchingEngine(), []);
  const [branches, setBranches] = useState<ScenarioBranch[]>(() => engine.getBranches());
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.branchId || '');
  const [showNewForkModal, setShowNewForkModal] = useState(false);
  const [newForkName, setNewForkName] = useState('');
  const [promotedMessage, setPromotedMessage] = useState<string | null>(null);

  const trunkRunway = engine.getTrunkRunway();
  const selectedBranch = branches.find(b => b.branchId === selectedBranchId) || branches[0];

  const handleCreateFork = () => {
    if (!newForkName.trim()) return;
    const b = engine.createFork(newForkName, 'executive-user@omni.internal');
    setBranches([...engine.getBranches()]);
    setSelectedBranchId(b.branchId);
    setNewForkName('');
    setShowNewForkModal(false);
  };

  const handlePromote = (branchId: string) => {
    const commands = engine.promoteToPlan(branchId);
    setBranches([...engine.getBranches()]);
    setPromotedMessage(`Scenario successfully promoted! ${commands.length} structured interventions converted directly into ERP requisitions.`);
    setTimeout(() => setPromotedMessage(null), 6000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-md">
            <GitBranch className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Ledger Forks & Scenario Branches ("Parallel Books")</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                GIT FOR FINANCIAL STATE
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Branch the company copy-on-write, test structured interventions, compare runway deltas, and merge to plan without re-keying.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewForkModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all"
        >
          <GitFork className="w-4 h-4" />
          Fork Scenario Branch
        </button>
      </div>

      {/* Promoted Success Message */}
      <AnimatePresence>
        {promotedMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-xl flex items-center gap-3 text-emerald-800 text-xs font-semibold shadow-md"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{promotedMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Branch Ribbon & Trunk Delta Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trunk Baseline Runway</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">{trunkRunway} Months</div>
          <div className="text-[11px] text-slate-500 mt-1">Status Quo Base Forecast</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Branch Runway</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">
            {selectedBranch.projectedRunwayMonths} Months
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span className={selectedBranch.trunkRunwayDeltaMonths >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
              {selectedBranch.trunkRunwayDeltaMonths >= 0 ? '+' : ''}{selectedBranch.trunkRunwayDeltaMonths} mos vs. Trunk
            </span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ARR Impact Delta</div>
          <div className="text-3xl font-black text-teal-600 mt-2 font-mono">
            +${(selectedBranch.interventions.reduce((sum, i) => sum + i.impactSummary.annualARRDelta, 0) / 1000000).toFixed(2)}M
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Projected Annual Recurring Run-Rate</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Structured Interventions</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">{selectedBranch.interventions.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Typed financial decisions modeled</div>
        </div>
      </div>

      {/* Branch Selector Tabs */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-slate-400 font-bold mr-2 uppercase tracking-wider">Scenario Branches:</span>
        {branches.map((b) => (
          <button
            key={b.branchId}
            onClick={() => setSelectedBranchId(b.branchId)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 border ${
              selectedBranchId === b.branchId
                ? 'bg-white shadow-md border-emerald-400 text-slate-800 ring-2 ring-emerald-200'
                : 'bg-white/60 border-slate-200 text-slate-600 hover:bg-white'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
            <span>{b.name}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 font-mono">
              {b.status}
            </span>
          </button>
        ))}
      </div>

      {/* Selected Branch Detail & Interventions List */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
          <div>
            <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-emerald-600" />
              {selectedBranch.name}
            </h4>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Forked at Bitemporal: {selectedBranch.forkBitemporalCoordinate.validAt} · Author: {selectedBranch.author}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedBranch.status === 'ACTIVE' ? (
              <button
                onClick={() => handlePromote(selectedBranch.branchId)}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all"
              >
                <GitMerge className="w-4 h-4" />
                Promote to Operating Plan
              </button>
            ) : (
              <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Merged into Live Trunk
              </span>
            )}
          </div>
        </div>

        {/* Interventions Stack */}
        <div className="space-y-3 pt-1">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Interventions in this Scenario
          </span>

          {selectedBranch.interventions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
              No interventions added yet. Add a hiring wave, price change, or debt draw to model financial divergence.
            </div>
          ) : (
            selectedBranch.interventions.map((inv) => (
              <div
                key={inv.id}
                className="p-4 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-2 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                      {inv.type}
                    </span>
                    <span className="text-xs font-bold text-slate-800">{inv.title}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">Effective: {inv.effectiveDate}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-500">Monthly Cash Delta:</span>
                    <span className={`font-bold ${inv.impactSummary.monthlyCashDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {inv.impactSummary.monthlyCashDelta >= 0 ? '+' : ''}${inv.impactSummary.monthlyCashDelta.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-500">ARR Delta:</span>
                    <span className="font-bold text-teal-600">
                      +${inv.impactSummary.annualARRDelta.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-500">Headcount Impact:</span>
                    <span className="font-bold text-slate-800">
                      +{inv.impactSummary.headcountDelta} FTEs
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Fork Modal */}
      <AnimatePresence>
        {showNewForkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-md p-6 rounded-3xl border border-white/80 bg-white/95 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <GitFork className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Fork New Financial Branch</h4>
                  <p className="text-xs text-slate-500">Creates an isolated copy-on-write branch from live trunk</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Scenario Branch Name</label>
                <input
                  type="text"
                  value={newForkName}
                  onChange={(e) => setNewForkName(e.target.value)}
                  placeholder="e.g. Scenario C: EU Expansion + Series B Round"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-400 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowNewForkModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateFork}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-md"
                >
                  Create Fork
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
