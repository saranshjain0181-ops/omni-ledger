'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Calendar,
  AlertTriangle,
  Clock,
  ShieldCheck,
  TrendingDown,
  Layers,
  Sparkles,
  ArrowRight,
  HardDrive
} from 'lucide-react';
import {
  LeaseAssetEngine,
  LeaseContract,
  DualDepreciationAsset
} from '@/lib/leases/leaseAssetEngine';

export default function LeaseAssetView() {
  const engine = useMemo(() => new LeaseAssetEngine(), []);
  const [leases] = useState<LeaseContract[]>(() => engine.getLeases());
  const [assets] = useState<DualDepreciationAsset[]>(() => engine.getAssets());
  const [activeTab, setActiveTab] = useState<'leases' | 'assets'>('leases');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Lease & Asset Lifecycle (ASC 842 / IFRS 16)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                NOTICE RADAR
              </span>
            </div>
            <p className="text-xs text-slate-500">
              ROU asset amortisation, auto-renewal deadline radar, and dual depreciation (Book vs. Tax WDV block method).
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('leases')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'leases' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Leases & Notice Radar
          </button>
          <button
            onClick={() => setActiveTab('assets')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'assets' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dual Depreciation Assets
          </button>
        </div>
      </div>

      {/* Notice Radar Alert Banner */}
      {leases.some(l => l.status === 'NOTICE_PENDING') && (
        <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md text-amber-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold">Upcoming Critical Lease Decision Window</h4>
              <p className="text-xs opacity-90 mt-0.5">
                {leases[0].assetDescription}: Notice window closes on <span className="font-bold underline">{leases[0].noticeWindowDeadline}</span>.
              </p>
              <p className="text-[11px] opacity-80 mt-1 font-mono">
                {leases[0].autoRenewalConsequence}
              </p>
            </div>
          </div>
          <button
            onClick={() => alert(`Notice draft prepared for lessor ${leases[0].lessorName}.`)}
            className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex-shrink-0"
          >
            Draft Lessor Notice
          </button>
        </div>
      )}

      {/* Tab 1: Leases View */}
      {activeTab === 'leases' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-orange-600" />
              ASC 842 / IFRS 16 Right-of-Use (ROU) Lease Schedules
            </h4>
            <span className="text-xs font-mono text-slate-400">Balance Sheet Recognition</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Lease & Asset</th>
                  <th className="py-2.5 px-3">Lessor</th>
                  <th className="py-2.5 px-3 text-right">Monthly Rent</th>
                  <th className="py-2.5 px-3 text-right">IBR Discount</th>
                  <th className="py-2.5 px-3 text-right">ROU Asset Net</th>
                  <th className="py-2.5 px-3 text-right">Lease Liability</th>
                  <th className="py-2.5 px-3 text-center">Notice Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {leases.map((l) => (
                  <tr key={l.leaseId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-sans">
                      <div className="font-bold text-slate-800">{l.assetDescription}</div>
                      <div className="text-[10px] font-mono text-slate-400">{l.leaseId} · Exp: {l.expirationDate}</div>
                    </td>
                    <td className="py-3 px-3 font-sans text-slate-700">{l.lessorName}</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">${l.monthlyPayment.toLocaleString()}/mo</td>
                    <td className="py-3 px-3 text-right text-slate-600">{l.discountRatePct}%</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-600">${l.rouAssetCurrent.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-bold text-amber-600">${l.leaseLiabilityCurrent.toLocaleString()}</td>
                    <td className="py-3 px-3 text-center font-sans">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        l.status === 'NOTICE_PENDING' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {l.noticeWindowDeadline}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Dual Depreciation View */}
      {activeTab === 'assets' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-orange-600" />
                Dual Depreciation Engine (Book vs. Statutory Tax Basis)
              </h4>
              <p className="text-xs text-slate-500">
                Straight-line useful life for corporate books vs. Indian WDV block method (40%) / US MACRS with deferred tax timing difference
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Schedule II vs IT Act</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            {assets.map((a) => (
              <div
                key={a.assetId}
                className="p-5 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3 hover:border-orange-300 transition-all text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-sm">{a.name}</span>
                  <span className="text-[10px] font-mono text-slate-400">{a.assetId}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 font-mono space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Acquisition Cost:</span>
                    <span className="font-bold text-slate-800">${a.acquisitionCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Book Net Value ({a.bookUsefulLifeYears} yr SL):</span>
                    <span className="font-bold text-slate-800">${a.bookNetValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax Basis WDV ({a.taxMethod}):</span>
                    <span className="font-bold text-orange-600">${a.taxWrittenDownValue.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-mono">
                  <span className="text-slate-500">Deferred Tax Timing Delta:</span>
                  <span className="font-bold text-emerald-600">+${a.deferredTaxTimingDifference.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
