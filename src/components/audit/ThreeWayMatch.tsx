'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Link2,
  DollarSign,
  Filter,
  Sparkles,
  Sliders
} from 'lucide-react';

// Pure-JS Jaro-Winkler Distance Implementation
function jaroWinkler(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  const len1 = s1.length;
  const len2 = s2.length;
  if (len1 === 0 || len2 === 0) return 0.0;

  const matchWindow = Math.floor(Math.max(len1, len2) / 2) - 1;
  const s1Matches = new Array(len1).fill(false);
  const s2Matches = new Array(len2).fill(false);

  let matches = 0;
  for (let i = 0; i < len1; i++) {
    const start = Math.max(0, i - matchWindow);
    const end = Math.min(i + matchWindow + 1, len2);
    for (let j = start; j < end; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue;
      s1Matches[i] = true;
      s2Matches[j] = true;
      matches++;
      break;
    }
  }

  if (matches === 0) return 0.0;

  let transpositions = 0;
  let k = 0;
  for (let i = 0; i < len1; i++) {
    if (!s1Matches[i]) continue;
    while (!s2Matches[k]) k++;
    if (s1[i] !== s2[k]) transpositions++;
    k++;
  }

  const jaro = (matches / len1 + matches / len2 + (matches - transpositions / 2) / matches) / 3;

  // Winkler prefix scale (max 4 prefix matches)
  let prefix = 0;
  for (let i = 0; i < Math.min(4, Math.min(len1, len2)); i++) {
    if (s1[i] === s2[i]) prefix++;
    else break;
  }

  return jaro + prefix * 0.1 * (1 - jaro);
}

// Levenshtein distance
function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

interface MatchRecord {
  id: string;
  vendorInvoice: string;
  vendorPO: string;
  vendorBank: string | null;
  poAmount: number;
  invoiceAmount: number;
  bankAmount: number | null;
  poQty: number;
  invQty: number;
  date: string;
  note?: string;
}

const rawAuditRecords: MatchRecord[] = [
  { id: 'REC-101', vendorInvoice: 'Amazon Web Services, Inc.', vendorPO: 'AWS Cloud Services', vendorBank: 'AMZN MKTPLACE WA', poAmount: 125000, invoiceAmount: 125000, bankAmount: 125000, poQty: 1, invQty: 1, date: '2026-10-24' },
  { id: 'REC-102', vendorInvoice: 'Snowflake Computing LLC', vendorPO: 'Snowflake Inc', vendorBank: 'SNOWFLAKE COMPUTING', poAmount: 45000, invoiceAmount: 45000, bankAmount: 44950, poQty: 1, invQty: 1, date: '2026-10-25', note: '$50 Intermediary Wire Fee discrepancy' },
  { id: 'REC-103', vendorInvoice: 'Datadog Systems Ltd', vendorPO: 'Datadog Monitoring', vendorBank: 'DATADOG IRELAND', poAmount: 18500, invoiceAmount: 18500, bankAmount: 18500, poQty: 250, invQty: 250, date: '2026-10-28' },
  { id: 'REC-104', vendorInvoice: 'Global Hardware Dist Corp', vendorPO: 'Global Hardware Supply', vendorBank: 'GLBL HARDWARE WIRE', poAmount: 84000, invoiceAmount: 92000, bankAmount: null, poQty: 40, invQty: 50, date: '2026-11-01', note: 'Quantity Mismatch (50 vs 40 PO) & Unsettled Bank Feed' },
  { id: 'REC-105', vendorInvoice: 'OpenAI Technologies LLC', vendorPO: 'OpenAI API Services', vendorBank: 'OPENAI SAN FRANCISCO', poAmount: 34200, invoiceAmount: 34200, bankAmount: 34200, poQty: 1, invQty: 1, date: '2026-11-02' },
  { id: 'REC-106', vendorInvoice: 'WeWork Global Facilities', vendorPO: 'WeWork Real Estate', vendorBank: null, poAmount: 14500, invoiceAmount: 16800, bankAmount: null, poQty: 1, invQty: 1, date: '2026-11-03', note: 'Unrecorded Liability: Late cleaning fee added without PO' },
];

