'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import * as THREE from 'three';
import FinancialNode, { FinancialNodeData, NodeType } from './FinancialNode';
import WireConnection from './WireConnection';
import ArbitrageSurface from './ArbitrageSurface';
import ParticleCloud from './ParticleCloud';
import { Plus, RefreshCw, Trash2, Zap, Link, Layers } from 'lucide-react';

interface WireData {
  id: string;
  startId: string;
  endId: string;
  type: 'revenue' | 'expense';
}

const initialNodes: FinancialNodeData[] = [
  { id: 'node-rev', label: 'Subscription ARR', value: '$28.8M', type: 'Revenue', position: [-6, 2, -2] },
  { id: 'node-cogs', label: 'Compute & COGS', value: '$6.2M', type: 'Expense', position: [-1, 2, -4] },
  { id: 'node-treasury', label: 'Treasury Vault', value: '$4.5M', type: 'Treasury', position: [4, 2, 0] },
  { id: 'node-val', label: 'Enterprise Value', value: '$148.5M', type: 'Valuation', position: [0, 4, 3] },
];

const initialWires: WireData[] = [
  { id: 'wire-1', startId: 'node-rev', endId: 'node-cogs', type: 'revenue' },
  { id: 'wire-2', startId: 'node-cogs', endId: 'node-treasury', type: 'expense' },
  { id: 'wire-3', startId: 'node-treasury', endId: 'node-val', type: 'revenue' },
];

