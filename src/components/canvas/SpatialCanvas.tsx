'use client';

import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { MapControls, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import FinancialNode from './FinancialNode';
import WireConnection from './WireConnection';
import ArbitrageSurface from './ArbitrageSurface';
import ParticleCloud from './ParticleCloud';

const GridFloor = () => {
  return (
    <gridHelper args={[100, 100, 0x93c5fd, 0xe0f2fe]} position={[0, -0.5, 0]} />
  );
};

export default function SpatialCanvas() {
  const [nodes, setNodes] = useState([
    { id: '1', label: 'Subscription Revenue', value: '$1.2M', type: 'Revenue', position: [-5, 2, -2] },
    { id: '2', label: 'Compute Costs', value: '$800k', type: 'Expense', position: [0, 2, -5] },
    { id: '3', label: 'Treasury Reserves', value: '$4.5M', type: 'Treasury', position: [5, 2, 0] },
    { id: '4', label: 'Enterprise Value', value: '$25M', type: 'Valuation', position: [0, 5, 2] },
  ]);

  const handleDrag = (id: string, newPosition: [number, number, number]) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, position: newPosition } : n));
  };

  return (
    <div style={{ width: '100%', height: '100vh', background: 'linear-gradient(to bottom, #f0f9ff, #ecfdf5)' }}>
      <Canvas frameloop="demand" camera={{ position: [0, 10, 15], fov: 50 }} shadows>
        <color attach="background" args={['#f0f9ff']} />
        
        {/* Lighting */}
        <ambientLight intensity={0.6} color="#ffffff" />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        
        {/* Environment */}
        <GridFloor />
        
        {/* Controls */}
        <MapControls enableDamping dampingFactor={0.05} />

        {/* Nodes */}
        {nodes.map(node => (
          <FinancialNode 
            key={node.id}
            id={node.id}
            label={node.label}
            value={node.value}
            type={node.type as any}
            position={node.position as [number, number, number]}
            onDrag={handleDrag}
          />
        ))}

        {/* Wires */}
        <WireConnection start={nodes[0].position as [number, number, number]} end={nodes[1].position as [number, number, number]} type="revenue" />
        <WireConnection start={nodes[1].position as [number, number, number]} end={nodes[2].position as [number, number, number]} type="expense" />
        <WireConnection start={nodes[2].position as [number, number, number]} end={nodes[3].position as [number, number, number]} type="revenue" />

        {/* Other Visualizations */}
        <group position={[-15, 0, 10]}>
          <ArbitrageSurface />
        </group>
        
        <group position={[15, 0, 10]}>
          <ParticleCloud />
        </group>

      </Canvas>
    </div>
  );
}
