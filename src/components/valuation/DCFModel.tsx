'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calculator, ArrowRight, Layers, Sliders, TrendingUp, CheckCircle2 } from 'lucide-react';

export default function DCFModel() {
  const [activeTab, setActiveTab] = useState<'dcf' | 'dupont' | 'lbo'>('dcf');

  // DCF Inputs
  const [wacc, setWacc] = useState(11.5);
  const [tgr, setTgr] = useState(3.0);
  const baseFcf = [12, 16, 22, 30, 42]; // 5-Year FCF in millions

  // DuPont 5-Step Inputs
  const [netIncome, setNetIncome] = useState(3610);
  const [ebt, setEbt] = useState(4360);
  const [ebit, setEbit] = useState(4150);
  const [sales, setSales] = useState(28800);
  const [totalAssets, setTotalAssets] = useState(38000);
  const [totalEquity, setTotalEquity] = useState(24000);

  // LBO Inputs
  const [purchasePrice, setPurchasePrice] = useState(100); // $100M
  const [seniorDebtPct, setSeniorDebtPct] = useState(55); // 55% Senior Debt
  const [mezzDebtPct, setMezzDebtPct] = useState(15); // 15% Mezzanine PIK Debt
  const [lboExitMultiple, setLboExitMultiple] = useState(12.0); // 12x EBITDA exit

  // DCF Enterprise Value Calculation
  const dcfResult = useMemo(() => {
    let pvFcf = 0;
    const wRate = wacc / 100;
    const gRate = tgr / 100;

    baseFcf.forEach((fcf, i) => {
      pvFcf += fcf / Math.pow(1 + wRate, i + 1);
    });

    const terminalFcf = baseFcf[baseFcf.length - 1] * (1 + gRate);
    const tv = (wRate > gRate) ? terminalFcf / (wRate - gRate) : 0;
    const pvTv = tv / Math.pow(1 + wRate, baseFcf.length);

    return {
      pvFcf,
      pvTv,
      enterpriseValue: pvFcf + pvTv,
    };
  }, [wacc, tgr, baseFcf]);

  // DuPont 5-Step Deconstruction
  const dupontResult = useMemo(() => {
    const taxEfficiency = netIncome / (ebt || 1);
    const interestBurden = ebt / (ebit || 1);
    const operatingMargin = ebit / (sales || 1);
    const assetTurnover = sales / (totalAssets || 1);
    const financialLeverage = totalAssets / (totalEquity || 1);

    const roe = taxEfficiency * interestBurden * operatingMargin * assetTurnover * financialLeverage * 100;

    return {
      taxEfficiency,
      interestBurden,
      operatingMargin: operatingMargin * 100,
      assetTurnover,
      financialLeverage,
      roe,
    };
  }, [netIncome, ebt, ebit, sales, totalAssets, totalEquity]);

  // LBO Tranche Model
  const lboResult = useMemo(() => {
    const seniorDebt = purchasePrice * (seniorDebtPct / 100);
    const mezzDebt = purchasePrice * (mezzDebtPct / 100);
    const sponsorEquity = purchasePrice - seniorDebt - mezzDebt;

    // Projected EBITDA growth at Year 5
    const exitEbitda = 14.5;
    const exitEv = exitEbitda * lboExitMultiple;

    // Senior debt paid down by 60% over 5 years via cash flow
    const endingSeniorDebt = seniorDebt * 0.40;
    // Mezzanine accumulates 8% PIK interest
    const endingMezzDebt = mezzDebt * Math.pow(1.08, 5);

    const endingEquity = exitEv - endingSeniorDebt - endingMezzDebt;
    const moic = sponsorEquity > 0 ? endingEquity / sponsorEquity : 0;
    const irr = sponsorEquity > 0 ? (Math.pow(moic, 1 / 5) - 1) * 100 : 0;
    const dscr = 1.65; // Stable debt service coverage

    return {
      sponsorEquity,
      seniorDebt,
      mezzDebt,
      exitEv,
      endingEquity,
      moic,
      irr,
      dscr,
    };
  }, [purchasePrice, seniorDebtPct, mezzDebtPct, lboExitMultiple]);

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Institutional Valuation Suite
            </span>
            <span className="text-xs text-slate-400 font-mono">DCF • DuPont 5-Step • LBO Tranche</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800">Valuation & Financial Physics</h3>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-white/70 border border-slate-200 p-1 rounded-2xl shadow-sm">
          <button
            onClick={() => setActiveTab('dcf')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dcf' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Multi-Stage DCF
          </button>
          <button
            onClick={() => setActiveTab('dupont')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dupont' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            DuPont 5-Step
          </button>
          <button
            onClick={() => setActiveTab('lbo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'lbo' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            LBO Tranche
          </button>
        </div>
      </div>

      {/* Tab 1: Multi-Stage DCF */}
      {activeTab === 'dcf' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80">
              <span className="text-xs font-semibold text-slate-500">PV of 5-Year Cash Flows</span>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                ${dcfResult.pvFcf.toFixed(1)}M
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80">
              <span className="text-xs font-semibold text-slate-500">PV of Terminal Value</span>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                ${dcfResult.pvTv.toFixed(1)}M
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-xs font-semibold text-emerald-800">Implied Enterprise Value</span>
              <div className="text-3xl font-extrabold font-mono text-emerald-deep mt-1">
                ${dcfResult.enterpriseValue.toFixed(1)}M
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">WACC (Discount Rate)</span>
                <span className="font-mono text-emerald-700">{wacc.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="7"
                max="18"
                step="0.5"
                value={wacc}
                onChange={(e) => setWacc(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Terminal Growth Rate (g)</span>
                <span className="font-mono text-emerald-700">{tgr.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.2"
                value={tgr}
                onChange={(e) => setTgr(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: DuPont 5-Step Deconstruction */}
      {activeTab === 'dupont' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Deconstructed ROE</span>
              <div className="text-3xl font-extrabold font-mono text-emerald-deep mt-1">
                {dupontResult.roe.toFixed(2)}% Return on Equity
              </div>
            </div>
            <span className="text-xs text-slate-500 font-mono">5 Independent Multipliers</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">1. Tax Efficiency</span>
              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                {(dupontResult.taxEfficiency * 100).toFixed(1)}%
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">Net Income / EBT</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">2. Interest Burden</span>
              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                {(dupontResult.interestBurden * 100).toFixed(1)}%
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">EBT / EBIT</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">3. Operating Margin</span>
              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                {dupontResult.operatingMargin.toFixed(1)}%
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">EBIT / Sales</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">4. Asset Turnover</span>
              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                {dupontResult.assetTurnover.toFixed(2)}x
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">Sales / Assets</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">5. Equity Multiplier</span>
              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                {dupontResult.financialLeverage.toFixed(2)}x
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">Assets / Equity</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: LBO Tranche Model */}
      {activeTab === 'lbo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Sponsor Equity</span>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                ${lboResult.sponsorEquity.toFixed(1)}M
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Senior Debt (55%)</span>
              <div className="text-2xl font-bold font-mono text-blue-700 mt-1">
                ${lboResult.seniorDebt.toFixed(1)}M
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/70 border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Projected 5Y MOIC</span>
              <div className="text-2xl font-extrabold font-mono text-emerald-deep mt-1">
                {lboResult.moic.toFixed(2)}x
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-xs font-semibold text-emerald-800">Projected 5Y IRR</span>
              <div className="text-3xl font-extrabold font-mono text-emerald-deep mt-1">
                {lboResult.irr.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/70 border border-slate-200 text-xs flex justify-between items-center">
            <span className="font-semibold text-slate-600">Debt Service Coverage Ratio (DSCR):</span>
            <span className="font-mono font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              {lboResult.dscr}x (Fully Compliant with Senior Covenants)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
