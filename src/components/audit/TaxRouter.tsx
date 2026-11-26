'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Landmark,
  CheckCircle2,
  AlertTriangle,
  FileWarning,
  ArrowRight,
  Hash,
  ShieldCheck,
  Sparkles,
  Calculator
} from 'lucide-react';

interface TaxRule {
  region: string;
  framework: string;
  status: 'compliant' | 'warning' | 'violation';
  rate: string;
  liability: number;
  itcMismatches: number;
}

const taxRules: TaxRule[] = [
  { region: 'United States', framework: 'Federal & State Sales Tax', status: 'compliant', rate: '21.0% + State', liability: 1840000, itcMismatches: 0 },
  { region: 'European Union', framework: 'EU One-Stop-Shop VAT', status: 'warning', rate: '20.0% Avg', liability: 320500, itcMismatches: 1 },
  { region: 'United Kingdom', framework: 'HMRC Standard VAT', status: 'compliant', rate: '20.0%', liability: 89000, itcMismatches: 0 },
  { region: 'India', framework: 'GST (IGST/CGST/SGST)', status: 'warning', rate: '18.0%', liability: 145000, itcMismatches: 2 },
];

const auditTrail = [
  { id: '1', hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', action: 'VAT Return Q2 Filed & Remitted', user: 'system_auto', time: '12 mins ago' },
  { id: '2', hash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', action: 'GSTR-2B ITC Discrepancy Flagged ($2,500)', user: 'ai_audit_bot', time: '1 hour ago' },
  { id: '3', hash: '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b', action: 'Section 41 QRE Credit Verified ($485K)', user: 'principal_ca', time: '3 hours ago' },
  { id: '4', hash: '5f4dcc3b5aa765d61d8327deb882cf992b9699aec918f7a69b76c8c4a4f89552', action: 'Section 35(1)(i) Weighted R&D Claim Generated', user: 'tax_engine', time: '1 day ago' },
];

export default function TaxRouter() {
  const [qreSpend, setQreSpend] = useState(2400000);
  const [inRndSpend, setInRndSpend] = useState(750000);

  // US Section 41 Credit Estimation (approx 20% on QRE above base)
  const usCredit = qreSpend * 0.20;
  // Indian Section 35(1)(i) weighted scientific research deduction (100% deduction + tax rate offset)
  const inCredit = inRndSpend * 0.25;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'text-emerald-800 bg-emerald-100 border-emerald-300';
      case 'warning':
        return 'text-amber-800 bg-amber-100 border-amber-300';
      case 'violation':
        return 'text-rose-800 bg-rose-100 border-rose-300';
      default:
        return 'text-slate-700 bg-slate-100 border-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Multi-Jurisdiction Tax Router
            </span>
            <span className="text-xs text-slate-400 font-mono">GST • VAT • US State Sales Tax</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Tax Leakage & Regulatory Compliance</h2>
          <p className="text-xs text-slate-500 mt-1">
            Automated statutory tax mapping, ITC mismatch detection, and R&D credit calculators
          </p>
        </div>

        <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-200 self-start sm:self-auto">
          Audit Trail: SHA-256 Chained
        </span>
      </div>

      {/* Jurisdictions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {taxRules.map((rule) => (
          <div key={rule.region} className="glass-panel p-5 rounded-3xl space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">{rule.region}</h4>
                <p className="text-[10px] text-slate-400 font-medium">{rule.framework}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getStatusBadge(rule.status)}`}>
                {rule.status}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-between items-end">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Base Rate</span>
                <p className="text-xs font-bold text-slate-700">{rule.rate}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Liability</span>
                <p className="text-sm font-bold font-mono text-slate-900">${rule.liability.toLocaleString()}</p>
              </div>
            </div>

            {rule.itcMismatches > 0 && (
              <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium flex items-center gap-1.5">
                <AlertTriangle size={13} className="text-amber-600 flex-shrink-0" />
                <span>{rule.itcMismatches} Input Tax Credit (ITC) mismatch flagged</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* R&D Tax Credits & SHA-256 Audit Log */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* R&D Credits Calculator */}
        <div className="xl:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Calculator size={18} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Claimable R&D Tax Credit Router</h3>
              <p className="text-xs text-slate-500">US Section 41 & Indian Section 35(1)(i) estimation</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">US Section 41 Qualified Research Spend (QRE)</span>
                <span className="font-mono text-emerald-700 font-bold">${qreSpend.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="500000"
                max="5000000"
                step="100000"
                value={qreSpend}
                onChange={(e) => setQreSpend(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-500">Estimated US Tax Offset (20%):</span>
                <span className="font-mono font-bold text-emerald-700">${usCredit.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">Indian Section 35(1)(i) Scientific Research Spend</span>
                <span className="font-mono text-emerald-700 font-bold">${inRndSpend.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="100000"
                max="2000000"
                step="50000"
                value={inRndSpend}
                onChange={(e) => setInRndSpend(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-500">Estimated Indian Tax Benefit:</span>
                <span className="font-mono font-bold text-emerald-700">${inCredit.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* SHA-256 Audit Trail Log */}
        <div className="xl:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-azure-deep flex items-center justify-center font-bold">
                <Hash size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base">Immutable Audit Trail</h3>
                <p className="text-xs text-slate-500">Forward-linked SHA-256 cryptographic chain</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Verified
            </span>
          </div>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {auditTrail.map((log) => (
              <div key={log.id} className="p-3 rounded-2xl bg-white/70 border border-slate-200/70 text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">{log.action}</span>
                  <span className="text-[10px] text-slate-400">{log.time}</span>
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                  SHA-256: {log.hash}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
