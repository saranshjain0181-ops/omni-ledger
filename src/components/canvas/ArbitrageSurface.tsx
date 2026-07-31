'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

export default function ArbitrageSurface() {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);

  const size = 20;
  const segments = 30;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos: number[] = [];
    const cols: number[] = [];
    const colorObj = new THREE.Color();

    for (let i = 0; i <= segments; i++) {
      for (let j = 0; j <= segments; j++) {
        const u = i / segments;
        const v = j / segments;
        const volume = u * 1000;
        const tokenCost = v * 5;
        const revenue = volume * 2;
        let margin = 80 - ((tokenCost * volume) / (revenue || 1)) * 100;
        if (margin < -20) margin = -20;

        const x = (u - 0.5) * size;
        const y = margin / 10;
        const z = (v - 0.5) * size;
        pos.push(x, y, z);

        if (margin > 40) colorObj.setHex(0x10B981);
        else if (margin > 0) colorObj.setHex(0xF59E0B);
        else colorObj.setHex(0xFF6B6B);
        cols.push(colorObj.r, colorObj.g, colorObj.b);
      }
    }

    const indices: number[] = [];
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < segments; j++) {
        const a = i * (segments + 1) + j;
        const b = i * (segments + 1) + j + 1;
        const c = (i + 1) * (segments + 1) + j;
        const d = (i + 1) * (segments + 1) + j + 1;
        indices.push(a, b, d, a, d, c);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group rotation={[0.2, -Math.PI / 4, 0]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} transparent opacity={0.9} roughness={0.4} />
      </mesh>
      <mesh ref={wireRef} geometry={geometry}>
        <meshBasicMaterial color="#000000" wireframe transparent opacity={0.08} />
      </mesh>
      <axesHelper args={[15]} />
      <Html position={[size / 2 + 1, 0, 0]}>
        <div style={{ color: '#333', fontSize: '12px', fontWeight: 'bold' }}>Volume (X)</div>
      </Html>
      <Html position={[0, 10, 0]}>
        <div style={{ color: '#333', fontSize: '12px', fontWeight: 'bold' }}>Margin (Y)</div>
      </Html>
      <Html position={[0, 0, size / 2 + 1]}>
        <div style={{ color: '#333', fontSize: '12px', fontWeight: 'bold' }}>Token Cost (Z)</div>
      </Html>
    </group>
  );
}
