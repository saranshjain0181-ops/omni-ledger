// src/workers/pyodide.worker.ts

declare const self: Worker & {
  importScripts: (...urls: string[]) => void;
  loadPyodide: (config: any) => Promise<any>;
};

self.importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.0/full/pyodide.js");

let pyodideReadyPromise: Promise<any> | null = null;
let pyodide: any = null;

async function initPyodide() {
  self.postMessage({ type: 'progress', progress: { stage: 'Loading Pyodide core...', percent: 10 } });
  
  pyodide = await self.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/"
  });

  self.postMessage({ type: 'progress', progress: { stage: 'Loading micropip...', percent: 40 } });
  await pyodide.loadPackage("micropip");
  const micropip = pyodide.pyimport("micropip");

  self.postMessage({ type: 'progress', progress: { stage: 'Installing packages...', percent: 70 } });
  await micropip.install(['pandas', 'numpy', 'scipy', 'scikit-learn', 'openpyxl']);

  self.postMessage({ type: 'progress', progress: { stage: 'Ready', percent: 100 } });
  return pyodide;
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, code, data } = event.data;

  try {
    if (type === 'init') {
      if (!pyodideReadyPromise) {
        pyodideReadyPromise = initPyodide();
      }
      await pyodideReadyPromise;
      self.postMessage({ id, type: 'result', data: 'Initialized' });
    } 
    else if (type === 'run') {
      if (!pyodide) throw new Error("Pyodide not initialized");
      const result = await pyodide.runPythonAsync(code);
      self.postMessage({ id, type: 'result', data: result?.toString() || null });
    }
    else if (type === 'loadData') {
      // Implement data loading to pandas context if needed
      self.postMessage({ id, type: 'result', data: 'Data loaded' });
    }
  } catch (error: any) {
    self.postMessage({ id, type: 'error', error: error.message || String(error) });
  }
};

export {};
