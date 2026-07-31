'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ParticleCloud() {
  const count = 1000;
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const colorObj = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const u1 = Math.random();
      const u2 = Math.random();
      const z0 = Math.sqrt(-2.0 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2.0 * Math.PI * u2);
      const v1 = Math.random();
      const v2 = Math.random();
      const z1 = Math.sqrt(-2.0 * Math.log(Math.max(v1, 1e-10))) * Math.cos(2.0 * Math.PI * v2);

      pos[i * 3] = z0 * 3;
      pos[i * 3 + 1] = (Math.random() - 0.4) * 10;
      pos[i * 3 + 2] = z1 * 3;

      const y = pos[i * 3 + 1];
      if (y > 2) colorObj.setHex(0x10B981);
      else if (y > 0) colorObj.setHex(0xF59E0B);
      else colorObj.setHex(0xFF6B6B);

      cols[i * 3] = colorObj.r;
      cols[i * 3 + 1] = colorObj.g;
      cols[i * 3 + 2] = colorObj.b;
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
      const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const time = state.clock.getElapsedTime();
      for (let i = 0; i < count; i++) {
        posAttr.setY(i, posAttr.getY(i) + Math.sin(time * 2 + i) * 0.002);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
