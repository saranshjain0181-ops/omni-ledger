'use client'
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, ArrowRight } from 'lucide-react';

export default function DCFModel() {
  const [wacc, setWacc] = useState(12.5);
  const [tgr, setTgr] = useState(3.0);
  
  // Base FCF projection (simplified)
  const baseFcf = [10, 15, 22, 30, 40]; // millions
  
  const calculateEV = (w: number, g: number) => {
    let pvFcf = 0;
    const wRate = w / 100;
    const gRate = g / 100;
    
    // PV of explicit forecast
    baseFcf.forEach((fcf, i) => {
      pvFcf += fcf / Math.pow(1 + wRate, i + 1);
    });
    
    // Terminal Value
    const terminalFcf = baseFcf[baseFcf.length - 1] * (1 + gRate);
    const tv = terminalFcf / (wRate - gRate);
    const pvTv = tv / Math.pow(1 + wRate, baseFcf.length);
    
    return pvFcf + pvTv;
  };

  const baseEV = calculateEV(wacc, tgr);

  // Generate sensitivity matrix
  const waccRange = [wacc - 2, wacc - 1, wacc, wacc + 1, wacc + 2];
  const tgrRange = [tgr - 1, tgr - 0.5, tgr, tgr + 0.5, tgr + 1];

  const getHeatmapColor = (val: number, center: number) => {
    const diff = (val - center) / center;
    if (diff > 0.2) return 'bg-emerald-500/40 text-emerald-100';
    if (diff > 0.05) return 'bg-emerald-500/20 text-emerald-200';
    if (diff < -0.2) return 'bg-coral-500/40 text-coral-100';
    if (diff < -0.05) return 'bg-coral-500/20 text-coral-200';
    return 'bg-white/10 text-white font-bold border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]'; // Center/Neutral
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Calculator className="text-emerald-400" size={32} />
            Discounted Cash Flow (DCF)
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Enterprise Valuation & Sensitivity Analysis</p>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 px-6 py-3 rounded-2xl text-right">
          <p className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-1">Implied Enterprise Value</p>
          <p className="text-4xl font-bold text-white font-mono drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
            ${baseEV.toFixed(1)}M
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel p-6 rounded-2xl border border-white/10 bg-slate-900/50">
          <h3 className="text-lg font-bold text-white mb-6">Key Assumptions</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm text-slate-300">WACC (Discount Rate)</label>
                <span className="text-sm font-bold text-white">{wacc.toFixed(1)}%</span>
              </div>
              <input 
                type="range" min="5" max="25" step="0.5" value={wacc} 
                onChange={e => setWacc(Number(e.target.value))} 
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-azure-500" 
              />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm text-slate-300">Terminal Growth Rate</label>
                <span className="text-sm font-bold text-white">{tgr.toFixed(1)}%</span>
              </div>
              <input 
                type="range" min="0" max="8" step="0.5" value={tgr} 
                onChange={e => setTgr(Number(e.target.value))} 
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-azure-500" 
              />
            </div>
            
            <div className="pt-6 border-t border-white/10">
              <h4 className="text-sm font-bold text-slate-400 mb-4">FCF Projections (5Y)</h4>
              <div className="flex justify-between gap-2">
                {baseFcf.map((v, i) => (
                  <div key={i} className="text-center">
                    <p className="text-xs text-slate-500 mb-1">Y{i+1}</p>
                    <div className="bg-black/30 border border-white/5 rounded p-2 text-sm font-mono text-white">${v}M</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/10 bg-slate-900/50 overflow-x-auto">
          <h3 className="text-lg font-bold text-white mb-2">Sensitivity Matrix: Enterprise Value</h3>
          <p className="text-sm text-slate-400 mb-6">WACC vs. Terminal Growth Rate</p>
          
          <div className="min-w-[500px]">
            <div className="flex">
              <div className="w-24"></div>
              <div className="flex-1 text-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Terminal Growth Rate (TGR)</div>
            </div>
            
            <div className="flex">
              <div className="w-24 flex items-center justify-center transform -rotate-90 text-xs font-bold text-slate-400 uppercase tracking-wider">
                WACC
              </div>
              <div className="flex-1">
                {/* Header row */}
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {tgrRange.map(t => (
                    <div key={t} className="text-center text-sm font-bold text-slate-300">{t.toFixed(1)}%</div>
                  ))}
                </div>
                
                {/* Grid */}
                <div className="space-y-2">
                  {waccRange.map(w => (
                    <div key={w} className="flex items-center gap-4">
                      <div className="w-12 text-right text-sm font-bold text-slate-300 shrink-0">{w.toFixed(1)}%</div>
                      <div className="grid grid-cols-5 gap-2 flex-1">
                        {tgrRange.map(t => {
                          const ev = calculateEV(w, t);
                          return (
                            <div 
                              key={`${w}-${t}`} 
                              className={`p-3 rounded-xl text-center text-sm font-mono transition-colors ${getHeatmapColor(ev, baseEV)}`}
                            >
                              ${ev.toFixed(0)}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