export default function ThreeWayMatch() {
  const [similarityThreshold, setSimilarityThreshold] = useState(0.75);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Compute live Jaro-Winkler and reconciliation state
  const evaluatedRecords = useMemo(() => {
    return rawAuditRecords.map((r) => {
      const jwInvoicePO = jaroWinkler(r.vendorInvoice.toLowerCase(), r.vendorPO.toLowerCase());
      const priceDiff = Math.abs(r.invoiceAmount - r.poAmount);
      const qtyDiff = Math.abs(r.invQty - r.poQty);
      const bankDiff = r.bankAmount !== null ? Math.abs(r.invoiceAmount - r.bankAmount) : 999999;

      let status: 'matched' | 'partial' | 'unmatched' = 'matched';
      let issue = '';

      if (r.bankAmount === null) {
        status = 'unmatched';
        issue = 'Unrecorded Liability / Unsettled Bank Transfer';
      } else if (priceDiff > 0 || qtyDiff > 0 || bankDiff > 100) {
        status = 'partial';
        if (priceDiff > 0) issue = `Price Deviation: $${priceDiff.toLocaleString()}`;
        if (qtyDiff > 0) issue += ` | Qty Mismatch: ${qtyDiff} units`;
        if (bankDiff > 0 && bankDiff <= 100) issue += ` | Bank fee: $${bankDiff}`;
      } else if (jwInvoicePO < similarityThreshold) {
        status = 'partial';
        issue = `Vendor Name Mismatch (JW Score: ${(jwInvoicePO * 100).toFixed(0)}%)`;
      }

      return {
        ...r,
        jwScore: jwInvoicePO,
        priceDiff,
        qtyDiff,
        bankDiff,
        status,
        issue,
      };
    });
  }, [similarityThreshold]);

  const stats = useMemo(() => {
    const matched = evaluatedRecords.filter((d) => d.status === 'matched').length;
    const partial = evaluatedRecords.filter((d) => d.status === 'partial').length;
    const unmatched = evaluatedRecords.filter((d) => d.status === 'unmatched').length;
    const totalDiscrepancy = evaluatedRecords.reduce((acc, curr) => acc + curr.priceDiff, 0);
    return { matched, partial, unmatched, total: evaluatedRecords.length, totalDiscrepancy };
  }, [evaluatedRecords]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return evaluatedRecords;
    return evaluatedRecords.filter((r) => r.status === statusFilter);
  }, [evaluatedRecords, statusFilter]);

  const formatMoney = (amt: number | null) => {
    if (amt === null) return 'Pending Bank';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amt);
  };

  return (
    <div className="space-y-6">
      {/* Top Telemetry Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Auto-Reconciled</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold font-mono text-emerald-deep">{stats.matched}</span>
            <span className="text-xs text-slate-400">/ {stats.total} records</span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 mt-1 block">Jaro-Winkler ≥ {(similarityThreshold * 100).toFixed(0)}%</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Needs Review (Variance)</span>
          <div className="text-3xl font-extrabold font-mono text-gold-deep mt-2">{stats.partial}</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Price / Qty deviation detected</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Unrecorded Liabilities</span>
          <div className="text-3xl font-extrabold font-mono text-coral-deep mt-2">{stats.unmatched}</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Missing bank feed or PO line</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <span className="text-xs font-semibold text-slate-500">Audited Price Deviation</span>
          <div className="text-3xl font-extrabold font-mono text-slate-800 mt-2">
            ${(stats.totalDiscrepancy / 1000).toFixed(1)}K
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Cumulative reconciliation delta</span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/60">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Three-Way Matching Ledger</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              PDF Invoice vs. XML Purchase Order vs. OFX Bank Wire Feeds
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-white/70 border border-slate-200 p-1 rounded-2xl shadow-sm">
              {['all', 'matched', 'partial', 'unmatched'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold capitalize transition-all ${
                    statusFilter === st
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Threshold Slider */}
            <div className="hidden lg:flex items-center gap-2 bg-white/70 border border-slate-200 px-3 py-1.5 rounded-2xl text-xs">
              <Sliders size={14} className="text-slate-400" />
              <span className="text-slate-500">JW Threshold:</span>
              <span className="font-mono font-bold text-slate-800">{(similarityThreshold * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Records Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-bold text-slate-600">
                <th className="p-3.5">Vendor / Record ID</th>
                <th className="p-3.5">PO Value</th>
                <th className="p-3.5">Invoice Value</th>
                <th className="p-3.5">Bank Settlement</th>
                <th className="p-3.5">Jaro-Winkler</th>
                <th className="p-3.5 text-right">Audit Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const isExpanded = expandedRow === row.id;
                return (
                  <React.Fragment key={row.id}>
                    <tr
                      onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                      className="border-b border-slate-100 hover:bg-emerald-50/40 cursor-pointer transition-colors text-xs"
                    >
                      <td className="p-3.5">
                        <div className="font-bold text-slate-800">{row.vendorInvoice}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{row.id} • {row.date}</div>
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-slate-700">{formatMoney(row.poAmount)}</td>
                      <td className="p-3.5 font-mono font-semibold text-slate-700">{formatMoney(row.invoiceAmount)}</td>
                      <td className="p-3.5 font-mono font-semibold text-slate-700">{formatMoney(row.bankAmount)}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-700">{(row.jwScore * 100).toFixed(0)}%</span>
                          <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${row.jwScore * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            row.status === 'matched'
                              ? 'bg-emerald-100 text-emerald-800'
                              : row.status === 'partial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {row.status === 'matched' && <CheckCircle2 size={12} />}
                          {row.status === 'partial' && <AlertTriangle size={12} />}
                          {row.status === 'unmatched' && <XCircle size={12} />}
                          {row.status}
                        </span>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/90 border-b border-slate-200">
                        <td colSpan={6} className="p-4 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-3.5 rounded-xl border border-slate-200">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Purchase Order Detail</span>
                              <p className="font-semibold text-slate-700">{row.vendorPO}</p>
                              <p className="font-mono text-slate-500 mt-0.5">Quantity: {row.poQty} units</p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Bank Statement Payee</span>
                              <p className="font-semibold text-slate-700">{row.vendorBank || 'No wire cleared'}</p>
                              <p className="font-mono text-slate-500 mt-0.5">Bank Delta: ${row.bankDiff.toLocaleString()}</p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Audit Variance Note</span>
                              <p className="font-semibold text-coral-deep">{row.note || 'None. Fully verified.'}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
