// src/workers/montecarlo.worker.ts

export interface SimulationParams {
  numSimulations?: number;
  months?: number;
  drift: number;
  volatility: number;
  initialValue: number;
}

export interface SimulationResult {
  percentiles: number[][]; // [month][percentile_index]
  insolvencyProbability: number;
  zeroCashMonth: number | null;
}

function randn_bm() {
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

self.onmessage = (e: MessageEvent) => {
  const { type, params } = e.data;
  if (type === 'run') {
    const { 
      numSimulations = 10000, 
      months = 36, 
      drift, 
      volatility, 
      initialValue 
    } = params as SimulationParams;

    const dt = 1 / 12; // Monthly steps
    let insolventCount = 0;
    let totalZeroCashMonths = 0;
    let zeroCashHits = 0;

    const paths: number[][] = Array(numSimulations).fill(0).map(() => Array(months + 1).fill(0));

    for (let i = 0; i < numSimulations; i++) {
      paths[i][0] = initialValue;
      let zeroCashMonth = -1;

      for (let t = 1; t <= months; t++) {
        const Z = randn_bm();
        // GBM formula
        paths[i][t] = paths[i][t-1] * Math.exp((drift - 0.5 * Math.pow(volatility, 2)) * dt + volatility * Math.sqrt(dt) * Z);
        
        if (paths[i][t] <= 0 && zeroCashMonth === -1) {
          zeroCashMonth = t;
        }
      }

      if (paths[i][months] <= 0 || zeroCashMonth !== -1) {
        insolventCount++;
      }
      if (zeroCashMonth !== -1) {
        totalZeroCashMonths += zeroCashMonth;
        zeroCashHits++;
      }
    }

    // Calculate percentiles per month
    const percentiles = [];
    const pLevels = [10, 25, 50, 75, 90];
    
    for (let t = 0; t <= months; t++) {
      const monthValues = paths.map(p => p[t]).sort((a, b) => a - b);
      const monthPercentiles = pLevels.map(p => {
        const idx = Math.floor((p / 100) * (numSimulations - 1));
        return monthValues[idx];
      });
      percentiles.push(monthPercentiles);
    }

    const insolvencyProbability = insolventCount / numSimulations;
    const zeroCashMonth = zeroCashHits > 0 ? Math.round(totalZeroCashMonths / zeroCashHits) : null;

    self.postMessage({
      type: 'result',
      data: {
        percentiles,
        insolvencyProbability,
        zeroCashMonth
      }
    });
  }
};

export {};
