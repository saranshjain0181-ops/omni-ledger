'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Sparkles, 
  PlusCircle, 
  PauseCircle, 
  PlayCircle, 
  Building2, 
  DollarSign, 
  Percent, 
  ShieldCheck,
  MapPin,
  Clock
} from 'lucide-react';
import { WorkforcePlanningEngine, PositionRecord } from '@/lib/workforce/workforcePlanning';

export default function WorkforcePlanningView() {
  const [engine] = useState(() => new WorkforcePlanningEngine());
  const [positions, setPositions] = useState<PositionRecord[]>(() => engine.getPositions());
  const [activeTab, setActiveTab] = useState<'positions' | 'departments' | 'add'>('positions');
  
  // New Position Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState<'ENGINEERING' | 'SALES' | 'PRODUCT' | 'FINANCE' | 'OPERATIONS'>('ENGINEERING');
  const [newLocation, setNewLocation] = useState<'SAN_FRANCISCO' | 'BANGALORE' | 'LONDON' | 'REMOTE'>('SAN_FRANCISCO');
  const [newSalary, setNewSalary] = useState(150000);
  const [newMultiplier, setNewMultiplier] = useState(1.25);
  const [newSBC, setNewSBC] = useState(1500);
  const [newAiBlend, setNewAiBlend] = useState(30);

  const metrics = engine.calculateTotalHeadcount();
  const departmentBreakdowns = engine.calculateDepartmentBreakdown();

  const handleToggleFreeze = (posId: string) => {
    engine.toggleFreeze(posId);
    setPositions(engine.getPositions());
  };

  const handleCreatePosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    engine.addPosition({
      positionId: `POS-${newDept.slice(0, 3)}-0${positions.length + 1}`,
      roleTitle: newTitle,
      department: newDept,
      location: newLocation,
      status: 'OPEN_APPROVED',
      baseSalary: newSalary,
      fullyLoadedMultiplier: newMultiplier,
      equityOptionGrants: 10000,
      monthlySBCExpense: newSBC,
      rampMonths: 3,
      aiAutomationBlendPct: newAiBlend,
      hiringQuarter: 'Q3-2026'
    });

    setPositions(engine.getPositions());
    setNewTitle('');
    setActiveTab('positions');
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
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white shadow-md">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-900 via-indigo-900 to-slate-800">
                  Workforce & Position Planning
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 21 · Headcount Architecture · Fully-Loaded Multipliers · AI Labor Leverage
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('positions')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'positions'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Roster & Positions ({positions.length})
            </button>
            <button
              onClick={() => setActiveTab('departments')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'departments'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Department Breakdown
            </button>
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 ${
                activeTab === 'add'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Position
            </button>
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Headcount</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {metrics.totalFTEs} <span className="text-xs font-medium text-slate-500">FTEs</span>
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              {metrics.filledFTEs} Filled · {metrics.openFTEs} Open · {metrics.frozenFTEs} Frozen
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Loaded Payroll Run-Rate</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              ${(metrics.totalPayrollRunRate / 1000).toFixed(0)}k <span className="text-xs font-medium text-slate-500">/ yr</span>
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Blended 1.25x benefits & tax
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Monthly Stock Comp (SBC)</span>
            <div className="text-2xl font-black text-purple-700 mt-1">
              ${(metrics.totalMonthlySBC).toLocaleString()} <span className="text-xs font-medium text-slate-500">/ mo</span>
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              GAAP ASC 718 Amortization
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">AI Offset Efficiency</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              +${(metrics.annualAiCostOffset / 1000).toFixed(0)}k <span className="text-xs font-medium text-slate-500">/ yr</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Autonomous agent leverage
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Hiring Velocity</span>
            <div className="text-2xl font-black text-sky-600 mt-1">
              92.4%
            </div>
            <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
              On-track vs Q1/Q2 Plan
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      {activeTab === 'positions' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl overflow-x-auto"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-sky-600" />
              Active Positions & Planned Requisitions
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Click action buttons to freeze or unfreeze hiring requisitions
            </span>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-3">Req ID / Title</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Base Salary</th>
                <th className="py-3 px-3 text-right">Loaded Cost</th>
                <th className="py-3 px-3 text-right">SBC / Mo</th>
                <th className="py-3 px-3 text-center">AI Blend</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {positions.map((pos) => (
                <tr key={pos.positionId} className="hover:bg-sky-50/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{pos.roleTitle}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{pos.positionId} · {pos.hiringQuarter}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {pos.department}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1 text-slate-600">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {pos.location.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        pos.status === 'FILLED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : pos.status === 'OPEN_APPROVED'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {pos.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-700">
                    ${pos.baseSalary.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-indigo-900">
                    ${pos.fullyLoadedAnnualCost.toLocaleString()}
                    <div className="text-[9px] text-slate-400 font-normal">({pos.fullyLoadedMultiplier}x)</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-purple-700">
                    ${pos.monthlySBCExpense.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <div className="w-14 bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${pos.aiAutomationBlendPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">{pos.aiAutomationBlendPct}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    {pos.status !== 'FILLED' ? (
                      <button
                        onClick={() => handleToggleFreeze(pos.positionId)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all shadow-sm ${
                          pos.status === 'FROZEN'
                            ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                            : 'bg-amber-500 text-white hover:bg-amber-600'
                        }`}
                      >
                        {pos.status === 'FROZEN' ? 'Unfreeze' : 'Freeze'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">Locked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {activeTab === 'departments' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {departmentBreakdowns.map((dept) => (
            <div
              key={dept.department}
              className="rounded-2xl p-5 backdrop-blur-xl bg-white/70 border border-white/60 shadow-lg"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{dept.department}</h4>
                  <span className="text-xs text-slate-500 font-semibold">{dept.headcount} Team Members</span>
                </div>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-3 mt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Total Run-Rate</span>
                  <span className="font-bold text-slate-900 font-mono">${(dept.totalCost / 1000).toFixed(0)}k / yr</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Average Loaded Cost</span>
                  <span className="font-bold text-indigo-700 font-mono">${(dept.avgLoadedCost / 1000).toFixed(0)}k</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">AI Offload Opportunity</span>
                  <span className="font-bold text-emerald-600">{dept.aiOffloadPotentialPct}% tasks</span>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-gradient-to-r from-sky-400 to-indigo-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (dept.totalCost / metrics.totalPayrollRunRate) * 100 * 2.5)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {activeTab === 'add' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-2xl mx-auto w-full rounded-2xl p-6 backdrop-blur-xl bg-white/80 border border-white/70 shadow-xl"
        >
          <div className="flex items-center gap-2 mb-5">
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Add Approved Requisition</h3>
          </div>

          <form onSubmit={handleCreatePosition} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Role Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Lead Zero-Knowledge Cryptographer"
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90"
                >
                  <option value="ENGINEERING">ENGINEERING</option>
                  <option value="SALES">SALES</option>
                  <option value="PRODUCT">PRODUCT</option>
                  <option value="FINANCE">FINANCE</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Location Hub</label>
                <select
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90"
                >
                  <option value="SAN_FRANCISCO">SAN FRANCISCO (HQ)</option>
                  <option value="BANGALORE">BANGALORE (Tech Center)</option>
                  <option value="LONDON">LONDON (EMEA Hub)</option>
                  <option value="REMOTE">GLOBAL REMOTE</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Base Salary (USD)</label>
                <input
                  type="number"
                  value={newSalary}
                  onChange={(e) => setNewSalary(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Loaded Multiplier</label>
                <input
                  type="number"
                  step="0.01"
                  value={newMultiplier}
                  onChange={(e) => setNewMultiplier(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly SBC ($)</label>
                <input
                  type="number"
                  value={newSBC}
                  onChange={(e) => setNewSBC(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/90 font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600">AI Labor Blend: {newAiBlend}%</label>
                <span className="text-[10px] text-slate-400 font-medium">Estimated task substitution with AI agents</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={newAiBlend}
                onChange={(e) => setNewAiBlend(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('positions')}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md hover:shadow-lg transition-all"
              >
                Create Requisition
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
}
