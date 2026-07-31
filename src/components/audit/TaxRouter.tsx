'use client'
import React from 'react';
import { motion } from 'framer-motion';
import { Landmark, CheckCircle2, AlertTriangle, FileWarning, ArrowRight, Hash } from 'lucide-react';

const taxRules = [
  { region: 'US Sales Tax', status: 'compliant', rate: 'Varies', liability: 145000 },
  { region: 'EU VAT', status: 'warning', rate: '20%', liability: 320500 },
  { region: 'UK VAT', status: 'compliant', rate: '20%', liability: 89000 },
  { region: 'GST (Aus)', status: 'violation', rate: '10%', liability: 45000 },
];

const auditTrail = [
  { id: '1', hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', action: 'VAT Return Q2 Filed', user: 'system_auto', time: '10 mins ago' },
  { id: '2', hash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', action: 'ITC Discrepancy Flagged', user: 'ai_audit_bot', time: '2 hours ago' },
  { id: '3', hash: '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b', action: 'Manual Override: Nexus CA', user: 'j.doe@company.com', time: '1 day ago' },
];

export default function TaxRouter() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'warning': return 'text-gold-400 bg-gold-400/10 border-gold-400/20';
      case 'violation': return 'text-coral-400 bg-coral-400/10 border-coral-400/20';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle2 size={16} className="text-emerald-400" />;
      case 'warning': return <AlertTriangle size={16} className="text-gold-400" />;
      case 'violation': return <FileWarning size={16} className="text-coral-400" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Landmark className="text-gold-400" size={32} />
            Global Tax Router
          </h2>
          <p className="text-slate-400 mt-2">Automated compliance & continuous audit trailing</p>
        </div>
        <button className="px-6 py-2.5 bg-gradient-to-r from-azure-600 to-azure-500 rounded-xl text-white font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:scale-105 transition-transform">
          Generate Tax Package
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tax Jurisdictions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6">Jurisdiction Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {taxRules.map((rule, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={rule.region}
                  className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-lg font-bold text-slate-200">{rule.region}</h4>
                    <div className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border ${getStatusColor(rule.status)}`}>
                      {getStatusIcon(rule.status)}
                      {rule.status}
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Base Rate</p>
                      <p className="text-white font-mono">{rule.rate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs mb-1">Est. Liability</p>
                      <p className="text-xl font-bold text-white">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(rule.liability)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* R&D Credit Estimator */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel p-6 rounded-2xl border border-white/10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]" />
            <h3 className="text-xl font-bold text-white mb-2 relative z-10">R&D Tax Credit (Section 41)</h3>
            <p className="text-sm text-slate-400 mb-6 relative z-10">AI-driven QRE (Qualified Research Expenses) identification</p>
            
            <div className="grid grid-cols-3 gap-6 mb-6 relative z-10">
              <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                <p className="text-xs text-slate-400 mb-1">W2 Engineering Wages</p>
                <p className="text-lg font-mono text-white">$1,250,000</p>
              </div>
              <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                <p className="text-xs text-slate-400 mb-1">Cloud/Compute Costs</p>
                <p className="text-lg font-mono text-white">$340,000</p>
              </div>
              <div className="bg-emerald-500/20 p-4 rounded-xl border border-emerald-500/30">
                <p className="text-xs text-emerald-300 mb-1">Est. Federal Credit</p>
                <p className="text-2xl font-bold font-mono text-emerald-400">$159,000</p>
              </div>
            </div>
            
            <button className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-medium text-sm transition-colors relative z-10">
              Review Qualified Projects <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>

        {/* SHA-256 Audit Trail */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-0 rounded-2xl border border-white/10 flex flex-col overflow-hidden h-full"
        >
          <div className="p-5 border-b border-white/10 bg-white/5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Hash size={18} className="text-azure-400" />
              Immutable Audit Log
            </h3>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-4">
            {auditTrail.map((log, i) => (
              <div key={log.id} className="relative pl-6 pb-4 border-l border-white/10 last:border-0 last:pb-0">
                <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-azure-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                <p className="text-sm font-semibold text-white mb-1">{log.action}</p>
                <p className="text-xs text-slate-400 mb-2">{log.user} • {log.time}</p>
                <div className="bg-slate-900 p-2 rounded border border-white/5 font-mono text-[10px] text-slate-500 break-all leading-relaxed">
                  {log.hash}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-white/10 bg-black/20 text-center">
            <button className="text-xs text-azure-400 hover:text-azure-300 font-medium uppercase tracking-wider">
              Verify Integrity on Chain
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
