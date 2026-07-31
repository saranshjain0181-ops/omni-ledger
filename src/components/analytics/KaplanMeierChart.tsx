'use client'
import React from 'react';
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot } from 'recharts';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const data = Array.from({ length: 25 }).map((_, i) => {
  const month = i;
  const retention = 100 * Math.exp(-0.05 * month) - (Math.random() * 2);
  const upper = retention + (Math.sqrt(month) * 1.5);
  const lower = retention - (Math.sqrt(month) * 1.5);
  return {
    month,
    retention: Math.max(0, retention),
    upper: Math.min(100, upper),
    lower: Math.max(0, lower)
  };
});

const medianMonth = data.findIndex(d => d.retention < 50);

export default function KaplanMeierChart() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Activity className="text-emerald-400" size={32} />
            Customer Survival Analysis
          </h2>
          <p className="text-slate-400 mt-2 text-lg">Kaplan-Meier Estimator with 95% Confidence Intervals</p>
        </div>
        <div className="text-right bg-white/5 p-4 rounded-xl border border-white/10">
          <p className="text-slate-400 text-sm font-medium mb-1">Median Survival Time</p>
          <p className="text-3xl font-bold text-emerald-400 font-mono">{medianMonth > 0 ? medianMonth : '24+'} <span className="text-base font-sans text-emerald-400/70">Months</span></p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl border border-white/10 h-[500px] bg-slate-900/50"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" label={{ value: 'Months Since Acquisition', position: 'insideBottom', offset: -10, fill: 'rgba(255,255,255,0.5)' }} />
            <YAxis stroke="rgba(255,255,255,0.3)" tickFormatter={v => `${v}%`} domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '8px' }}
              formatter={(val: any, name: any) => [
                `${Number(val).toFixed(1)}%`,
                name === 'retention' ? 'Retention Rate' : name === 'upper' ? 'Upper Bound' : 'Lower Bound'
              ]}
            />
            
            <Area type="stepAfter" dataKey="upper" stroke="none" fill="#10B981" fillOpacity={0.1} />
            <Area type="stepAfter" dataKey="lower" stroke="none" fill="#0f172a" fillOpacity={1} />
            
            <Line type="stepAfter" dataKey="retention" stroke="#10B981" strokeWidth={3} dot={false} activeDot={{ r: 8, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }} />
            
            {medianMonth > 0 && (
              <>
                <ReferenceLine y={50} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
                <ReferenceLine x={medianMonth} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
                <ReferenceDot x={medianMonth} y={50} r={6} fill="#F59E0B" stroke="#fff" strokeWidth={2} />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
