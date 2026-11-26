// Feature 16: FX Exposure and Hedge Accounting Engine
// Multi-Currency Exposure Ladder, Natural Netting, and IFRS 9 / ASC 815 Effectiveness Testing

export interface CurrencyExposure {
  currency: 'EUR' | 'GBP' | 'INR' | 'JPY';
  grossReceivables: number;
  grossPayables: number;
  forecastRevenueMonths3: number;
  naturalNetExposure: number;
  hedgedAmount: number;
  netOpenExposure: number;
  recommendedHedgeRatioPct: number;
}

export interface HedgeContract {
  contractId: string;
  currencyPair: string;
  instrumentType: 'FORWARD_CONTRACT' | 'VANILLA_OPTION_COLLAR' | 'CROSS_CURRENCY_SWAP';
  notionalAmount: number;
  strikeRate: number;
  currentMarketRate: number;
  maturityDate: string;
  hedgeDesignation: 'CASH_FLOW_HEDGE' | 'NET_INVESTMENT_HEDGE';
  effectivenessTestResult: {
    dollarOffsetRatio: number; // Must be between 80% and 125% for high effectiveness
    isHighlyEffective: boolean;
    unrealizedGainLossOCI: number;
    ineffectivenessPAndL: number;
  };
}

export class FXHedgeEngine {
  private exposures: CurrencyExposure[] = [];
  private hedgeContracts: HedgeContract[] = [];

  constructor() {
    this.initDefaultExposures();
    this.initDefaultContracts();
  }

  private initDefaultExposures() {
    this.exposures = [
      {
        currency: 'EUR',
        grossReceivables: 1850000,
        grossPayables: 650000,
        forecastRevenueMonths3: 2400000,
        naturalNetExposure: 3600000, // (1.85M - 0.65M) + 2.4M
        hedgedAmount: 2800000,
        netOpenExposure: 800000,
        recommendedHedgeRatioPct: 80.0
      },
      {
        currency: 'GBP',
        grossReceivables: 950000,
        grossPayables: 420000,
        forecastRevenueMonths3: 1200000,
        naturalNetExposure: 1730000,
        hedgedAmount: 1400000,
        netOpenExposure: 330000,
        recommendedHedgeRatioPct: 75.0
      },
      {
        currency: 'INR',
        grossReceivables: 45000000, // INR 4.5 Crore
        grossPayables: 68000000, // INR 6.8 Crore (Dev center costs)
        forecastRevenueMonths3: 20000000,
        naturalNetExposure: -3000000, // Net payable in INR
        hedgedAmount: 0,
        netOpenExposure: -3000000,
        recommendedHedgeRatioPct: 60.0
      }
    ];
  }

  private initDefaultContracts() {
    this.hedgeContracts = [
      {
        contractId: 'HEDGE-EUR-2026-01',
        currencyPair: 'EUR/USD',
        instrumentType: 'FORWARD_CONTRACT',
        notionalAmount: 2800000,
        strikeRate: 1.085,
        currentMarketRate: 1.072,
        maturityDate: '2026-12-15',
        hedgeDesignation: 'CASH_FLOW_HEDGE',
        effectivenessTestResult: {
          dollarOffsetRatio: 102.4, // Between 80% and 125% -> Highly Effective!
          isHighlyEffective: true,
          unrealizedGainLossOCI: 36400, // Parked in OCI cash flow reserve
          ineffectivenessPAndL: 0
        }
      },
      {
        contractId: 'HEDGE-GBP-2026-02',
        currencyPair: 'GBP/USD',
        instrumentType: 'FORWARD_CONTRACT',
        notionalAmount: 1400000,
        strikeRate: 1.295,
        currentMarketRate: 1.288,
        maturityDate: '2026-12-31',
        hedgeDesignation: 'CASH_FLOW_HEDGE',
        effectivenessTestResult: {
          dollarOffsetRatio: 98.7,
          isHighlyEffective: true,
          unrealizedGainLossOCI: 9800,
          ineffectivenessPAndL: 0
        }
      }
    ];
  }

  public getExposures(): CurrencyExposure[] {
    return [...this.exposures];
  }

  public getContracts(): HedgeContract[] {
    return [...this.hedgeContracts];
  }

  public calculateTotalOCIGainLoss(): number {
    return this.hedgeContracts.reduce((sum, h) => sum + h.effectivenessTestResult.unrealizedGainLossOCI, 0);
  }
}
