// Feature 14: Lease and Asset Lifecycle Engine Engine
// ASC 842 / IFRS 16 Right-of-Use Amortization, Critical Notice Radar, and Dual Depreciation

export interface LeaseContract {
  leaseId: string;
  assetDescription: string;
  lessorName: string;
  commencementDate: string;
  expirationDate: string;
  monthlyPayment: number;
  discountRatePct: number; // Incremental borrowing rate (IBR)
  rouAssetInitial: number;
  rouAssetCurrent: number;
  leaseLiabilityCurrent: number;
  noticeWindowDeadline: string;
  noticeActionRequired: string;
  autoRenewalConsequence: string;
  status: 'ACTIVE' | 'NOTICE_PENDING' | 'RENEWED' | 'EXPIRED';
}

export interface DualDepreciationAsset {
  assetId: string;
  name: string;
  acquisitionCost: number;
  bookUsefulLifeYears: number;
  bookAccumulatedDepreciation: number;
  bookNetValue: number;
  taxMethod: 'US_MACRS_5YR' | 'INDIA_WDV_BLOCK_40PCT';
  taxAccumulatedDepreciation: number;
  taxWrittenDownValue: number;
  deferredTaxTimingDifference: number;
}

export class LeaseAssetEngine {
  private leases: LeaseContract[] = [];
  private fixedAssets: DualDepreciationAsset[] = [];

  constructor() {
    this.initDefaultLeases();
    this.initDefaultAssets();
  }

  private initDefaultLeases() {
    this.leases = [
      {
        leaseId: 'LSE-HQ-SF-01',
        assetDescription: 'Global Headquarters Office (555 California St, SF)',
        lessorName: 'Vornado Realty Trust',
        commencementDate: '2024-01-01',
        expirationDate: '2028-12-31',
        monthlyPayment: 85000,
        discountRatePct: 6.25,
        rouAssetInitial: 4200000,
        rouAssetCurrent: 2730000,
        leaseLiabilityCurrent: 2840000,
        noticeWindowDeadline: '2026-11-30',
        noticeActionRequired: 'Submit non-renewal notice to terminate or exercise 3-year extension option',
        autoRenewalConsequence: 'If no notice given, lease automatically locks for 36 months at $92,000/mo ($3.31M commitment)',
        status: 'NOTICE_PENDING'
      },
      {
        leaseId: 'LSE-DC-VA-02',
        assetDescription: 'Equinix IBX Data Center Pod (Ashburn, VA)',
        lessorName: 'Equinix Infrastructure',
        commencementDate: '2025-06-01',
        expirationDate: '2027-05-31',
        monthlyPayment: 42000,
        discountRatePct: 5.75,
        rouAssetInitial: 940000,
        rouAssetCurrent: 670000,
        leaseLiabilityCurrent: 690000,
        noticeWindowDeadline: '2027-02-15',
        noticeActionRequired: 'Power density upgrade review window',
        autoRenewalConsequence: 'Ratable 12-month extension at market CPI escalator',
        status: 'ACTIVE'
      }
    ];
  }

  private initDefaultAssets() {
    this.fixedAssets = [
      {
        assetId: 'AST-GPU-POD-01',
        name: 'NVIDIA DGX H100 AI Compute SuperPod',
        acquisitionCost: 1200000,
        bookUsefulLifeYears: 4,
        bookAccumulatedDepreciation: 300000,
        bookNetValue: 900000,
        taxMethod: 'INDIA_WDV_BLOCK_40PCT',
        taxAccumulatedDepreciation: 480000,
        taxWrittenDownValue: 720000,
        deferredTaxTimingDifference: 180000 // (900k - 720k) * tax rate = timing difference
      },
      {
        assetId: 'AST-ENG-MAC-99',
        name: 'Apple MacBook Pro M3 Max Engineering Fleet (50 Units)',
        acquisitionCost: 200000,
        bookUsefulLifeYears: 3,
        bookAccumulatedDepreciation: 66667,
        bookNetValue: 133333,
        taxMethod: 'US_MACRS_5YR',
        taxAccumulatedDepreciation: 80000,
        taxWrittenDownValue: 120000,
        deferredTaxTimingDifference: 13333
      }
    ];
  }

  public getLeases(): LeaseContract[] {
    return [...this.leases];
  }

  public getAssets(): DualDepreciationAsset[] {
    return [...this.fixedAssets];
  }
}
