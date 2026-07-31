'use client'
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp, FileText, Link2, DollarSign } from 'lucide-react';

const matchData = [
  { id: 'TRX-101', confidence: 99, status: 'matched', inv: { id: 'INV-2041', amt: 12500, date: '2026-07-20' }, po: { id: 'PO-9912', amt: 12500, date: '2026-07-15' }, bank: { id: 'WT-8821', amt: 12500, date: '2026-07-22' }, vendor: 'Acme Corp' },
  { id: 'TRX-102', confidence: 85, status: 'partial', inv: { id: 'INV-2042', amt: 4500, date: '2026-07-21' }, po: { id: 'PO-9915', amt: 4500, date: '2026-07-18' }, bank: { id: 'WT-8824', amt: 4450, date: '2026-07-23' }, vendor: 'TechFlow Solutions', note: 'Wire fee discrepancy ($50)' },
  { id: 'TRX-103', confidence: 45, status: 'unmatched', inv: { id: 'INV-2045', amt: 8900, date: '2026-07-22' }, po: { id: 'PO-9920', amt: 8000, date: '2026-07-19' }, bank: null, vendor: 'Global Logistics', note: 'Missing bank clearing, amount mismatch' },
  { id: 'TRX-104', confidence: 98, status: 'matched', inv: { id: 'INV-2048', amt: 2100, date: '2026-07-22' }, po: { id: 'PO-9922', amt: 2100, date: '2026-07-20' }, bank: { id: 'WT-8828', amt: 2100, date: '2026-07-24' }, vendor: 'OfficeSupplies Co' },
  { id: 'TRX-105', confidence: 72, status: 'partial', inv: { id: 'INV-2050', amt: 15600, date: '2026-07-23' }, po: { id: 'PO-9925', amt: 15000, date: '2026-07-20' }, bank: { id: 'WT-8830', amt: 15600, date: '2026-07-25' }, vendor: 'CloudHost Inc', note: 'Tax amount not in PO' },
];

const formatMoney = (amt: number | null) => {
  if (amt === null) return '--';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amt);
};

export default function ThreeWayMatch() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const stats = {
    matched: matchData.filter(d => d.status === 'matched').length,
    partial: matchData.filter(d => d.status === 'partial').length,
    unmatched: matchData.filter(d => d.status === 'unmatched').length,
    total: matchData.length
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'matched': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'partial': return 'text-gold-400 bg-gold-400/10 border-gold-400/20';
      case 'unmatched': return 'text-coral-400 bg-coral-400/10 border-coral-400/20';
      default: return 'text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'matched': return <CheckCircle2 size={18} className="text-emerald-400" />;
      case 'partial': return <AlertTriangle size={18} className="text-gold-400" />;
      case 'unmatched': return <XCircle size={18} className="text-coral-400" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: stats.total, color: 'text-azure-400', bg: 'bg-azure-400/10' },
          { label: 'Auto-Matched', value: stats.matched, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'Needs Review', value: stats.partial, color: 'text-gold-400', bg: 'bg-gold-400/10' },
          { label: 'Exceptions', value: stats.unmatched, color: 'text-coral-400', bg: 'bg-coral-400/10' },
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="glass-card p-5 rounded-2xl border border-white/10 flex items-center justify-between"
          >
            <div>
              <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
            <div className={`p-3 rounded-full ${stat.bg}`}>
              <Link2 className={stat.color} size={24} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden bg-slate-900/50">
        <div className="grid grid-cols-12 gap-4 p-4 bg-white/5 border-b border-white/10 font-semibold text-sm text-slate-300">
          <div className="col-span-3">Vendor / ID</div>
          <div className="col-span-2">Purchase Order</div>
          <div className="col-span-2">Invoice</div>
          <div className="col-span-2">Bank Statement</div>
          <div className="col-span-2">Confidence</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        <div className="divide-y divide-white/5">
          {matchData.map((row, i) => (
            <React.Fragment key={row.id}>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
              >
                <div className="col-span-3">
                  <p className="font-semibold text-white">{row.vendor}</p>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{row.id}</p>
                </div>
                
                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <FileText size={14} className="text-slate-400" />
                    <span className="font-mono text-sm">{formatMoney(row.po.amt)}</span>
                  </div>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <FileText size={14} className="text-slate-400" />
                    <span className="font-mono text-sm">{formatMoney(row.inv.amt)}</span>
                  </div>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <DollarSign size={14} className="text-slate-400" />
                    <span className="font-mono text-sm">{formatMoney(row.bank?.amt ?? null)}</span>
                  </div>
                </div>

                <div className="col-span-2 flex items-center gap-3">
                  <div className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${getStatusColor(row.status)}`}>
                    {getStatusIcon(row.status)}
                    {row.confidence}%
                  </div>
                </div>

                <div className="col-span-1 flex justify-end">
                  <motion.div animate={{ rotate: expandedRow === row.id ? 180 : 0 }}>
                    <ChevronDown size={20} className="text-slate-400" />
                  </motion.div>
                </div>
              </motion.div>

              <AnimatePresence>
                {expandedRow === row.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-black/20"
                  >
                    <div className="p-6 grid grid-cols-3 gap-6">
                      {['po', 'inv', 'bank'].map((docType) => {
                        const doc = row[docType as keyof typeof row] as any;
                        return (
                          <div key={docType} className="bg-white/5 rounded-xl p-4 border border-white/5">
                            <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3">
                              {docType === 'po' ? 'Purchase Order' : docType === 'inv' ? 'Invoice' : 'Bank Record'}
                            </h4>
                            {doc ? (
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-slate-400">Ref ID:</span>
                                  <span className="font-mono text-white">{doc.id}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-slate-400">Date:</span>
                                  <span className="text-white">{doc.date}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-slate-400">Amount:</span>
                                  <span className="font-mono text-white font-bold">{formatMoney(doc.amt)}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="h-full flex items-center justify-center text-slate-500 text-sm italic py-4">
                                Record Not Found
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {row.note && (
                        <div className="col-span-3 bg-coral-400/10 border border-coral-400/20 rounded-xl p-4 flex items-start gap-3">
                          <AlertTriangle className="text-coral-400 shrink-0 mt-0.5" size={18} />
                          <div>
                            <h4 className="text-sm font-bold text-coral-400 mb-1">Discrepancy Note</h4>
                            <p className="text-sm text-coral-200/80">{row.note}</p>
                          </div>
                        </div>
                      )}
                      <div className="col-span-3 flex justify-end gap-3 mt-2">
                        <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-sm font-medium transition-colors">
                          Request Clarification
                        </button>
                        <button className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                          Force Match & Approve
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
