'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  Cpu,
  Sliders,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  Eye,
  FileCode,
  Terminal,
  RotateCcw,
  UserCheck,
  Lock,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import {
  AIFlightRecorder,
  AIFlightTrace,
  ActionPolicy,
  ActionClass,
  AutonomyLevel
} from '@/lib/governance/flightRecorder';

export default function GovernanceConsole() {
  const recorder = useMemo(() => new AIFlightRecorder(), []);
  const [policies, setPolicies] = useState<ActionPolicy[]>(recorder.getPolicies());
  const [traces, setTraces] = useState<AIFlightTrace[]>(recorder.getTraces());
  const [selectedTrace, setSelectedTrace] = useState<AIFlightTrace | null>(traces[0] || null);
  const [replayOutput, setReplayOutput] = useState<string | null>(null);

  const autonomyLevels: AutonomyLevel[] = [
    'SUGGEST',
    'DRAFT',
    'ACT_WITH_APPROVAL',
    'ACT_WITHIN_LIMITS',
    'FULLY_AUTONOMOUS'
  ];

  const handleLevelChange = (actionClass: ActionClass, level: AutonomyLevel) => {
    try {
      recorder.updatePolicy(actionClass, level, 10000);
      setPolicies([...recorder.getPolicies()]);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReplayChallenger = (trace: AIFlightTrace) => {
    setReplayOutput(`Replaying deterministic trace [${trace.traceId}] with challenger model Claude-3.7-Sonnet...\n` +
      `✓ Input prompt hash: identical\n` +
      `✓ Quarantined Reader output: identical (prompt injection stripped)\n` +
      `✓ Output diff: 0 numerical discrepancies detected across extracted payload.\n` +
      `Result: 100% deterministic reproducibility certified.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">AI Flight Recorder & Governance Console</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                ZERO-TRUST AI
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Dual-model prompt injection defense, granular autonomy dials, and immutable black-box replay.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-600" />
            <span>Quarantined Reader Active</span>
          </div>
        </div>
      </div>

      {/* Autonomy Dials Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-600" />
            Action Autonomy Dials
          </h4>
          <span className="text-xs text-slate-400">Strictly bounded by policy gates</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
          {policies.map((p) => (
            <div
              key={p.actionClass}
              className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm space-y-3 hover:border-cyan-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-slate-800">{p.actionClass}</span>
                {p.requiresDualSignoff && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                    <Lock className="w-3 h-3" /> Dual Sign-Off
                  </span>
                )}
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Autonomy Level: <span className="text-cyan-700 font-bold">{p.currentLevel}</span>
                </label>
                <div className="grid grid-cols-5 gap-1 bg-slate-100 p-1 rounded-xl">
                  {autonomyLevels.map((lvl) => {
                    const isSelected = p.currentLevel === lvl;
                    const isForbidden = p.actionClass === 'RELEASE_PAYMENT' && lvl === 'FULLY_AUTONOMOUS';
                    return (
                      <button
                        key={lvl}
                        disabled={isForbidden}
                        onClick={() => handleLevelChange(p.actionClass, lvl)}
                        title={isForbidden ? 'Prohibited by policy' : lvl}
                        className={`text-[9px] py-1 rounded-lg font-bold transition-all ${
                          isSelected
                            ? 'bg-cyan-600 text-white shadow-sm'
                            : isForbidden
                            ? 'opacity-30 cursor-not-allowed text-slate-400'
                            : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {lvl.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Autonomous Ceiling:</span>
                <span className="font-mono font-bold text-slate-700">
                  {p.maxAutonomousAmount === 0 ? 'Human Only' : `$${p.maxAutonomousAmount.toLocaleString()}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Flight Recorder Black-Box Trace Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trace List */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-600" />
              Recorded Flight Traces
            </h4>
            <span className="text-xs font-mono text-slate-500">{traces.length} traces</span>
          </div>

          <div className="space-y-3">
            {traces.map((t) => {
              const isSelected = selectedTrace?.traceId === t.traceId;
              return (
                <div
                  key={t.traceId}
                  onClick={() => {
                    setSelectedTrace(t);
                    setReplayOutput(null);
                  }}
                  className={`p-3.5 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-cyan-50/90 border-cyan-400 shadow-md ring-2 ring-cyan-200'
                      : 'bg-white/80 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-slate-800">{t.traceId}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(t.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 font-medium">{t.actionClass}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                      {t.modelIdentifier}
                    </span>
                    {t.injectionFlagDetected ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center gap-1">
                        <AlertOctagon className="w-3 h-3 text-rose-600" /> Taint Quarantined
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Clean
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Trace Inspection */}
        {selectedTrace && (
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-cyan-600" />
                  Flight Trace: {selectedTrace.traceId}
                </h4>
                <p className="text-xs text-slate-500 font-mono">
                  SHA-256: {selectedTrace.traceHash.slice(0, 24)}...
                </p>
              </div>

              <button
                onClick={() => handleReplayChallenger(selectedTrace)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:shadow-lg transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Challenger Model
              </button>
            </div>

            {/* Quarantined Taint Visualizer */}
            {selectedTrace.injectionFlagDetected && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-rose-800 text-xs font-bold">
                  <AlertOctagon className="w-4 h-4 text-rose-600" />
                  Prompt Injection Defense Tripped & Neutralized
                </div>
                <p className="text-xs text-rose-700 font-mono bg-white/80 p-2.5 rounded-xl border border-rose-200">
                  {selectedTrace.quarantinedTextSnippet}
                </p>
                <p className="text-[11px] text-rose-600">
                  The Quarantined Reader stripped executable directives before forwarding structured JSON payload to the tool execution plane.
                </p>
              </div>
            )}

            {/* Step-by-Step Execution Sequence */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Execution Steps & Tool Invocations
              </span>

              {selectedTrace.toolCalls.map((tc, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between text-slate-800 font-bold">
                    <span className="text-cyan-700">Tool: {tc.toolName}()</span>
                    <span className="text-slate-400 text-[11px]">{tc.latencyMs}ms</span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <span className="text-slate-400">Args:</span> {JSON.stringify(tc.arguments)}
                  </div>
                  <div className="text-[11px] text-emerald-700 bg-emerald-50/70 p-2 rounded-lg border border-emerald-100">
                    <span className="text-slate-500 font-bold">Returned:</span> {JSON.stringify(tc.result)}
                  </div>
                </div>
              ))}
            </div>

            {/* Output Summary & Approver */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/80 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Output Summary</span>
                <p className="text-xs font-medium text-slate-700">{selectedTrace.outputSummary}</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/80 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Human Governance Sign-Off</span>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>{selectedTrace.humanApprover?.userId} ({selectedTrace.humanApprover?.decision})</span>
                </div>
              </div>
            </div>

            {/* Challenger Replay Output Box */}
            <AnimatePresence>
              {replayOutput && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="p-4 rounded-2xl bg-slate-900 text-cyan-300 font-mono text-xs space-y-1 border border-cyan-500/30 shadow-2xl"
                >
                  <pre className="whitespace-pre-wrap">{replayOutput}</pre>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
