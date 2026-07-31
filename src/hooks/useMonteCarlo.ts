'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { SimulationParams, SimulationResult } from '../workers/montecarlo.worker';

type MCState = 'idle' | 'running' | 'complete' | 'error';

export function useMonteCarlo() {
  const [state, setState] = useState<MCState>('idle');
  const [error, setError] = useState<string | null>(null);
  
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    workerRef.current = new Worker(new URL('../workers/montecarlo.worker.ts', import.meta.url), {
        type: 'module'
    });

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const runSimulation = useCallback((params: SimulationParams): Promise<SimulationResult> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current) {
        reject(new Error('Worker not initialized'));
        return;
      }

      setState('running');
      setError(null);

      const handler = (e: MessageEvent) => {
        const { type, data, error: err } = e.data;
        if (type === 'result') {
          setState('complete');
          workerRef.current?.removeEventListener('message', handler);
          resolve(data as SimulationResult);
        } else if (type === 'error') {
          setState('error');
          setError(err);
          workerRef.current?.removeEventListener('message', handler);
          reject(new Error(err));
        }
      };

      workerRef.current.addEventListener('message', handler);
      workerRef.current.postMessage({ type: 'run', params });
    });
  }, []);

  return { state, error, runSimulation };
}
