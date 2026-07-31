'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { QuadraticBezierLine } from '@react-three/drei';
import * as THREE from 'three';

interface WireConnectionProps {
  start: [number, number, number];
  end: [number, number, number];
  type: 'revenue' | 'expense';
}

export default function WireConnection({ start, end, type }: WireConnectionProps) {
  const lineRef = useRef<any>(null);
  const color = type === 'revenue' ? '#10B981' : '#FF6B6B';

  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    Math.max(start[1], end[1]) + 2, // curve upwards
    (start[2] + end[2]) / 2,
  ];

  useFrame((state, delta) => {
    if (lineRef.current) {
      lineRef.current.material.dashOffset -= delta * 2;
    }
  });

  return (
    <QuadraticBezierLine
      ref={lineRef}
      start={start}
      end={end}
      mid={mid}
      color={color}
      lineWidth={2.5}
      dashed
      dashScale={20}
      dashSize={2}
      dashOffset={0}
      transparent
      opacity={0.8}
    />
  );
}
