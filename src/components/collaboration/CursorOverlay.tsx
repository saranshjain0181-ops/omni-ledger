'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MousePointer2, UserCheck } from 'lucide-react';
import * as Y from 'yjs';

interface Collaborator {
  id: string;
  name: string;
  role: 'CFO' | 'CA Auditor' | 'VC Partner' | 'Lead Quant';
  color: string;
  x: number;
  y: number;
  activeCell?: string;
  lastActive: number;
}

const DEFAULT_USERS: Collaborator[] = [
  { id: 'usr-cfo', name: 'Elena Rostova', role: 'CFO', color: '#10b981', x: 280, y: 190, activeCell: 'ARR Q4', lastActive: Date.now() },
  { id: 'usr-ca', name: 'Rajesh Subramanian', role: 'CA Auditor', color: '#3b82f6', x: 740, y: 340, activeCell: 'ITC Match', lastActive: Date.now() },
  { id: 'usr-vc', name: 'Marcus Sterling', role: 'VC Partner', color: '#f59e0b', x: 510, y: 520, activeCell: 'LTV/CAC', lastActive: Date.now() },
];

export default function CursorOverlay() {
  const [remoteCursors, setRemoteCursors] = useState<Collaborator[]>(DEFAULT_USERS);
  const [localUser] = useState({
    id: `me-${Math.random().toString(36).substring(7)}`,
    name: 'You (Lead Quant)',
    role: 'Lead Quant',
    color: '#8b5cf6',
  });

  const ydocRef = useRef<Y.Doc | null>(null);

  useEffect(() => {
    // Initialize real Yjs document for CRDT synchronization
    const doc = new Y.Doc();
    ydocRef.current = doc;
    const ymap = doc.getMap('collaborators');

    // Handle local pointer broadcast
    const handlePointerMove = (e: MouseEvent) => {
      ymap.set(localUser.id, {
        ...localUser,
        x: e.clientX,
        y: e.clientY,
        lastActive: Date.now(),
      });
    };

    window.addEventListener('pointermove', handlePointerMove);

    // Observe CRDT state updates
    ymap.observe(() => {
      const peers: Collaborator[] = [];
      ymap.forEach((val: any, key: string) => {
        if (key !== localUser.id) {
          peers.push(val);
        }
      });
      if (peers.length > 0) {
        setRemoteCursors(peers);
      }
    });

    // Simulated multi-user collaborative telemetry when running standalone
    const interval = setInterval(() => {
      setRemoteCursors((prev) =>
        prev.map((cursor) => {
          const moveX = (Math.random() - 0.5) * 80;
          const moveY = (Math.random() - 0.5) * 60;

          let newX = cursor.x + moveX;
          let newY = cursor.y + moveY;

          if (typeof window !== 'undefined') {
            if (newX < 80) newX = 120;
            if (newX > window.innerWidth - 120) newX = window.innerWidth - 180;
            if (newY < 100) newY = 140;
            if (newY > window.innerHeight - 100) newY = window.innerHeight - 160;
          }

          return { ...cursor, x: newX, y: newY, lastActive: Date.now() };
        })
      );
    }, 1800);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      clearInterval(interval);
      doc.destroy();
    };
  }, [localUser]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {/* Remote Multiplayer Cursors */}
      <AnimatePresence>
        {remoteCursors.map((cursor) => (
          <motion.div
            key={cursor.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 1,
              scale: 1,
              x: cursor.x,
              y: cursor.y,
            }}
            transition={{
              x: { type: 'spring', stiffness: 70, damping: 25 },
              y: { type: 'spring', stiffness: 70, damping: 25 },
            }}
            className="absolute flex flex-col drop-shadow-md select-none"
          >
            <MousePointer2
              size={22}
              fill={cursor.color}
              color="#ffffff"
              strokeWidth={1.5}
              className="transform -rotate-12 -translate-x-1 -translate-y-1"
            />
            <div
              className="ml-4 mt-0.5 px-2.5 py-0.5 rounded-full rounded-tl-none text-[11px] font-bold text-white shadow-md flex items-center gap-1.5 whitespace-nowrap"
              style={{ backgroundColor: cursor.color }}
            >
              <span>{cursor.name}</span>
              <span className="opacity-75 font-normal text-[9px] border-l border-white/40 pl-1">
                {cursor.role}
              </span>
              {cursor.activeCell && (
                <span className="bg-black/20 px-1 rounded text-[9px] font-mono">
                  {cursor.activeCell}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
