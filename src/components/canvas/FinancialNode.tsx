'use client';

import React, { useRef, useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';

export type NodeType = 'Revenue' | 'Expense' | 'Treasury' | 'Valuation';

export interface FinancialNodeData {
  id: string;
  label: string;
  value: string;
  type: NodeType;
  position: [number, number, number];
}

interface FinancialNodeProps {
  id: string;
  label: string;
  value: string;
  type: NodeType;
  position: [number, number, number];
  onDrag?: (id: string, position: [number, number, number]) => void;
  onSelect?: (id: string) => void;
  onPortClick?: (id: string, portType: 'in' | 'out') => void;
  isSelected?: boolean;
}

const colors: Record<NodeType, { bg: string; border: string; glow: number }> = {
  Revenue: { bg: '#10b981', border: '#059669', glow: 0x10b981 }, // Brilliant Emerald
  Expense: { bg: '#ff6b6b', border: '#ef4444', glow: 0xff6b6b }, // Vivid Coral
  Treasury: { bg: '#f59e0b', border: '#d97706', glow: 0xf59e0b }, // Radiant Gold
  Valuation: { bg: '#3b82f6', border: '#2563eb', glow: 0x3b82f6 }, // Electric Azure
};

export default function FinancialNode({
  id,
  label,
  value,
  type,
  position,
  onDrag,
  onSelect,
  onPortClick,
  isSelected = false,
}: FinancialNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), -position[1]));

  const colorConfig = colors[type];

  // Pointer-based 3D plane dragging
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    onSelect?.(id);
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId);
    setIsDragging(false);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isDragging && onDrag) {
      e.stopPropagation();
      const intersection = new THREE.Vector3();
      e.ray.intersectPlane(dragPlaneRef.current, intersection);
      if (intersection) {
        onDrag(id, [intersection.x, position[1], intersection.z]);
      }
    }
  };

  return (
    <group
      position={position}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
    >
      {/* Main Tactile Node Block */}
      <RoundedBox
        ref={meshRef}
        args={[2.6, 1.2, 1.2]}
        radius={0.15}
        smoothness={4}
        scale={hovered ? 1.05 : 1.0}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(false);
        }}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={colorConfig.bg}
          emissive={colorConfig.bg}
          emissiveIntensity={hovered ? 0.6 : isSelected ? 0.4 : 0.15}
          roughness={0.15}
          metalness={0.1}
          transmission={0.4}
          thickness={1.2}
          transparent
          opacity={0.92}
        />

        {/* Selection Indicator Ring */}
        {isSelected && (
          <mesh>
            <boxGeometry args={[2.75, 1.35, 1.35]} />
            <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.6} />
          </mesh>
        )}
      </RoundedBox>

      {/* Input Port (Left) */}
      <mesh
        position={[-1.35, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onPortClick?.(id, 'in');
        }}
        onPointerOver={() => setHovered(true)}
      >
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#3b82f6" emissiveIntensity={0.8} />
      </mesh>

      {/* Output Port (Right) */}
      <mesh
        position={[1.35, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onPortClick?.(id, 'out');
        }}
        onPointerOver={() => setHovered(true)}
      >
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#10b981" emissiveIntensity={0.8} />
      </mesh>

      {/* Bright Frosted Glass HTML Label */}
      <Html position={[0, 0.95, 0]} center transform distanceFactor={14} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '6px 12px',
            borderRadius: '12px',
            border: `1.5px solid ${colorConfig.bg}`,
            boxShadow: '0 8px 20px -4px rgba(0,0,0,0.1)',
            minWidth: '130px',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            userSelect: 'none',
          }}
        >
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {label}
          </div>
          <div style={{ fontSize: '15px', color: '#0f172a', fontWeight: 800, fontFamily: 'monospace', marginTop: '2px' }}>
            {value}
          </div>
        </div>
      </Html>
    </group>
  );
}
