'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  AlertOctagon,
  ShieldAlert,
  Users,
  Building2,
  CreditCard,
  PhoneCall,
  CheckCircle2,
  Lock,
  ArrowRight,
  Flame,
  Sparkles
} from 'lucide-react';
import {
  CounterpartyRiskGraphEngine,
  GraphNode,
  GraphEdge,
  BankDetailChangeAlert
} from '@/lib/counterparty/riskGraph';

export default function RiskGraphView() {
  const engine = useMemo(() => new CounterpartyRiskGraphEngine(), []);
  const [nodes] = useState<GraphNode[]>(() => engine.getNodes());
  const [edges] = useState<GraphEdge[]>(() => engine.getEdges());
  const [alerts, setAlerts] = useState<BankDetailChangeAlert[]>(() => engine.getAlerts());
  const [selectedNode, setSelectedNode] = useState<GraphNode>(nodes[1]); // Default to critical vendor

  const handleVerifyCallback = (alertId: string) => {
    engine.verifyCallback(alertId);
    setAlerts([...engine.getAlerts()]);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-600 flex items-center justify-center text-white shadow-md">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Counterparty Risk Graph & BEC Defense</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                GRAPH ENTITY RESOLUTION
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Uncovering hidden relationships: employee-vendor bank account collisions, circular flows, and wire redirection fraud.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-rose-50 px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-900 text-xs font-semibold">
          <AlertOctagon className="w-4 h-4 text-rose-600" />
          <span>Payment Gate Holds Active: {alerts.filter(a => a.paymentGateHoldActive).length}</span>
        </div>
      </div>

      {/* BEC Wire Diversion Alert Banner */}
      {alerts.map((al) => (
        <div
          key={al.alertId}
          className={`p-5 rounded-3xl border backdrop-blur-xl transition-all shadow-md ${
            al.paymentGateHoldActive
              ? 'bg-rose-500/10 border-rose-500/40 text-rose-950'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                al.paymentGateHoldActive ? 'bg-rose-500/20 text-rose-600' : 'bg-emerald-500/20 text-emerald-600'
              }`}>
                {al.paymentGateHoldActive ? <AlertOctagon className="w-5 h-5 animate-pulse" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold">
                    {al.paymentGateHoldActive
                      ? `Critical BEC Defense Alert: ${al.vendorName}`
                      : `Verified Out-of-Band: ${al.vendorName}`}
                  </h4>
                  {al.paymentGateHoldActive && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-200 text-rose-900">
                      PAYMENT HOLD (48H COOLING-OFF)
                    </span>
                  )}
                </div>
                <p className="text-xs opacity-80 mt-0.5 font-mono">
                  Wire instructions changed from <span className="line-through">{al.oldIban}</span> to <span className="font-bold underline">{al.newIban}</span>.
                </p>
                <div className="text-[11px] mt-1 opacity-70">
                  Cooling-off window remaining: {al.coolingOffRemainingHours} hours · Out-of-band callback required before fund release.
                </div>
              </div>
            </div>

            {al.paymentGateHoldActive && (
              <button
                onClick={() => handleVerifyCallback(al.alertId)}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg flex items-center gap-1.5 transition-all flex-shrink-0"
              >
                <PhoneCall className="w-4 h-4" />
                Confirm Out-of-Band Callback
              </button>
            )}
          </div>
        </div>
      ))}

      {/* Network Nodes Grid & Investigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Nodes Cluster */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-rose-600" />
              Counterparty & Employee Entity Network
            </h4>
            <span className="text-xs font-mono text-slate-400">{nodes.length} resolved nodes</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nodes.map((n) => {
              const isSelected = selectedNode.id === n.id;
              return (
                <div
                  key={n.id}
                  onClick={() => setSelectedNode(n)}
                  className={`p-4 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-rose-50/90 border-rose-400 shadow-md ring-2 ring-rose-200'
                      : 'bg-white/80 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                      {n.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      n.riskLevel === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : n.riskLevel === 'HIGH'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      Risk: {n.riskScore}/100
                    </span>
                  </div>

                  <h5 className="text-xs font-bold text-slate-800 mt-2">{n.label}</h5>
                  <div className="text-[10px] font-mono text-slate-500 mt-1 space-y-0.5">
                    {n.details.bankAccount && <div>Bank: {n.details.bankAccount}</div>}
                    {n.details.emailDomain && <div>Domain: {n.details.emailDomain}</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Suspicious Edges List */}
          <div className="pt-3 border-t border-slate-200/80 space-y-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Traversed Graph Anomalies & Collisions
            </span>

            {edges.map((e, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold text-rose-900">
                  <span>Collision: {e.relationship.replace(/_/g, ' ')}</span>
                  <span className="text-[10px] font-mono">{e.source} ↔ {e.target}</span>
                </div>
                <p className="text-rose-800 text-[11px] leading-relaxed">{e.evidenceNote}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Entity Deep-Dive Card */}
        <div className="glass-panel p-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h4 className="text-sm font-bold text-slate-800">Entity Details</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              selectedNode.riskLevel === 'CRITICAL' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {selectedNode.riskLevel}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Entity Name</span>
              <p className="font-bold text-slate-800 mt-0.5">{selectedNode.label}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bank Routing / Account</span>
              <p className="font-mono font-bold text-slate-700 mt-0.5">{selectedNode.details.bankAccount || 'N/A'}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tax Identifier</span>
              <p className="font-mono text-slate-600 mt-0.5">{selectedNode.details.taxId || 'N/A'}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Digital Domain</span>
              <p className="font-mono text-slate-600 mt-0.5">{selectedNode.details.emailDomain || 'N/A'}</p>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Automated Security Action</span>
              <p className="text-slate-600 mt-1 text-[11px]">
                {selectedNode.riskScore > 70
                  ? 'All pending AP disbursements to this payee are gated under mandatory secondary controller verification.'
                  : 'Counterparty verified. Eligible for standard batch ACH/Wire execution.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
