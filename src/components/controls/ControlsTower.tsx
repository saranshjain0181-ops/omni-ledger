'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  AlertTriangle,
  Lock,
  Unlock,
  Users,
  Bot,
  Flame,
  CheckCircle2,
  FileCheck2,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ControlsEngine,
  InternalControl,
  SoDConflict,
  BreakGlassRequest
} from '@/lib/controls/controlsEngine';

export default function ControlsTower() {
  const engine = useMemo(() => new ControlsEngine(), []);
  const [controls] = useState<InternalControl[]>(() => engine.getControls());
  const [sodConflicts] = useState<SoDConflict[]>(() => engine.getSoDConflicts());
  const [breakGlassLogs, setBreakGlassLogs] = useState<BreakGlassRequest[]>(() => engine.getBreakGlassLogs());
  const [showBreakGlassModal, setShowBreakGlassModal] = useState(false);
  const [justification, setJustification] = useState('');

  const handleRequestBreakGlass = () => {
    if (!justification.trim()) {
      alert('A valid business justification is required for emergency privilege elevation.');
      return;
    }
    engine.requestBreakGlass('usr-controller-dev', 'TREASURY_SUPER_ADMIN', justification);
    setBreakGlassLogs([...engine.getBreakGlassLogs()]);
    setShowBreakGlassModal(false);
    setJustification('');
  };

  const totalTested = controls.reduce((acc, c) => acc + c.populationTested, 0);
  const totalExceptions = controls.reduce((acc, c) => acc + c.exceptionsCount, 0);
  const overallPassRate = totalTested ? (((totalTested - totalExceptions) / totalTested) * 100).toFixed(2) : '100';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Continuous Controls & SoD Guardian</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                100% POPULATION TESTING
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Real-time transaction compliance against SOX 404, COSO, and Indian IFC frameworks with AI Segregation of Duties.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowBreakGlassModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-2 transition-all"
        >
          <Flame className="w-4 h-4 text-amber-200" />
          Request Break-Glass Access
        </button>
      </div>

      {/* Aggregate Health Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overall Controls Pass Rate</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">{overallPassRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">Tested on 100% of event stream (Zero sample bias)</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transactions Evaluated</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">{totalTested.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Across 4 enterprise bounded contexts</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active SoD Toxic Combinations</div>
          <div className="text-3xl font-black text-rose-600 mt-2 font-mono">
            {sodConflicts.filter(s => s.conflictedPrincipals.length > 0).length}
          </div>
          <div className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
            <span>Mitigating controls strictly enforced</span>
          </div>
        </div>
      </div>

      {/* Controls Heat Grid */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
            Continuous Internal Controls Registry
          </h4>
          <span className="text-xs font-mono text-slate-500">{controls.length} active controls</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Control ID & Name</th>
                <th className="py-2.5 px-3">Framework</th>
                <th className="py-2.5 px-3">Enforcement</th>
                <th className="py-2.5 px-3 text-right">Population</th>
                <th className="py-2.5 px-3 text-right">Exceptions</th>
                <th className="py-2.5 px-3 text-right">Pass Rate</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {controls.map((c) => (
                <tr key={c.controlId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{c.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{c.controlId} · {c.process}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                      {c.framework}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.enforcementMode === 'PREVENTIVE'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}>
                      {c.enforcementMode}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-700">{c.populationTested.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-mono text-rose-600 font-bold">{c.exceptionsCount}</td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-600 font-bold">{c.passRatePct}%</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Segregation of Duties Matrix (Humans + AI Agents) */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              Segregation of Duties (SoD) & Toxic Combinations
            </h4>
            <p className="text-xs text-slate-500">
              Evaluates effective permission conflicts across human employees and autonomous AI agents
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">Policy-as-Code Graph</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {sodConflicts.map((sod) => {
            const hasConflict = sod.conflictedPrincipals.length > 0;
            return (
              <div
                key={sod.ruleId}
                className={`p-4 rounded-2xl border transition-all ${
                  hasConflict
                    ? 'bg-amber-50/70 border-amber-300 shadow-sm'
                    : 'bg-white/80 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500">{sod.ruleId}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    sod.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {sod.severity}
                  </span>
                </div>

                <h5 className="text-xs font-bold text-slate-800 mt-2">{sod.title}</h5>

                <div className="p-2 rounded-xl bg-white/90 border border-slate-200 text-[10px] font-mono text-slate-600 mt-2 space-y-1">
                  <div>Conflict: <span className="text-rose-600 font-bold">{sod.dutyA}</span></div>
                  <div>Collides With: <span className="text-rose-600 font-bold">{sod.dutyB}</span></div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/80">
                  {hasConflict ? (
                    sod.conflictedPrincipals.map((cp, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                          {cp.type === 'AI_AGENT' ? <Bot className="w-3.5 h-3.5 text-cyan-600" /> : <Users className="w-3.5 h-3.5 text-indigo-600" />}
                          <span>{cp.principalName}</span>
                        </div>
                        {cp.mitigatingControl && (
                          <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium">
                            Mitigation: {cp.mitigatingControl}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Zero Conflicts Detected</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Break-Glass Modal */}
      <AnimatePresence>
        {showBreakGlassModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-lg p-6 rounded-3xl border border-white/80 bg-white/95 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Emergency Break-Glass Privilege Elevation</h4>
                  <p className="text-xs text-slate-500">Grants ephemeral 60-minute emergency bypass with full audit recording</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Mandatory Business Justification</label>
                <textarea
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Explain why standard segregation of duties approvals cannot be obtained in this window..."
                  className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-rose-400 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowBreakGlassModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestBreakGlass}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow-md"
                >
                  Confirm Elevation
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
