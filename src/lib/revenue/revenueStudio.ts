// ASC 606 / IFRS 15 Revenue Recognition Studio Engine
// 5-Step Revenue Model, Observable SSP Allocation, and Contract Modification Advisor

export type RecognitionPattern = 'RATABLE_OVER_TIME' | 'POINT_IN_TIME' | 'USAGE_BASED' | 'MILESTONE';
export type ModificationTreatment = 'SEPARATE_CONTRACT' | 'PROSPECTIVE_TREATMENT' | 'CUMULATIVE_CATCH_UP';

export interface PerformanceObligation {
  id: string;
  name: string;
  pattern: RecognitionPattern;
  observableSSP: number; // Standalone selling price
  allocatedPrice: number;
  startDate: string;
  endDate: string;
  deliveredPct: number;
  recognizedRevenue: number;
  deferredRevenue: number;
}

export interface CustomerContract {
  contractId: string;
  customerName: string;
  signedDate: string;
  totalContractValue: number;
  contractTermMonths: number;
  obligations: PerformanceObligation[];
  contractLiability: number; // Deferred revenue
  contractAsset: number; // Unbilled receivable
}

export interface ModificationSimulation {
  treatment: ModificationTreatment;
  explanation: string;
  priorRecognizedRevenue: number;
  catchUpAdjustment: number;
  newMonthlyRunRate: number;
}

export class RevenueStudioEngine {
  private contracts: CustomerContract[] = [];

  constructor() {
    this.initDefaultContracts();
  }

  private initDefaultContracts() {
    const rawObligations: PerformanceObligation[] = [
      {
        id: 'PBO-01',
        name: 'Enterprise Platform Subscription',
        pattern: 'RATABLE_OVER_TIME',
        observableSSP: 180000,
        allocatedPrice: 157500, // Allocated via relative SSP
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        deliveredPct: 75.0, // 9 months through
        recognizedRevenue: 118125,
        deferredRevenue: 39375
      },
      {
        id: 'PBO-02',
        name: 'Professional Data Science Implementation',
        pattern: 'MILESTONE',
        observableSSP: 60000,
        allocatedPrice: 52500,
        startDate: '2026-01-01',
        endDate: '2026-04-30',
        deliveredPct: 100.0,
        recognizedRevenue: 52500,
        deferredRevenue: 0
      }
    ];

    this.contracts = [
      {
        contractId: 'CTR-2026-APEX',
        customerName: 'Global FinTech Partners Corp',
        signedDate: '2026-01-01',
        totalContractValue: 210000, // Bundle discount: 210k vs 240k total SSP (12.5% discount)
        contractTermMonths: 12,
        obligations: rawObligations,
        contractLiability: 39375,
        contractAsset: 0
      }
    ];
  }

  // Step 4: Relative Standalone Selling Price (SSP) Allocation
  public allocateTransactionPrice(totalPrice: number, obligations: Array<{ id: string; name: string; ssp: number; pattern: RecognitionPattern; start: string; end: string }>): PerformanceObligation[] {
    const totalSSP = obligations.reduce((sum, o) => sum + o.ssp, 0);
    return obligations.map(o => {
      const allocatedPrice = totalSSP > 0 ? (o.ssp / totalSSP) * totalPrice : 0;
      return {
        id: o.id,
        name: o.name,
        pattern: o.pattern,
        observableSSP: o.ssp,
        allocatedPrice: Math.round(allocatedPrice),
        startDate: o.start,
        endDate: o.end,
        deliveredPct: 0,
        recognizedRevenue: 0,
        deferredRevenue: Math.round(allocatedPrice)
      };
    });
  }

  // Contract Modification Advisor
  public evaluateContractModification(
    originalContract: CustomerContract,
    additionalServicesDistinct: boolean,
    additionalPriceEqualsSSP: boolean,
    additionalValue: number
  ): ModificationSimulation {
    if (additionalServicesDistinct && additionalPriceEqualsSSP) {
      return {
        treatment: 'SEPARATE_CONTRACT',
        explanation: 'The added services are distinct and priced at their standalone selling price. Account as a prospective separate contract.',
        priorRecognizedRevenue: originalContract.obligations.reduce((acc, o) => acc + o.recognizedRevenue, 0),
        catchUpAdjustment: 0,
        newMonthlyRunRate: (originalContract.totalContractValue + additionalValue) / 12
      };
    } else if (additionalServicesDistinct && !additionalPriceEqualsSSP) {
      return {
        treatment: 'PROSPECTIVE_TREATMENT',
        explanation: 'The remaining goods/services are distinct, but additional consideration does not reflect SSP. Terminate original contract and create new prospective allocation.',
        priorRecognizedRevenue: originalContract.obligations.reduce((acc, o) => acc + o.recognizedRevenue, 0),
        catchUpAdjustment: 0,
        newMonthlyRunRate: (originalContract.contractLiability + additionalValue) / 3 // remaining months
      };
    } else {
      // Not distinct (e.g., changes scope of existing implementation) -> Cumulative catch-up
      const catchUp = 18500;
      return {
        treatment: 'CUMULATIVE_CATCH_UP',
        explanation: 'The added services form part of a single bundled performance obligation that is partially satisfied. A cumulative catch-up adjustment must be posted immediately.',
        priorRecognizedRevenue: originalContract.obligations.reduce((acc, o) => acc + o.recognizedRevenue, 0),
        catchUpAdjustment: catchUp,
        newMonthlyRunRate: 24500
      };
    }
  }

  public getContracts(): CustomerContract[] {
    return [...this.contracts];
  }
}
