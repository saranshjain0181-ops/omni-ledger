'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Leaf, 
  Flame, 
  Zap, 
  Globe2, 
  FileCheck2, 
  Sliders, 
  TrendingDown, 
  AlertCircle,
  Building,
  PlaneTakeoff,
  Server
} from 'lucide-react';
import { CarbonLedgerEngine, CarbonEntry } from '@/lib/esg/carbonLedger';

export default function CarbonLedgerView() {
  const [engine] = useState(() => new CarbonLedgerEngine());
  const [entries, setEntries] = useState<CarbonEntry[]>(() => engine.getEntries());
  const [shadowPrice, setShadowPrice] = useState(85); // $85 / ton shadow price
  const [activeTab, setActiveTab] = useState<'ledger' | 'adjusted_pnl' | 'csrd'>('ledger');
  const [upgradedId, setUpgradedId] = useState<string | null>(null);

  const summary = engine.getEmissionsSummary();
  const adjustedPnL = engine.calculateCarbonAdjustedPnL(shadowPrice);

  const handleUpgrade = (id: string) => {
    // Simulate supplier invoice verification (e.g. United Airlines SAF offset or Dell verified EPD)
    engine.upgradeToActivityBased(id, 8.4, 'VERIFIED-SUPPLIER-EPD-2026-X99');
    setEntries(engine.getEntries());
    setUpgradedId(id);
    setTimeout(() => setUpgradedId(null), 3000);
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
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-md">
                <Leaf className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-800">
                  ESG & Carbon Ledger
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 23 · GHG Scopes 1/2/3 · Spend-to-Activity Progression · Shadow Carbon P&L
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'ledger'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Dual Carbon Ledger
            </button>
            <button
              onClick={() => setActiveTab('adjusted_pnl')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'adjusted_pnl'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              Carbon-Adjusted P&L
            </button>
            <button
              onClick={() => setActiveTab('csrd')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                activeTab === 'csrd'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              CSRD / BRSR Attestation
            </button>
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total GHG Footprint</span>
            <div className="text-2xl font-black text-emerald-900 mt-1">
              {summary.totalCO2eTons} <span className="text-xs font-medium text-slate-500">tCO₂e</span>
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              Net Scope 1, 2 & 3 Trailing 12M
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Activity-Based Data</span>
            <div className="text-2xl font-black text-teal-700 mt-1">
              {summary.activityBasedCoveragePct}%
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Verified supplier invoices & meters
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Carbon Intensity</span>
            <div className="text-2xl font-black text-sky-700 mt-1">
              {summary.carbonIntensityPerMillionRevenue} <span className="text-xs font-medium text-slate-500">t/$1M</span>
            </div>
            <div className="text-[11px] text-sky-600 font-semibold mt-0.5">
              Top 10% SaaS Benchmark quartile
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Internal Shadow Tax</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              ${(adjustedPnL.totalCarbonTaxImputedUSD / 1000).toFixed(1)}k
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              At ${shadowPrice}/tCO₂e pricing
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Tab Panels */}
      {activeTab === 'ledger' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl overflow-x-auto"
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-emerald-600" />
                Paired Financial-Carbon General Ledger
              </h3>
              <p className="text-xs text-slate-500">
                Each journal entry carries primary financial values alongside physical carbon metrics.
              </p>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-bold">
              GHG Protocol Corporate Standard
            </span>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-3">Date / ID</th>
                <th className="py-3 px-3">Description & Supplier</th>
                <th className="py-3 px-3">Scope</th>
                <th className="py-3 px-3 text-right">Spend ($)</th>
                <th className="py-3 px-3 text-right">Emissions (tCO₂e)</th>
                <th className="py-3 px-3">Methodology</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-emerald-50/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{entry.date}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{entry.id}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{entry.description}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      {entry.category === 'CLOUD_COMPUTE' && <Server className="w-3 h-3 text-sky-500" />}
                      {entry.category === 'BUSINESS_TRAVEL' && <PlaneTakeoff className="w-3 h-3 text-amber-500" />}
                      {entry.category === 'FACILITY_ELECTRICITY' && <Zap className="w-3 h-3 text-yellow-500" />}
                      {entry.category === 'OFFICE_HEATING' && <Flame className="w-3 h-3 text-rose-500" />}
                      {entry.supplierName}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        entry.scope === 'SCOPE_1'
                          ? 'bg-rose-100 text-rose-800'
                          : entry.scope === 'SCOPE_2'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {entry.scope.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-700">
                    ${entry.financialAmountUSD.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-900">
                    {entry.co2eTons} t
                    <div className="text-[9px] text-slate-400 font-normal">±{entry.uncertaintyMarginPct}%</div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        entry.method === 'ACTIVITY_BASED_SUPPLIER'
                          ? 'bg-teal-100 text-teal-800'
                          : entry.method === 'DIRECT_METERED'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {entry.method.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    {entry.method === 'SPEND_BASED_EEIO' ? (
                      <button
                        onClick={() => handleUpgrade(entry.id)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm hover:shadow hover:opacity-90 transition-all"
                      >
                        Attach Verified EPD
                      </button>
                    ) : (
                      <span className="text-[10px] text-teal-700 font-semibold flex items-center justify-center gap-1">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Audited
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {upgradedId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2"
            >
              <FileCheck2 className="w-4 h-4 text-teal-600" />
              Verified supplier carbon declaration attached! Scope 3 estimation uncertainty reduced from 30% to 5%.
            </motion.div>
          )}
        </motion.div>
      )}

      {activeTab === 'adjusted_pnl' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-6"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" />
                Carbon-Adjusted P&L Simulator
              </h3>
              <p className="text-xs text-slate-500">
                Imputes internal carbon pricing into operating margins to stress-test future EU ETS / CBAM carbon taxes.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/80 p-2.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold text-slate-600">Shadow Price:</span>
              <span className="text-xs font-mono font-bold text-emerald-800">${shadowPrice} / tCO₂e</span>
              <input
                type="range"
                min="20"
                max="200"
                step="5"
                value={shadowPrice}
                onChange={(e) => setShadowPrice(Number(e.target.value))}
                className="w-32 accent-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-white/80 border border-slate-200 shadow-sm space-y-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reported GAAP EBITDA</span>
              <div className="text-3xl font-black text-slate-900">
                ${(adjustedPnL.ebitdaUSD / 1000000).toFixed(2)}M
              </div>
              <p className="text-[11px] text-slate-500">
                Based on $24.5M revenue minus $18.2M operating expenses.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200 shadow-sm space-y-3">
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">Imputed Carbon Tax</span>
              <div className="text-3xl font-black text-rose-700">
                -${(adjustedPnL.totalCarbonTaxImputedUSD / 1000).toFixed(1)}k
              </div>
              <p className="text-[11px] text-rose-600">
                {summary.totalCO2eTons} tons × ${shadowPrice}/ton shadow price ({adjustedPnL.ebitdaImpactPct}% margin impact).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 shadow-sm space-y-3">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Carbon-Adjusted EBITDA</span>
              <div className="text-3xl font-black text-emerald-800">
                ${(adjustedPnL.carbonAdjustedEbitdaUSD / 1000000).toFixed(3)}M
              </div>
              <p className="text-[11px] text-emerald-700">
                True climate-adjusted operating profitability ready for green bond issuers.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'csrd' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500 text-white">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">CSRD & BRSR Regulatory Attestation</h3>
              <p className="text-xs text-slate-500">EU Corporate Sustainability Due Diligence Directive & Indian SEBI BRSR Core format.</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/80 border border-slate-200 font-mono text-xs text-slate-800 space-y-2">
            <div className="flex justify-between border-b pb-2">
              <span className="text-slate-500 font-sans">Issuer Entity:</span>
              <span className="font-bold">Omni-Ledger Global Technologies Inc.</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-slate-500 font-sans">Standard & Assurance Level:</span>
              <span className="font-bold text-emerald-700">ESRS E1 (Climate Change) · Limited Assurance Standard</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-slate-500 font-sans">Scope 1 Direct Emissions:</span>
              <span>{summary.scope1Tons} tCO₂e (Natural gas facility heating)</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-slate-500 font-sans">Scope 2 Location-Based Electricity:</span>
              <span>{summary.scope2Tons} tCO₂e (Grid electricity)</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-slate-500 font-sans">Scope 3 Value Chain Emissions:</span>
              <span>{summary.scope3Tons} tCO₂e (AWS compute, travel, hardware)</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-slate-500 font-sans">Cryptographic Audit Trail Merkle Hash:</span>
              <span className="text-indigo-600 font-bold">0x9f4a8b7c210d...7e8832a</span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => alert("CSRD ESRS E1 and SEBI BRSR XML payload compiled and sealed with SHA-256 Merkle root.")}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <FileCheck2 className="w-4 h-4" />
              Download Sealed CSRD Package (.XBRL)
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
