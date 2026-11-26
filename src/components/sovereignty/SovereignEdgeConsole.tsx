'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Shield,
  Key,
  Package,
  Cpu,
  Layers,
  Lock,
  CheckCircle2,
  XCircle,
  Wifi,
  HardDrive,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import {
  SovereignEdgeEngine,
  DataPassport,
  ExtensionManifest
} from '@/lib/sovereignty/dataPassport';

export default function SovereignEdgeConsole() {
  const engine = useMemo(() => new SovereignEdgeEngine(), []);
  const [passports] = useState<DataPassport[]>(() => engine.getDataPassports());
  const [extensions, setExtensions] = useState<ExtensionManifest[]>(() => engine.getExtensions());
  const [activeTab, setActiveTab] = useState<'passports' | 'extensions' | 'offline'>('passports');

  const handleToggleInstall = (id: string) => {
    engine.toggleExtensionInstall(id);
    setExtensions([...engine.getExtensions()]);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Sovereign Edge & Extension Fabric</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                LOCAL-FIRST / PASS-PORTED
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Jurisdictional data passports (India DPDP / EU GDPR), WASM capability-secured plugins, and local-first encryption.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('passports')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'passports' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Data Passports
          </button>
          <button
            onClick={() => setActiveTab('extensions')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'extensions' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            WASM Extensions
          </button>
          <button
            onClick={() => setActiveTab('offline')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'offline' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Offline & Encryption
          </button>
        </div>
      </div>

      {/* Tab 1: Data Passports View */}
      {activeTab === 'passports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {passports.map((dp) => (
              <div
                key={dp.passportId}
                className="glass-panel p-5 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-3 hover:border-blue-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 font-bold">{dp.passportId}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    dp.classification === 'HIGHLY_SENSITIVE_FINANCIAL'
                      ? 'bg-rose-100 text-rose-800'
                      : dp.classification === 'PERSONAL_IDENTIFIABLE'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {dp.classification.replace(/_/g, ' ')}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-800">{dp.datasetName}</h4>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Geographic Residency:</span>
                    <span className="font-bold text-slate-800">{dp.geographicResidency}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Cross-Border Transfer:</span>
                    <span className={`font-semibold ${dp.crossBorderTransferAllowed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {dp.crossBorderTransferAllowed ? 'Permitted' : 'Strictly Prohibited'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>External AI Processing:</span>
                    <span className={`font-semibold ${dp.externalAIProcessingPermitted ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {dp.externalAIProcessingPermitted ? 'Allowed via VPC' : 'Air-Gapped / Blocked'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Statutory Retention:</span>
                    <span className="font-bold text-slate-800">{dp.statutoryRetentionYears} Years</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span className="flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-blue-600" /> {dp.cryptoShreddingKeyId}
                  </span>
                  <span>{dp.activeEncryptedRecords.toLocaleString()} rows</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: WASM Capability Extensions View */}
      {activeTab === 'extensions' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-600" />
              Capability-Secured Extension Fabric
            </h4>
            <span className="text-xs font-mono text-slate-400">WASM Sandboxed</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
            {extensions.map((ext) => (
              <div
                key={ext.extensionId}
                className="p-5 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3 hover:border-blue-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{ext.name}</span>
                  <span className="text-[10px] font-mono text-slate-400">v{ext.version}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{ext.description}</p>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Granted Capabilities
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {ext.requestedCapabilities.map((cap, i) => (
                      <span key={i} className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block">
                    Hard-Coded Forbidden
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {ext.forbiddenCapabilities.map((f, i) => (
                      <span key={i} className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400">
                    Publisher: {ext.publisher}
                  </span>
                  <button
                    onClick={() => handleToggleInstall(ext.extensionId)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                      ext.installed
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                    }`}
                  >
                    {ext.installed ? 'Installed (Active)' : 'Install Plugin'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Local-First Offline & Encryption View */}
      {activeTab === 'offline' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-600" />
              Local-First IndexedDB Event Store
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              When disconnected from the network, all ledger journals and reconciliation adjustments append to an encrypted browser-native event store.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span>Local Queue Status:</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 0 Pending Outbox Events (Synced)
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span>Hybrid Logical Clock:</span>
                <span className="font-mono text-slate-800">1730724890123-001 (Monotonic)</span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span>Local Key Envelope:</span>
                <span className="font-mono text-slate-800">AES-256-GCM (Hardware TPM Protected)</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-600" />
              Crypto-Shredding Key Manager
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Under GDPR and India DPDP statutory erasure demands, personal ledger records are permanently erased by shredding the per-subject envelope key without breaking the SHA-256 hash chain.
            </p>

            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-2 text-xs text-blue-900">
              <div className="font-semibold flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-blue-700" />
                <span>Zero Hash-Chain Tampering Guarantee</span>
              </div>
              <p className="text-[11px] text-blue-800">
                Deleting cryptographic keys renders payload unreadable while leaving bitemporal valid/transaction timestamps and Merkle roots 100% intact for statutory auditors.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
