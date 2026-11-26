// Feature 17: Covenant and Credit Guardian Engine
// Compiles Credit Agreements into Executable Rules, Forecasts Headroom, and Simulates Cures

export interface CovenantTest {
  id: string;
  facilityName: string;
  covenantName: string;
  metricType: 'LEVERAGE_RATIO' | 'DSCR' | 'MIN_LIQUIDITY' | 'MIN_NET_WORTH';
  thresholdLimit: number;
  isMaxLimit: boolean; // true if threshold is upper bound (e.g. max 3.5x leverage), false if floor (e.g. min 1.25x DSCR)
  currentValue: number;
  currentHeadroom: number;
  nextTestDate: string;
  forecastValueAtNextTest: number;
  breachProbabilityPct: number;
  status: 'SAFE' | 'WARNING' | 'BREACH_IMMINENT';
}

export interface CureScenarioResult {
  cureAction: string;
  costDollar: number;
  revisedHeadroom: number;
  newBreachProbabilityPct: number;
  cureEligible: boolean;
}

export class CovenantGuardianEngine {
  private covenants: CovenantTest[] = [];

  constructor() {
    this.initDefaultCovenants();
  }

  private initDefaultCovenants() {
    this.covenants = [
      {
        id: 'COV-01',
        facilityName: '$25M Senior Secured Credit Facility (SVB / First Republic)',
        covenantName: 'Maximum Total Net Leverage Ratio',
        metricType: 'LEVERAGE_RATIO',
        thresholdLimit: 3.5,
        isMaxLimit: true,
        currentValue: 2.7,
        currentHeadroom: 0.8, // 3.5 - 2.7 = 0.8x cushion
        nextTestDate: '2026-12-31',
        forecastValueAtNextTest: 3.1,
        breachProbabilityPct: 8.5,
        status: 'SAFE'
      },
      {
        id: 'COV-02',
        facilityName: '$25M Senior Secured Credit Facility (SVB / First Republic)',
        covenantName: 'Minimum Debt Service Coverage Ratio (DSCR)',
        metricType: 'DSCR',
        thresholdLimit: 1.25,
        isMaxLimit: false,
        currentValue: 1.62,
        currentHeadroom: 0.37, // 1.62 - 1.25 = 0.37x cushion
        nextTestDate: '2026-12-31',
        forecastValueAtNextTest: 1.38,
        breachProbabilityPct: 14.2,
        status: 'WARNING'
      },
      {
        id: 'COV-03',
        facilityName: 'Mezzanine Growth Debt Facility',
        covenantName: 'Minimum Unencumbered Cash Liquidity Floor',
        metricType: 'MIN_LIQUIDITY',
        thresholdLimit: 3000000,
        isMaxLimit: false,
        currentValue: 6450000,
        currentHeadroom: 3450000,
        nextTestDate: '2026-12-31',
        forecastValueAtNextTest: 5200000,
        breachProbabilityPct: 2.1,
        status: 'SAFE'
      }
    ];
  }

  public getCovenants(): CovenantTest[] {
    return [...this.covenants];
  }

  // Simulate Remedial Cure Actions
  public simulateCure(covenantId: string, equityCureAmount: number, capexDeferralAmount: number): CureScenarioResult {
    const cov = this.covenants.find(c => c.id === covenantId);
    if (!cov) {
      return { cureAction: 'Unknown', costDollar: 0, revisedHeadroom: 0, newBreachProbabilityPct: 0, cureEligible: false };
    }

    if (cov.metricType === 'LEVERAGE_RATIO') {
      const debtReduction = equityCureAmount;
      const revisedRatio = Math.max(1.0, cov.currentValue - (debtReduction / 8000000));
      const revisedHeadroom = parseFloat((cov.thresholdLimit - revisedRatio).toFixed(2));
      return {
        cureAction: `Equity Cure ($${(equityCureAmount / 1000000).toFixed(1)}M) + Capex Deferral ($${(capexDeferralAmount / 1000000).toFixed(1)}M)`,
        costDollar: equityCureAmount + capexDeferralAmount,
        revisedHeadroom,
        newBreachProbabilityPct: revisedHeadroom > 1.2 ? 0.8 : 3.2,
        cureEligible: true
      };
    } else {
      // DSCR cure
      const addedCashflow = capexDeferralAmount + (equityCureAmount * 0.1);
      const revisedDSCR = cov.currentValue + (addedCashflow / 5000000);
      const revisedHeadroom = parseFloat((revisedDSCR - cov.thresholdLimit).toFixed(2));
      return {
        cureAction: `Capex Deferral ($${(capexDeferralAmount / 1000000).toFixed(1)}M) + Partial Debt Retirement`,
        costDollar: capexDeferralAmount,
        revisedHeadroom,
        newBreachProbabilityPct: 1.5,
        cureEligible: true
      };
    }
  }
}
