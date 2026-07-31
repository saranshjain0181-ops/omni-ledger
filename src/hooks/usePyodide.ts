'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

type PyodideState = 'idle' | 'loading' | 'ready' | 'error';

interface Progress {
  stage: string;
  percent: number;
}

export function usePyodide() {
  const [state, setState] = useState<PyodideState>('idle');
  const [progress, setProgress] = useState<Progress>({ stage: '', percent: 0 });
  const [error, setError] = useState<string | null>(null);
  
  const workerRef = useRef<Worker | null>(null);
  const resolversRef = useRef<{ [key: string]: { resolve: (val: any) => void, reject: (err: any) => void } }>({});
  const messageIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    workerRef.current = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
        type: 'module' // though pyodide uses importScripts
    });
    
    workerRef.current.onmessage = (e) => {
      const { id, type, data, error, progress } = e.data;
      
      if (type === 'progress') {
        setProgress(progress);
      } else if (type === 'result') {
        if (id && resolversRef.current[id]) {
          resolversRef.current[id].resolve(data);
          delete resolversRef.current[id];
        }
      } else if (type === 'error') {
        if (id && resolversRef.current[id]) {
          resolversRef.current[id].reject(new Error(error));
          delete resolversRef.current[id];
        } else {
          setError(error);
          setState('error');
        }
      }
    };

    // Auto-init
    setState('loading');
    const initId = `init-${Date.now()}`;
    resolversRef.current[initId] = {
      resolve: () => setState('ready'),
      reject: (err) => { setError(err.message); setState('error'); }
    };
    workerRef.current.postMessage({ id: initId, type: 'init' });

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const runPython = useCallback((code: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current || state !== 'ready') {
        reject(new Error('Worker not ready'));
        return;
      }
      const id = `run-${++messageIdRef.current}`;
      resolversRef.current[id] = { resolve, reject };
      workerRef.current.postMessage({ id, type: 'run', code });
    });
  }, [state]);

  const loadDataFrame = useCallback((data: any[]): Promise<any> => {
      return new Promise((resolve, reject) => {
          if (!workerRef.current || state !== 'ready') {
              reject(new Error('Worker not ready'));
              return;
          }
          const id = `load-${++messageIdRef.current}`;
          resolversRef.current[id] = { resolve, reject };
          workerRef.current.postMessage({ id, type: 'loadData', data });
      });
  }, [state]);

  return { state, progress, error, runPython, loadDataFrame };
}
