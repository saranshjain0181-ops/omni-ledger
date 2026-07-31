'use client'
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MousePointer2 } from 'lucide-react';

const SIMULATED_USERS = [
  { id: 'cfo', name: 'Sarah (CFO)', color: '#10B981', initX: 100, initY: 100 },
  { id: 'ca', name: 'Rajesh (CA)', color: '#3B82F6', initX: 800, initY: 300 },
  { id: 'vc', name: 'Michael (VC)', color: '#F59E0B', initX: 400, initY: 600 }
];

export default function CursorOverlay() {
  const [cursors, setCursors] = useState(SIMULATED_USERS);

  useEffect(() => {
    const interval = setInterval(() => {
      setCursors(prev => prev.map(cursor => {
        // Random walk
        const moveX = (Math.random() - 0.5) * 150;
        const moveY = (Math.random() - 0.5) * 150;
        
        let newX = cursor.initX + moveX;
        let newY = cursor.initY + moveY;
        
        // Keep in bounds roughly
        if (newX < 0) newX = 50;
        if (newX > window.innerWidth) newX = window.innerWidth - 50;
        if (newY < 0) newY = 50;
        if (newY > window.innerHeight) newY = window.innerHeight - 50;
        
        return { ...cursor, initX: newX, initY: newY };
      }));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <AnimatePresence>
        {cursors.map(cursor => (
          <motion.div
            key={cursor.id}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              x: cursor.initX,
              y: cursor.initY
            }}
            transition={{ 
              opacity: { duration: 0.5 },
              x: { type: "spring", stiffness: 50, damping: 20 },
              y: { type: "spring", stiffness: 50, damping: 20 }
            }}
            className="absolute flex flex-col drop-shadow-lg"
          >
            <MousePointer2 
              size={24} 
              fill={cursor.color} 
              color="white" 
              strokeWidth={1.5}
              className="transform -rotate-12 -translate-x-1 -translate-y-1"
            />
            <div 
              className="ml-4 mt-1 px-2 py-1 rounded-full rounded-tl-none text-[10px] font-bold text-white shadow-sm"
              style={{ backgroundColor: cursor.color }}
            >
              {cursor.name}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
