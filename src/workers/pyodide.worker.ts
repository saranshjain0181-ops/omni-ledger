// src/workers/pyodide.worker.ts
// Pyodide Python 3.11 Web Worker with Emscripten VFS

declare const self: Worker & {
  importScripts: (...urls: string[]) => void;
  loadPyodide: (config: any) => Promise<any>;
};

self.importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.0/full/pyodide.js");

let pyodideReadyPromise: Promise<any> | null = null;
let pyodide: any = null;

async function initPyodide() {
  self.postMessage({ type: 'progress', progress: { stage: 'Initializing Pyodide Core WASM...', percent: 15 } });

  pyodide = await self.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/"
  });

  self.postMessage({ type: 'progress', progress: { stage: 'Loading Pandas, NumPy, SciPy & Scikit-Learn...', percent: 50 } });
  
  // Load standard pre-compiled scientific packages available in Pyodide
  await pyodide.loadPackage(['pandas', 'numpy', 'scipy', 'scikit-learn']);

  // Mount Emscripten virtual file system directory
  try {
    pyodide.FS.mkdir('/data');
  } catch (e) {
    // directory may already exist
  }

  // Pre-load pure-Python schema normalizer into Python global scope
  await pyodide.runPythonAsync(`
import pandas as pd
import numpy as np
import json
import re

def normalize_currency(val):
    if pd.isna(val):
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    # Strip symbols, commas, spaces
    clean = re.sub(r'[^0-9.-]', '', str(val))
    try:
        return float(clean)
    except:
        return 0.0

def fuzzy_match_columns(df, target_cols):
    mapping = {}
    for col in df.columns:
        col_lower = str(col).lower().replace('_', ' ').replace('-', ' ').strip()
        for target, aliases in target_cols.items():
            if col_lower == target or col_lower in aliases:
                mapping[col] = target
                break
    return df.rename(columns=mapping)

def consolidate_master_records(file_records_json):
    """Consolidate multiple parsed files into a unified master DataFrame"""
    records = json.loads(file_records_json)
    master_rows = []
    
    target_schema = {
        'date': ['trx_date', 'timestamp', 'transaction_date', 'posted_date'],
        'description': ['vendor', 'memo', 'payee', 'line_item', 'details'],
        'category': ['type', 'account', 'dept', 'classification'],
        'amount': ['total', 'price', 'debit', 'credit', 'net_amount'],
        'source_file': []
    }
    
    for item in records:
        rows = item.get('rows', [])
        filename = item.get('filename', 'unknown')
        for r in rows:
            clean_row = {
                'source_file': filename,
                'date': r.get('date', '2026-11-04'),
                'description': r.get('description', r.get('vendor', 'General Item')),
                'category': r.get('category', 'Operating Expense'),
                'amount': normalize_currency(r.get('amount', 0))
            }
            master_rows.append(clean_row)
            
    df = pd.DataFrame(master_rows)
    return df.to_json(orient='records')
`);

  self.postMessage({ type: 'progress', progress: { stage: 'Pyodide Data Science Engine Ready', percent: 100 } });
  return pyodide;
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, code, data, filename, fileContent } = event.data;

  try {
    if (type === 'init') {
      if (!pyodideReadyPromise) {
        pyodideReadyPromise = initPyodide();
      }
      await pyodideReadyPromise;
      self.postMessage({ id, type: 'result', data: 'Initialized' });
    } 
    else if (type === 'run') {
      if (!pyodide) {
        if (!pyodideReadyPromise) pyodideReadyPromise = initPyodide();
        await pyodideReadyPromise;
      }
      const result = await pyodide.runPythonAsync(code);
      self.postMessage({ id, type: 'result', data: result?.toString() || null });
    }
    else if (type === 'loadData') {
      if (!pyodide) {
        if (!pyodideReadyPromise) pyodideReadyPromise = initPyodide();
        await pyodideReadyPromise;
      }
      // Save file into Emscripten Virtual File System
      if (filename && fileContent) {
        pyodide.FS.writeFile('/data/' + filename, fileContent);
      }
      self.postMessage({ id, type: 'result', data: `Stored ${filename} into Emscripten VFS` });
    }
    else if (type === 'consolidate') {
      if (!pyodide) {
        if (!pyodideReadyPromise) pyodideReadyPromise = initPyodide();
        await pyodideReadyPromise;
      }
      const jsonStr = JSON.stringify(data);
      pyodide.globals.set('temp_files_json', jsonStr);
      const res = await pyodide.runPythonAsync(`consolidate_master_records(temp_files_json)`);
      self.postMessage({ id, type: 'result', data: JSON.parse(res) });
    }
  } catch (error: any) {
    self.postMessage({ id, type: 'error', error: error.message || String(error) });
  }
};

export {};
