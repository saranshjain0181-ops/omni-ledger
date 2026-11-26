'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderLock,
  Eye,
  ShieldCheck,
  Lock,
  Fingerprint,
  FileText,
  UserCheck,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  VaultRoomEngine,
  ViewerRole,
  DisclosurePolicy,
  DiligenceItem
} from '@/lib/dataroom/vaultRoom';

export default function VaultRoomView() {
  const engine = useMemo(() => new VaultRoomEngine(), []);
  const [items] = useState<DiligenceItem[]>(() => engine.getDiligenceItems());
  const [activeViewerRole, setActiveViewerRole] = useState<ViewerRole>('LEAD_INVESTOR');

  const policy = engine.getPolicy(activeViewerRole);

  const sampleCustomers = [
    { realName: 'Apple Inc. (Enterprise Design Systems)', alias: 'Customer 01', revenue: 420000 },
    { realName: 'Microsoft Azure Core Group', alias: 'Customer 02', revenue: 310000 },
    { realName: 'Goldman Sachs Quantitative Trading', alias: 'Customer 03', revenue: 275000 }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <FolderLock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Selective-Disclosure Data Room ("Vault Rooms")</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
                LIVE DILIGENCE
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Live ledger projections rendered through viewer-specific disclosure policies with canary watermarking and pseudonymisation.
            </p>
          </div>
        </div>

        {/* Preview As Role Switcher */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <Eye className="w-4 h-4 text-indigo-600 ml-2" />
          <span className="text-xs font-bold text-slate-500 mr-1">Preview As:</span>
          {(['LEAD_INVESTOR', 'SYNDICATE_INVESTOR', 'DEBT_LENDER', 'COMMERCIAL_PARTNER'] as ViewerRole[]).map((role) => (
            <button
              key={role}
              onClick={() => setActiveViewerRole(role)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeViewerRole === role
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {role.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Active Viewer Policy Diagnostics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Salaries & Payroll</div>
          <div className="text-base font-bold mt-1 text-slate-800">
            {policy.showExactSalaries ? 'Unmasked (Exact)' : 'Masked [REDACTED]'}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Customer Anonymization</div>
          <div className="text-base font-bold mt-1 text-indigo-700">
            {policy.customerAnonymization.replace(/_/g, ' ')}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Numeric Precision</div>
          <div className="text-base font-bold mt-1 text-slate-800">
            {policy.roundNumericFiguresTo.replace(/_/g, ' ')}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Canary Trace Token</div>
          <div className="text-xs font-mono font-bold mt-1 text-purple-700 truncate">
            {policy.watermarkCanaryToken}
          </div>
        </div>
      </div>

      {/* Live Diligence Items & Pseudonymized Customer View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Diligence Tiles */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Live Virtual Data Room Assets ({items.length})
            </h4>
            <span className="text-xs font-mono text-slate-400">Zero Static Stale PDFs</span>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-2 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                      {item.category}
                    </span>
                    <h5 className="text-xs font-bold text-slate-800">{item.title}</h5>
                  </div>

                  {item.isProofAttached && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 flex items-center gap-1 border border-cyan-300">
                      <ShieldCheck className="w-3 h-3 text-cyan-600" />
                      ZK Proof Attached
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                  <span className="font-mono">Live Source: {item.sourceProjection}</span>
                  <span>Refreshed: {new Date(item.lastRefreshedAt).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Pseudonymisation Simulation Box */}
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-indigo-600" />
              Consistent Pseudonymisation
            </h4>
            <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
              Live Redaction
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            How enterprise customer identities appear to the currently selected viewer:
          </p>

          <div className="space-y-2.5">
            {sampleCustomers.map((c, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-white/90 border border-slate-200 shadow-sm space-y-1">
                <div className="text-xs font-bold text-slate-800">
                  {policy.customerAnonymization === 'FULL_NAMES'
                    ? c.realName
                    : policy.customerAnonymization === 'CONSISTENT_ALIAS'
                    ? c.alias
                    : `Enterprise Account #${idx + 101}`}
                </div>
                <div className="text-[11px] font-mono text-slate-500 flex justify-between">
                  <span>Annual Spend:</span>
                  <span className="font-bold text-slate-700">
                    {policy.roundNumericFiguresTo === 'EXACT'
                      ? `$${c.revenue.toLocaleString()}`
                      : policy.roundNumericFiguresTo === 'NEAREST_THOUSAND'
                      ? `$${(Math.round(c.revenue / 1000) * 1000).toLocaleString()}`
                      : `$${(Math.round(c.revenue / 100000) * 100000).toLocaleString()}`}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-500 font-mono">
            Embedded Invisible Canary: <span className="text-indigo-600 font-bold">{policy.watermarkCanaryToken}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
