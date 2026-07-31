'use client'
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Copy, CheckCircle2 } from 'lucide-react';

export default function CalculatorPanel() {
  const [cac, setCac] = useState(1500);
  const [arpa, setArpa] = useState(500);
  const [grossMargin, setGrossMargin] = useState(80);
  const [churnRate, setChurnRate] = useState(2.5);
  
  const [copied, setCopied] = useState(false);

  // Math
  const ltv = (arpa * (grossMargin / 100)) / (churnRate / 100);
  const ratio = ltv / cac;

  const handleCopy = () => {
    navigator.clipboard.writeText(`LTV: $${ltv.toFixed(2)} | CAC: $${cac} | Ratio: ${ratio.toFixed(2)}x`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/10 max-w-4xl mx-auto bg-slate-900/50">
      <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-4">
        <div className="bg-azure-500/20 p-3 rounded-xl border border-azure-500/30">
          <Calculator className="text-azure-400" size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">SaaS LTV/CAC Calculator</h2>
          <p className="text-slate-400 text-sm">Dynamic unit economics model</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-bold text-slate-300 block mb-2">Customer Acquisition Cost (CAC) - $</label>
            <input 
              type="number" value={cac} onChange={(e) => setCac(Number(e.target.value))}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white font-mono outline-none focus:border-azure-500 transition-colors"
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-300 block mb-2">Avg Revenue Per Account (ARPA) - $</label>
            <input 
              type="number" value={arpa} onChange={(e) => setArpa(Number(e.target.value))}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white font-mono outline-none focus:border-azure-500 transition-colors"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-slate-300 block mb-2">Gross Margin (%)</label>
              <input 
                type="number" value={grossMargin} onChange={(e) => setGrossMargin(Number(e.target.value))}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white font-mono outline-none focus:border-azure-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-300 block mb-2">Churn Rate (%)</label>
              <input 
                type="number" step="0.1" value={churnRate} onChange={(e) => setChurnRate(Number(e.target.value))}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white font-mono outline-none focus:border-azure-500 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-azure-500/10 rounded-full blur-[80px]" />
          
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Results</h3>
              <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
                {copied ? <CheckCircle2 size={18} className="text-emerald-400" /> : <Copy size={18} />}
              </button>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-slate-400 font-medium">Lifetime Value (LTV)</span>
                <span className="text-2xl font-bold font-mono text-white">${ltv.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-slate-400 font-medium">CAC Payback Period</span>
                <span className="text-xl font-bold font-mono text-white">{((cac / (arpa * (grossMargin/100)))).toFixed(1)} months</span>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center relative z-10 bg-black/20 p-4 rounded-xl border border-white/5">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">LTV : CAC Ratio</p>
            <motion.div 
              key={ratio}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-6xl font-bold font-mono drop-shadow-xl ${ratio >= 3 ? 'text-emerald-400' : ratio >= 1 ? 'text-gold-400' : 'text-coral-400'}`}
            >
              {ratio.toFixed(1)}x
            </motion.div>
            <p className={`text-sm mt-2 font-medium ${ratio >= 3 ? 'text-emerald-400/80' : ratio >= 1 ? 'text-gold-400/80' : 'text-coral-400/80'}`}>
              {ratio >= 3 ? 'Excellent (Sustainable Growth)' : ratio >= 1 ? 'Marginal (Monitor closely)' : 'Unsustainable (Burning Cash)'}
            </p>
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-500 font-mono text-center">
        Formula: LTV = [ ARPA × (Gross Margin %) ] ÷ (Churn Rate %)
      </div>
    </div>
  );
}
