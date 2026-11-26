'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Sparkles,
  ShieldCheck,
  Lock,
  ArrowRight,
  Flame,
  FileCheck,
  Zap,
  TrendingUp
} from 'lucide-react';
import {
  CloseOrchestrator,
  CloseTask,
  AutomatedAccrualProposal,
  CloseCertificate,
  TaskStatus
} from '@/lib/close/closeOrchestrator';

export default function CloseCockpit() {
  const orchestrator = useMemo(() => new CloseOrchestrator(), []);
  const [tasks, setTasks] = useState<CloseTask[]>(() => orchestrator.getTasks());
  const [accruals, setAccruals] = useState<AutomatedAccrualProposal[]>(() => orchestrator.getAccruals());
  const [periodState, setPeriodState] = useState(orchestrator.getPeriodState());
  const [certificate, setCertificate] = useState<CloseCertificate | null>(null);

  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);
  const criticalPathTasks = tasks.filter(t => t.isOnCriticalPath);

  const handleToggleTask = (taskId: string, currentStatus: TaskStatus) => {
    const nextStatus: TaskStatus = currentStatus === 'COMPLETED' ? 'READY' : 'COMPLETED';
    orchestrator.advanceTask(taskId, nextStatus);
    setTasks([...orchestrator.getTasks()]);
  };

  const handleApproveAccrual = (accId: string) => {
    setAccruals(prev =>
      prev.map(a => (a.id === accId ? { ...a, status: 'POSTED_AS_SOFT' } : a))
    );
  };

  const handleHardClose = () => {
    const cert = orchestrator.lockPeriodHardClose();
    setPeriodState(orchestrator.getPeriodState());
    setCertificate(cert);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Continuous Close Orchestrator</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">
                DAG CRITICAL PATH
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Automated nightly soft-close, automated accrual proposals, and real-time dependency bottleneck tracking.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-mono font-bold">
            Period: 2026-Q3 ({periodState})
          </span>
          {periodState !== 'HARD_CLOSED' ? (
            <button
              onClick={handleHardClose}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Hard Close
            </button>
          ) : (
            <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Locked & Attested
            </span>
          )}
        </div>
      </div>

      {/* Progress & Critical Path Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Close Health & Completion</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">{progressPct}%</div>
          <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-teal-500 to-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{completedCount} of {tasks.length} tasks signed off</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Projected Close Duration</div>
          <div className="text-3xl font-black text-teal-600 mt-2 font-mono">Day 2.5</div>
          <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>4.5 days faster than legacy ERPs</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasks on Critical Path</div>
          <div className="text-3xl font-black text-amber-600 mt-2 font-mono">{criticalPathTasks.length}</div>
          <div className="text-[11px] text-amber-600 mt-1">Zero-slack bottleneck tasks</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Nightly Auto-Accruals</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">
            ${accruals.reduce((acc, a) => acc + a.amount, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{accruals.length} machine-drafted proposals</div>
        </div>
      </div>

      {/* Close Tasks DAG Gantt / Swimlane */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-600" />
              Close Dependency Graph & Critical Path
            </h4>
            <p className="text-xs text-slate-500">Longest path analysis determines the exact critical path tasks holding up group close</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2.5 py-1 rounded-lg">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> Critical Path
            </span>
            <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              Slack Hours &gt; 0
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {tasks.map((t) => (
            <div
              key={t.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                t.status === 'COMPLETED'
                  ? 'bg-slate-50/70 border-slate-200 opacity-80'
                  : t.isOnCriticalPath
                  ? 'bg-amber-50/80 border-amber-300 shadow-sm'
                  : 'bg-white/80 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleToggleTask(t.id, t.status)}
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                    t.status === 'COMPLETED'
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'border-2 border-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {t.status === 'COMPLETED' && <CheckCircle2 className="w-4 h-4" />}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{t.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">({t.id})</span>
                    {t.isOnCriticalPath && (
                      <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        CRITICAL PATH
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                    <span>Owner: {t.owner}</span>
                    <span>•</span>
                    <span>Duration: {t.estimatedHours}h</span>
                    <span>•</span>
                    <span>Slack: {t.slackHours}h</span>
                    {t.dependencies.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="font-mono">Depends on: {t.dependencies.join(', ')}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                  t.status === 'COMPLETED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : t.status === 'IN_PROGRESS'
                    ? 'bg-blue-100 text-blue-800 animate-pulse'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Automated Nightly Accrual Proposals */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-600" />
              Machine-Drafted Accrual Proposals (Continuous Soft-Close)
            </h4>
            <p className="text-xs text-slate-500">
              Proposals synthesized nightly from PO commitments, goods receipts, and contract recurring schedules
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">Confidence Bounded</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {accruals.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3 hover:border-emerald-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{a.vendorName}</span>
                <span className="text-xs font-mono font-bold text-slate-900">${a.amount.toLocaleString()}</span>
              </div>

              <div className="text-[11px] text-slate-500 font-mono">
                <div>Account: {a.accountCode}</div>
                <div>Evidence: {a.evidenceSource.replace(/_/g, ' ')}</div>
                <div className="text-emerald-700 font-bold mt-1">Confidence Score: {(a.confidence * 100).toFixed(0)}%</div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  a.status === 'POSTED_AS_SOFT' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {a.status}
                </span>

                {a.status === 'PENDING_REVIEW' && (
                  <button
                    onClick={() => handleApproveAccrual(a.id)}
                    className="px-3 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 shadow-sm transition-all"
                  >
                    Post as Soft Entry
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Close Certificate Modal */}
      <AnimatePresence>
        {certificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-lg p-6 rounded-3xl border border-white/80 bg-white/95 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Period Hard-Close Certificate</h4>
                  <p className="text-xs text-slate-500">Cryptographically signed immutable close attestation</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono">
                <div>Period: <span className="font-bold text-slate-800">{certificate.period}</span></div>
                <div>Entity: <span className="font-bold text-slate-800">{certificate.legalEntity}</span></div>
                <div>Closed At: <span className="font-bold text-slate-800">{certificate.closedAt}</span></div>
                <div>Signatory: <span className="font-bold text-slate-800">{certificate.closedBy}</span></div>
                <div>Tasks Completed: <span className="font-bold text-slate-800">{certificate.totalTasksCompleted}</span></div>
                <div>Accruals Posted: <span className="font-bold text-slate-800">{certificate.totalAccrualsPosted}</span></div>
                <div className="pt-2 border-t border-slate-200 text-[10px] text-slate-500 break-all">
                  SHA-256 Attestation Hash: {certificate.certificateHash}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setCertificate(null)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                >
                  Dismiss & Return
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
