'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileCheck,
  Percent,
  Layers,
  ArrowRight,
  TrendingUp,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  Sliders,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import {
  RevenueStudioEngine,
  CustomerContract,
  PerformanceObligation,
  ModificationSimulation
} from '@/lib/revenue/revenueStudio';

export default function RevenueStudio() {
  const engine = useMemo(() => new RevenueStudioEngine(), []);
  const [contracts] = useState<CustomerContract[]>(() => engine.getContracts());
  const [selectedContract, setSelectedContract] = useState<CustomerContract>(contracts[0]);

  // Modification Wizard State
  const [isDistinct, setIsDistinct] = useState(true);
  const [isAtSSP, setIsAtSSP] = useState(false);
  const [addedValue, setAddedValue] = useState(50000);

  const simulation: ModificationSimulation = useMemo(() => {
    return engine.evaluateContractModification(
      selectedContract,
      isDistinct,
      isAtSSP,
      addedValue
    );
  }, [engine, selectedContract, isDistinct, isAtSSP, addedValue]);

  const steps = [
    { num: 1, name: 'Identify Contract', status: 'COMPLETE' },
    { num: 2, name: 'Identify PBOs', status: 'COMPLETE' },
    { num: 3, name: 'Determine Price', status: 'COMPLETE' },
    { num: 4, name: 'Allocate via SSP', status: 'COMPLETE' },
    { num: 5, name: 'Recognize Revenue', status: 'IN_PROGRESS' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white shadow-md">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Revenue Recognition Studio (ASC 606 / IFRS 15)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                5-STEP MODEL
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Contract obligation decomposition, observable standalone selling price (SSP) allocation, and modification advisor.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 px-3.5 py-1.5 rounded-xl border border-amber-200 text-amber-900 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>ASC 606 / IFRS 15 Audit Compliant</span>
        </div>
      </div>

      {/* 5-Step Stepper Visualizer */}
      <div className="glass-panel p-5 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {steps.map((st) => (
            <div
              key={st.num}
              className={`p-3.5 rounded-2xl border transition-all ${
                st.status === 'COMPLETE'
                  ? 'bg-emerald-50/80 border-emerald-200'
                  : 'bg-blue-50/80 border-blue-300 shadow-sm ring-1 ring-blue-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold font-mono text-slate-400">Step {st.num}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                  st.status === 'COMPLETE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {st.status}
                </span>
              </div>
              <h5 className="text-xs font-bold text-slate-800 mt-1">{st.name}</h5>
            </div>
          ))}
        </div>
      </div>

      {/* Contract Details & Relative SSP Allocation Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Contract: {selectedContract.contractId} — {selectedContract.customerName}
            </h4>
            <p className="text-xs text-slate-500">
              Total Contract Price: <span className="font-bold text-slate-800">${selectedContract.totalContractValue.toLocaleString()}</span> (12.5% Bundle Discount applied across SSP)
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Recognized: ${selectedContract.obligations.reduce((acc, o) => acc + o.recognizedRevenue, 0).toLocaleString()}
            </span>
            <span className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
              Deferred: ${selectedContract.contractLiability.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Performance Obligation (PBO)</th>
                <th className="py-2.5 px-3">Pattern</th>
                <th className="py-2.5 px-3 text-right">Observable SSP</th>
                <th className="py-2.5 px-3 text-right">Allocated Price</th>
                <th className="py-2.5 px-3 text-right">Delivered</th>
                <th className="py-2.5 px-3 text-right">Recognized</th>
                <th className="py-2.5 px-3 text-right">Deferred</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedContract.obligations.map((pbo) => (
                <tr key={pbo.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{pbo.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{pbo.id} · {pbo.startDate} to {pbo.endDate}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[10px] text-slate-600">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold">{pbo.pattern}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-500">${pbo.observableSSP.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">${pbo.allocatedPrice.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-mono text-teal-600 font-bold">{pbo.deliveredPct}%</td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-600 font-bold">${pbo.recognizedRevenue.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-mono text-amber-600 font-bold">${pbo.deferredRevenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contract Modification Advisor Wizard */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-600" />
              Contract Modification Advisor Wizard
            </h4>
            <p className="text-xs text-slate-500">
              Assesses amendments to determine prospective treatment vs cumulative catch-up vs separate contract
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">ASC 606-10-25-12</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
          {/* Controls */}
          <div className="p-4 rounded-2xl bg-white/80 border border-slate-200 space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Are added goods/services distinct?</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsDistinct(true)}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    isDistinct ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Yes (Distinct)
                </button>
                <button
                  onClick={() => setIsDistinct(false)}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    !isDistinct ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  No (Bundled)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Does added price reflect Standalone Selling Price (SSP)?</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsAtSSP(true)}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    isAtSSP ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Yes (At SSP)
                </button>
                <button
                  onClick={() => setIsAtSSP(false)}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    !isAtSSP ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  No (Discounted)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Amendment Consideration ($)</label>
              <input
                type="number"
                value={addedValue}
                onChange={(e) => setAddedValue(parseFloat(e.target.value) || 0)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-slate-800"
              />
            </div>
          </div>

          {/* Simulation Output Card */}
          <div className="md:col-span-2 p-5 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Accounting Treatment Verdict</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-200 text-amber-900 border border-amber-300">
                {simulation.treatment.replace(/_/g, ' ')}
              </span>
            </div>

            <p className="text-xs text-amber-900/90 leading-relaxed font-medium">
              {simulation.explanation}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white/90 border border-amber-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Immediate Catch-Up Adjustment</div>
                <div className="text-lg font-bold text-slate-800 mt-1">
                  ${simulation.catchUpAdjustment.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/90 border border-amber-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">New Monthly Run-Rate</div>
                <div className="text-lg font-bold text-emerald-600 mt-1">
                  ${Math.round(simulation.newMonthlyRunRate).toLocaleString()}/mo
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
