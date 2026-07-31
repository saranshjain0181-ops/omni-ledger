'use client';

import React, { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useDrag } from '@use-gesture/react';

type NodeType = 'Revenue' | 'Expense' | 'Treasury' | 'Valuation';

interface FinancialNodeProps {
  id: string;
  label: string;
  value: string;
  type: NodeType;
  position: [number, number, number];
  onDrag?: (id: string, position: [number, number, number]) => void;
  onSelect?: (id: string) => void;
}

const colors: Record<NodeType, string> = {
  Revenue: '#10B981', // emerald
  Expense: '#FF6B6B', // coral
  Treasury: '#F59E0B', // gold
  Valuation: '#3B82F6', // azure
};

export default function FinancialNode({ id, label, value, type, position, onDrag, onSelect }: FinancialNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);
  const [pos, setPos] = useState<[number, number, number]>(position);

  const bind = useDrag(({ offset: [x, y], active }) => {
    // Basic drag implementation, translating 2D screen offset to 3D roughly
    const newPos: [number, number, number] = [position[0] + x * 0.05, position[1], position[2] + y * 0.05];
    setPos(newPos);
    if (active && onDrag) {
      onDrag(id, newPos);
    }
  });

  const scale = hovered ? 1.05 : 1;
  const color = colors[type];

  return (
    <group position={pos} {...(bind() as any)}>
      <RoundedBox
        ref={meshRef}
        args={[2, 1, 1]}
        radius={0.1}
        smoothness={4}
        scale={[scale, scale, scale]}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          setSelected(!selected);
          if (onSelect) onSelect(id);
        }}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : (selected ? 0.5 : 0.2)}
          transparent
          opacity={0.9}
        />
        {selected && (
           <mesh>
             <boxGeometry args={[2.1, 1.1, 1.1]} />
             <meshBasicMaterial color="#ffffff" wireframe />
           </mesh>
        )}
      </RoundedBox>
      <Html position={[0, 0.8, 0]} center transform style={{ pointerEvents: 'none' }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '4px 8px',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          minWidth: '100px',
          border: `2px solid ${color}`
        }}>
          <div style={{ fontSize: '10px', color: '#666', fontWeight: 'bold' }}>{label}</div>
          <div style={{ fontSize: '14px', color: '#000', fontWeight: 'bold' }}>{value}</div>
        </div>
      </Html>
    </group>
  );
}