export default function SpatialCanvas() {
  const [nodes, setNodes] = useState<FinancialNodeData[]>(initialNodes);
  const [wires, setWires] = useState<WireData[]>(initialWires);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [wireDraftSource, setWireDraftSource] = useState<string | null>(null);
  const [showArbitrageSurface, setShowArbitrageSurface] = useState(true);
  const [showParticleCloud, setShowParticleCloud] = useState(true);

  const handleDrag = useCallback((id: string, newPosition: [number, number, number]) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, position: newPosition } : n)));
  }, []);

  const handlePortClick = useCallback((nodeId: string, portType: 'in' | 'out') => {
    if (!wireDraftSource) {
      setWireDraftSource(nodeId);
    } else {
      if (wireDraftSource !== nodeId) {
        // Connect wire
        const sourceNode = nodes.find((n) => n.id === wireDraftSource);
        const wireType = sourceNode?.type === 'Expense' ? 'expense' : 'revenue';
        const newWire: WireData = {
          id: `wire-${Date.now()}`,
          startId: wireDraftSource,
          endId: nodeId,
          type: wireType,
        };
        setWires((prev) => [...prev, newWire]);
      }
      setWireDraftSource(null);
    }
  }, [wireDraftSource, nodes]);

  const addNode = (type: NodeType) => {
    const x = (Math.random() - 0.5) * 8;
    const z = (Math.random() - 0.5) * 8;
    const defaults: Record<NodeType, { label: string; val: string }> = {
      Revenue: { label: 'New Revenue Inflow', val: '$1.5M' },
      Expense: { label: 'Operational Expense', val: '$450K' },
      Treasury: { label: 'T-Bill Reserve', val: '$2.0M' },
      Valuation: { label: 'Discounted Sink', val: '$12.0M' },
    };

    const newNode: FinancialNodeData = {
      id: `node-${Date.now()}`,
      label: defaults[type].label,
      value: defaults[type].val,
      type,
      position: [x, 2, z],
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const deleteSelected = () => {
    if (!selectedNodeId) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
    setWires((prev) => prev.filter((w) => w.startId !== selectedNodeId && w.endId !== selectedNodeId));
    setSelectedNodeId(null);
  };

  const resetCanvas = () => {
    setNodes(initialNodes);
    setWires(initialWires);
    setSelectedNodeId(null);
    setWireDraftSource(null);
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-gradient-to-b from-sky-50 via-emerald-50/40 to-slate-50">
      {/* 3D Canvas Canvas Scene */}
      <Canvas
        camera={{ position: [0, 12, 16], fov: 48 }}
        shadows
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#f8fafc']} />

        {/* Ambient & Directional Physical Lighting */}
        <ambientLight intensity={0.8} color="#ffffff" />
        <directionalLight
          position={[15, 25, 12]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />
        <pointLight position={[-10, 8, -10]} intensity={0.4} color="#38bdf8" />
        <pointLight position={[10, 8, 10]} intensity={0.4} color="#34d399" />

        {/* Floor Grid */}
        <gridHelper args={[60, 60, 0x10b981, 0xe2e8f0]} position={[0, -0.2, 0]} />

        {/* Orbit / Map Controls */}
        <MapControls enableDamping dampingFactor={0.06} maxPolarAngle={Math.PI / 2.1} minDistance={5} maxDistance={50} />

        {/* Financial Nodes */}
        {nodes.map((node) => (
          <FinancialNode
            key={node.id}
            id={node.id}
            label={node.label}
            value={node.value}
            type={node.type}
            position={node.position}
            onDrag={handleDrag}
            onSelect={(id) => setSelectedNodeId(id)}
            onPortClick={handlePortClick}
            isSelected={selectedNodeId === node.id}
          />
        ))}

        {/* Dynamic Glowing Bezier Curve Wires */}
        {wires.map((wire) => {
          const startNode = nodes.find((n) => n.id === wire.startId);
          const endNode = nodes.find((n) => n.id === wire.endId);
          if (!startNode || !endNode) return null;

          return (
            <WireConnection
              key={wire.id}
              start={startNode.position}
              end={endNode.position}
              type={wire.type}
            />
          );
        })}

        {/* 3D Arbitrage Mesh */}
        {showArbitrageSurface && (
          <group position={[-14, 0, 8]}>
            <ArbitrageSurface />
          </group>
        )}

        {/* Stochastic Particle Cloud */}
        {showParticleCloud && (
          <group position={[14, 0, 8]}>
            <ParticleCloud />
          </group>
        )}
      </Canvas>

      {/* Floating Canvas Controls Toolbar */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2">
        <div className="glass-panel p-1.5 rounded-2xl flex items-center gap-1 shadow-lg shadow-black/5">
          <button
            onClick={() => addNode('Revenue')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all border border-emerald-200"
          >
            <Plus size={14} /> Revenue
          </button>
          <button
            onClick={() => addNode('Expense')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-all border border-rose-200"
          >
            <Plus size={14} /> Expense
          </button>
          <button
            onClick={() => addNode('Treasury')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-all border border-amber-200"
          >
            <Plus size={14} /> Treasury
          </button>
          <button
            onClick={() => addNode('Valuation')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-all border border-blue-200"
          >
            <Plus size={14} /> Valuation
          </button>
        </div>

        {/* Actions */}
        <div className="glass-panel p-1.5 rounded-2xl flex items-center gap-1 shadow-lg shadow-black/5">
          {selectedNodeId && (
            <button
              onClick={deleteSelected}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
              title="Delete Selected Node"
            >
              <Trash2 size={15} />
            </button>
          )}
          <button
            onClick={resetCanvas}
            className="p-2 rounded-xl bg-white/60 hover:bg-white text-slate-600 transition-colors"
            title="Reset to Default Topology"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Wire Connection Status Banner */}
      {wireDraftSource && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 bg-emerald-600 text-white px-4 py-2 rounded-2xl text-xs font-bold shadow-xl flex items-center gap-2 animate-bounce">
          <Link size={14} /> Click destination node port to complete wire connection
        </div>
      )}

      {/* Viewport Toggles Bottom Left */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
        <div className="glass-panel px-3 py-1.5 rounded-2xl flex items-center gap-3 text-xs text-slate-600 font-medium shadow-sm">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showArbitrageSurface}
              onChange={(e) => setShowArbitrageSurface(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            Arbitrage Surface
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showParticleCloud}
              onChange={(e) => setShowParticleCloud(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            Monte Carlo Cloud
          </label>
        </div>
      </div>

      {/* Canvas Instruction Helper Bottom Right */}
      <div className="absolute bottom-4 right-4 z-20 glass-panel px-4 py-2 rounded-2xl text-[11px] text-slate-500 font-medium">
        <span>Click node to select • Drag to translate • Click spheres to wire</span>
      </div>
    </div>
  );
}
