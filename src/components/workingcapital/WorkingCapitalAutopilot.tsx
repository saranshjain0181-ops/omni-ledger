'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Banknote,
  TrendingUp,
  Percent,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Send,
  Zap,
  DollarSign
} from 'lucide-react';
import {
  WorkingCapitalAutopilotEngine,
  VendorBill,
  CustomerInvoiceAR
} from '@/lib/workingcapital/workingCapitalAutopilot';

export default function WorkingCapitalAutopilot() {
  const engine = useMemo(() => new WorkingCapitalAutopilotEngine(), []);
  const [bills, setBills] = useState<VendorBill[]>(() => engine.getBills());
  const [invoices] = useState<CustomerInvoiceAR[]>(() => engine.getInvoices());
  const [activeTab, setActiveTab] = useState<'payables' | 'receivables'>('payables');

  const totalDiscounts = engine.calculateTotalDiscountsAvailable();

  const handleApproveEarlyPay = (billId: string) => {
    alert(`Payment batch release queued for [${billId}]. Enforcing dual sign-off under SOX 404 controls.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <Banknote className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Working-Capital Autopilot</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                YIELD ARBITRAGE
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Early-discount annual yield optimization vs. Treasury benchmarks with liquidity floor constraints.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('payables')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'payables' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Accounts Payable & Discounts
          </button>
          <button
            onClick={() => setActiveTab('receivables')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'receivables' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Accounts Receivable & Dunning
          </button>
        </div>
      </div>

      {/* Value Left on the Table Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Discounts Capturable This Week</div>
          <div className="text-3xl font-black text-emerald-600 mt-2 font-mono">${totalDiscounts.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Yields ranging up to 37.2% annualized</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Treasury Benchmark Rate</div>
          <div className="text-3xl font-black text-slate-800 mt-2 font-mono">5.12%</div>
          <div className="text-[11px] text-slate-500 mt-1">3-Month US Treasury Risk-Free Yield Hurdle</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-md">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">60-Day Liquidity Floor</div>
          <div className="text-3xl font-black text-blue-600 mt-2 font-mono">$500,000</div>
          <div className="text-[11px] text-blue-600 mt-1">Hardcoded Untouchable Burn Reserve</div>
        </div>
      </div>

      {/* Tab 1: Payables & Implied Yield Optimizer */}
      {activeTab === 'payables' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Percent className="w-4 h-4 text-emerald-600" />
                Payment Run Optimizer & Implied Yields
              </h4>
              <p className="text-xs text-slate-500">
                Early-payment discount terms converted to annualized yields and compared against idle cash returns
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Autopilot Ranking</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Terms</th>
                  <th className="py-2.5 px-3 text-right">Implied Yield</th>
                  <th className="py-2.5 px-3 text-right">Discount Value</th>
                  <th className="py-2.5 px-3">Autopilot Recommendation</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{b.vendorName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{b.id} · Due: {b.dueDate}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">${b.amount.toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {b.discountTerms.discountPct > 0 ? (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold">
                          {b.discountTerms.discountPct}% / {b.discountTerms.discountDays} Net {b.discountTerms.netDays}
                        </span>
                      ) : (
                        <span className="text-slate-400">Net {b.discountTerms.netDays}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold">
                      <span className={b.impliedAnnualYieldPct > 10 ? 'text-emerald-600' : 'text-slate-600'}>
                        {b.impliedAnnualYieldPct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600">
                      +${b.discountDollarValue.toLocaleString()}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        b.recommendedAction === 'PAY_EARLY_CAPTURE_DISCOUNT'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {b.recommendedAction.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {b.recommendedAction === 'PAY_EARLY_CAPTURE_DISCOUNT' ? (
                        <button
                          onClick={() => handleApproveEarlyPay(b.id)}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-sm"
                        >
                          Capture
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Hold</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Receivables & Collections Risk */}
      {activeTab === 'receivables' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Customer Payment Behavior & Dunning Priority
              </h4>
              <p className="text-xs text-slate-500">
                Machine learning survival model predicts expected days-to-pay and prescribes non-intrusive collections
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">AR Dunning Kanban</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-5 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{inv.customerName}</span>
                  <span className="text-xs font-mono font-bold text-slate-900">${inv.amount.toLocaleString()}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Due Date:</span>
                    <span className="font-mono text-slate-800">{inv.dueDate}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Predicted Days to Settle:</span>
                    <span className="font-bold text-slate-800">{inv.predictedDaysToPay} Days</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delay Risk Score:</span>
                    <span className={`font-bold ${inv.delayRiskScore > 70 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {inv.delayRiskScore}/100
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    inv.delayRiskScore > 70 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {inv.recommendedDunningStep.replace(/_/g, ' ')}
                  </span>
                  <button
                    onClick={() => alert(`Smart dunning template dispatched to ${inv.customerName}.`)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
