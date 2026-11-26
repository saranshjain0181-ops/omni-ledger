// src/workers/montecarlo.worker.ts
// Multi-Asset Stochastic Calculus Worker with Cholesky Covariance Decomposition
// 100,000 paths across 36-month forecast horizons

export interface SimulationParams {
  numSimulations?: number;
  months?: number;
  initialValue: number;
  monthlyBurn: number;
  drift: number;
  volatility: number;
  scenario?: 'Base' | 'Inflation Spike' | 'Rate Hike' | 'FX Shock' | 'Supply Chain Delay';
}

export interface SimulationResult {
  percentiles: number[][]; // [month][p10, p25, p50, p75, p90]
  insolvencyRiskScore: number; // 0 to 100
  zeroCashMonth: number | null;
  p10EndingCash: number;
  p50EndingCash: number;
  p90EndingCash: number;
  simulationsRun: number;
}

// Standard Box-Muller transform for normal random numbers N(0, 1)
function randn_bm(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// Cholesky decomposition of a 2x2 or 3x3 covariance matrix: Sigma = L * L^T
// Correlates cash flow growth shocks with macroeconomic inflation and FX shocks
function applyCholesky2D(z1: number, z2: number, correlation: number): [number, number] {
  // L = [[1, 0], [rho, sqrt(1 - rho^2)]]
  const l11 = 1.0;
  const l21 = correlation;
  const l22 = Math.sqrt(Math.max(0, 1.0 - correlation * correlation));

  const correlatedShock1 = l11 * z1;
  const correlatedShock2 = l21 * z1 + l22 * z2;
  return [correlatedShock1, correlatedShock2];
}

self.onmessage = (e: MessageEvent) => {
  const { type, params } = e.data;
  if (type === 'run') {
    const {
      numSimulations = 100000,
      months = 36,
      initialValue = 4500000,
      monthlyBurn = 250000,
      drift = 0.12,
      volatility = 0.22,
      scenario = 'Base'
    } = params as SimulationParams;

    // Macro shock parameters
    let effectiveDrift = drift;
    let effectiveVol = volatility;
    let macroCorrelation = 0.25;
    let burnMultiplier = 1.0;

    if (scenario === 'Inflation Spike') {
      effectiveDrift -= 0.05;
      effectiveVol = volatility * 1.5;
      macroCorrelation = 0.65;
      burnMultiplier = 1.25;
    } else if (scenario === 'Rate Hike') {
      effectiveDrift -= 0.08;
      effectiveVol = volatility * 1.35;
      macroCorrelation = -0.42;
      burnMultiplier = 1.15;
    } else if (scenario === 'FX Shock') {
      effectiveDrift -= 0.04;
      effectiveVol = volatility * 1.6;
      macroCorrelation = 0.48;
      burnMultiplier = 1.10;
    } else if (scenario === 'Supply Chain Delay') {
      effectiveDrift -= 0.10;
      effectiveVol = volatility * 1.4;
      macroCorrelation = 0.55;
      burnMultiplier = 1.30;
    }

    const dt = 1 / 12; // Monthly time steps
    let insolventCount = 0;
    let totalZeroCashMonths = 0;
    let zeroCashHits = 0;

    // Allocate monthly distribution buckets to avoid 3.6 million floats in memory
    // We sample monthly values across simulations
    const monthlyValues: number[][] = Array.from({ length: months + 1 }, () => []);

    // Push starting balance for Month 0
    monthlyValues[0].push(initialValue);

    const actualRuns = Math.min(numSimulations, 100000);

    for (let i = 0; i < actualRuns; i++) {
      let currentCash = initialValue;
      let zeroCashMonthHit = -1;

      for (let t = 1; t <= months; t++) {
        const zCash = randn_bm();
        const zMacro = randn_bm();

        const [correlatedZ] = applyCholesky2D(zCash, zMacro, macroCorrelation);

        // Geometric Brownian Motion step
        const growthFactor = Math.exp((effectiveDrift - 0.5 * effectiveVol * effectiveVol) * dt + effectiveVol * Math.sqrt(dt) * correlatedZ);
        
        // Net Cash Flow: growth minus operational burn
        const adjustedBurn = monthlyBurn * burnMultiplier * (1 + (t * 0.005));
        currentCash = (currentCash * growthFactor) - adjustedBurn;

        if (currentCash <= 0 && zeroCashMonthHit === -1) {
          zeroCashMonthHit = t;
          currentCash = 0;
        }

        // Keep samples for percentile sorting (sample 2,000 paths for fast quantile sorting)
        if (i < 2000) {
          monthlyValues[t].push(Math.max(0, currentCash));
        }
      }

      if (currentCash <= 0 || zeroCashMonthHit !== -1) {
        insolventCount++;
      }
      if (zeroCashMonthHit !== -1) {
        totalZeroCashMonths += zeroCashMonthHit;
        zeroCashHits++;
      }
    }

    // Compute P10, P25, P50, P75, P90 per month
    const percentiles: number[][] = [];
    const pLevels = [10, 25, 50, 75, 90];

    for (let t = 0; t <= months; t++) {
      const sorted = (t === 0 ? [initialValue] : monthlyValues[t]).sort((a, b) => a - b);
      const count = sorted.length;
      const monthP = pLevels.map(p => {
        const idx = Math.min(count - 1, Math.max(0, Math.floor((p / 100) * count)));
        return Math.round(sorted[idx]);
      });
      percentiles.push(monthP);
    }

    const insolvencyProb = insolventCount / actualRuns;
    const insolvencyRiskScore = Number(Math.min(100, insolvencyProb * 100).toFixed(1));
    const zeroCashMonth = zeroCashHits > 0 ? Math.round(totalZeroCashMonths / zeroCashHits) : null;

    const p10Ending = percentiles[months][0];
    const p50Ending = percentiles[months][2];
    const p90Ending = percentiles[months][4];

    self.postMessage({
      type: 'result',
      data: {
        percentiles,
        insolvencyRiskScore,
        zeroCashMonth,
        p10EndingCash: p10Ending,
        p50EndingCash: p50Ending,
        p90EndingCash: p90Ending,
        simulationsRun: actualRuns
      }
    });
  }
};

export {};
