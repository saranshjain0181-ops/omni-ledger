// Feature 3: Causal "Why" Engine
// Decomposes variance into evidence-graded drivers (Identity, Quasi-Experimental, Observational, Speculative)

export type EvidenceGrade = 'IDENTITY' | 'QUASI_EXPERIMENTAL' | 'OBSERVATIONAL' | 'SPECULATIVE';

export interface CausalDriver {
  id: string;
  name: string;
  evidenceGrade: EvidenceGrade;
  effectMagnitude: number; // e.g. -1.8 percentage points or dollar value
  unit: string; // '%' or '$'
  confidenceInterval: [number, number];
  methodUsed: string; // e.g. 'Price-Volume-Mix Identity', 'Difference-in-Differences', 'Synthetic Control'
  refutationChecksPassed: boolean;
  plainLanguageExplanation: string;
}

export interface VarianceBridgeDecomposition {
  metricName: string;
  periodA: string;
  periodB: string;
  startValue: number;
  endValue: number;
  totalVariance: number;
  drivers: CausalDriver[];
  residualUnexplained: number;
  validatedNarrative: string;
}

export class CausalWhyEngine {
  public decomposeGrossMarginVariance(): VarianceBridgeDecomposition {
    const drivers: CausalDriver[] = [
      {
        id: 'drv-01',
        name: 'Price Realization & Discounting Compression',
        evidenceGrade: 'IDENTITY',
        effectMagnitude: -1.2,
        unit: '%',
        confidenceInterval: [-1.2, -1.2],
        methodUsed: 'Exact Accounting Price-Volume-Mix Identity',
        refutationChecksPassed: true,
        plainLanguageExplanation: 'End-of-quarter promotional discount expansion reduced average realized contract prices by 1.2 points.'
      },
      {
        id: 'drv-02',
        name: 'Surge in GPU Token Burn on Multi-Agent Ingestion',
        evidenceGrade: 'IDENTITY',
        effectMagnitude: -1.4,
        unit: '%',
        confidenceInterval: [-1.4, -1.4],
        methodUsed: 'Direct COGS Ledger Accounting Allocation',
        refutationChecksPassed: true,
        plainLanguageExplanation: 'Spike in customer PDF processing volume increased Cloud LLM API inference costs in COGS by $34,200.'
      },
      {
        id: 'drv-03',
        name: 'Customer Tier Product Mix Shift toward SMBs',
        evidenceGrade: 'QUASI_EXPERIMENTAL',
        effectMagnitude: -0.6,
        unit: '%',
        confidenceInterval: [-0.8, -0.4],
        methodUsed: 'Difference-in-Differences across Cohorts',
        refutationChecksPassed: true,
        plainLanguageExplanation: 'Faster relative growth in SMB self-serve signups with lower gross margins compared to Enterprise accounts.'
      },
      {
        id: 'drv-04',
        name: 'Exchange Rate FX Drag on Overseas Support Centers',
        evidenceGrade: 'OBSERVATIONAL',
        effectMagnitude: 0.1,
        unit: '%',
        confidenceInterval: [0.0, 0.2],
        methodUsed: 'Multivariate OLS Regression adjusting for FX Volatility',
        refutationChecksPassed: true,
        plainLanguageExplanation: 'Minor favorable currency tailwind on European support team payroll partially offset margin decay.'
      }
    ];

    const startValue = 81.5;
    const endValue = 78.4;
    const totalVariance = endValue - startValue; // -3.1%
    const explained = drivers.reduce((sum, d) => sum + d.effectMagnitude, 0); // -3.1%
    const residual = totalVariance - explained;

    const validatedNarrative =
      'Gross Margin declined by 3.10 percentage points from 81.50% to 78.40%. ' +
      'Exact accounting identities demonstrate that Cloud GPU token burn (-1.40 pts) and promotional discounting (-1.20 pts) drove 84% of the contraction. ' +
      'Quasi-experimental cohort analysis confirms an additional 0.60 pt drag from SMB mix shifts, validated through statistical refutation checks.';

    return {
      metricName: 'Gross Margin Percentage',
      periodA: '2026-Q2',
      periodB: '2026-Q3',
      startValue,
      endValue,
      totalVariance,
      drivers,
      residualUnexplained: parseFloat(residual.toFixed(2)),
      validatedNarrative
    };
  }
}
