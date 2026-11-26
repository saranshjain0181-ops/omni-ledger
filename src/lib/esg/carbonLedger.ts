// Feature 23: ESG and Carbon Ledger Engine
// Dual-Ledger Financial-Carbon Pairing, GHG Protocol Scopes 1/2/3, EEIO Spend-Based to Activity-Based Progression, Shadow Carbon Pricing

export type EmissionsScope = 'SCOPE_1' | 'SCOPE_2' | 'SCOPE_3_UPSTREAM' | 'SCOPE_3_DOWNSTREAM';
export type CalculationMethod = 'SPEND_BASED_EEIO' | 'ACTIVITY_BASED_SUPPLIER' | 'DIRECT_METERED';

export interface CarbonEntry {
  id: string;
  transactionRef: string;
  date: string;
  description: string;
  financialAmountUSD: number;
  scope: EmissionsScope;
  category: 'CLOUD_COMPUTE' | 'FACILITY_ELECTRICITY' | 'BUSINESS_TRAVEL' | 'HARDWARE_PROCUREMENT' | 'OFFICE_HEATING';
  co2eTons: number;
  method: CalculationMethod;
  evidenceRef?: string;
  supplierName: string;
  uncertaintyMarginPct: number;
}

export interface EmissionsSummary {
  totalCO2eTons: number;
  scope1Tons: number;
  scope2Tons: number;
  scope3Tons: number;
  activityBasedCoveragePct: number;
  carbonIntensityPerMillionRevenue: number;
}

export interface CarbonAdjustedPnL {
  grossRevenueUSD: number;
  operatingExpensesUSD: number;
  ebitdaUSD: number;
  shadowCarbonPricePerTon: number;
  totalCarbonTaxImputedUSD: number;
  carbonAdjustedEbitdaUSD: number;
  ebitdaImpactPct: number;
}

export class CarbonLedgerEngine {
  private entries: CarbonEntry[] = [];
  private annualRevenueUSD: number = 24500000; // $24.5M ARR
  private baseOperatingExpensesUSD: number = 18200000; // $18.2M OPEX

  constructor() {
    this.initDefaultEntries();
  }

  private initDefaultEntries() {
    this.entries = [
      {
        id: 'CARB-001',
        transactionRef: 'TX-AWS-NOV26',
        date: '2026-11-01',
        description: 'AWS us-east-1 Cluster GPU Compute & Storage',
        financialAmountUSD: 48500,
        scope: 'SCOPE_3_UPSTREAM',
        category: 'CLOUD_COMPUTE',
        co2eTons: 14.8,
        method: 'ACTIVITY_BASED_SUPPLIER',
        evidenceRef: 'AWS-CUSTOMER-CARBON-FOOTPRINT-TOOL-Q4',
        supplierName: 'Amazon Web Services LLC',
        uncertaintyMarginPct: 5.0
      },
      {
        id: 'CARB-002',
        transactionRef: 'TX-PGNE-OCT26',
        date: '2026-10-28',
        description: 'San Francisco HQ Grid Electricity Consumption (18,400 kWh)',
        financialAmountUSD: 5200,
        scope: 'SCOPE_2',
        category: 'FACILITY_ELECTRICITY',
        co2eTons: 7.4,
        method: 'DIRECT_METERED',
        evidenceRef: 'SMART-METER-PG&E-ACCT-98441',
        supplierName: 'Pacific Gas & Electric',
        uncertaintyMarginPct: 2.0
      },
      {
        id: 'CARB-003',
        transactionRef: 'TX-SFO-LHR-FLIGHTS',
        date: '2026-10-15',
        description: 'Executive Team Flights SFO-LHR for Sovereign Edge Deployment',
        financialAmountUSD: 16800,
        scope: 'SCOPE_3_UPSTREAM',
        category: 'BUSINESS_TRAVEL',
        co2eTons: 11.2,
        method: 'SPEND_BASED_EEIO',
        evidenceRef: 'EEIO-EPA-V2.1-AIR-TRAVEL',
        supplierName: 'United Airlines / Amex GBT',
        uncertaintyMarginPct: 25.0
      },
      {
        id: 'CARB-004',
        transactionRef: 'TX-DELL-SERVERS',
        date: '2026-09-12',
        description: 'On-Premises High-Performance Server Nodes for Veritas ZKP Cluster',
        financialAmountUSD: 62000,
        scope: 'SCOPE_3_UPSTREAM',
        category: 'HARDWARE_PROCUREMENT',
        co2eTons: 22.5,
        method: 'SPEND_BASED_EEIO',
        evidenceRef: 'DEFRA-HARDWARE-FACTOR-2026',
        supplierName: 'Dell Technologies',
        uncertaintyMarginPct: 30.0
      },
      {
        id: 'CARB-005',
        transactionRef: 'TX-FAC-GAS',
        date: '2026-10-01',
        description: 'Natural Gas Boiler Heating - Bangalore R&D Center',
        financialAmountUSD: 1950,
        scope: 'SCOPE_1',
        category: 'OFFICE_HEATING',
        co2eTons: 4.6,
        method: 'DIRECT_METERED',
        evidenceRef: 'GAIL-GAS-METER-IN-908',
        supplierName: 'GAIL India Gas',
        uncertaintyMarginPct: 4.0
      }
    ];
  }

  public getEntries(): CarbonEntry[] {
    return [...this.entries];
  }

  public getEmissionsSummary(): EmissionsSummary {
    const total = this.entries.reduce((sum, e) => sum + e.co2eTons, 0);
    const s1 = this.entries.filter(e => e.scope === 'SCOPE_1').reduce((sum, e) => sum + e.co2eTons, 0);
    const s2 = this.entries.filter(e => e.scope === 'SCOPE_2').reduce((sum, e) => sum + e.co2eTons, 0);
    const s3 = this.entries.filter(e => e.scope.startsWith('SCOPE_3')).reduce((sum, e) => sum + e.co2eTons, 0);

    const activityBasedTons = this.entries
      .filter(e => e.method === 'ACTIVITY_BASED_SUPPLIER' || e.method === 'DIRECT_METERED')
      .reduce((sum, e) => sum + e.co2eTons, 0);

    const activityCoverage = total > 0 ? (activityBasedTons / total) * 100 : 0;
    const intensity = total / (this.annualRevenueUSD / 1000000);

    return {
      totalCO2eTons: Number(total.toFixed(2)),
      scope1Tons: Number(s1.toFixed(2)),
      scope2Tons: Number(s2.toFixed(2)),
      scope3Tons: Number(s3.toFixed(2)),
      activityBasedCoveragePct: Number(activityCoverage.toFixed(1)),
      carbonIntensityPerMillionRevenue: Number(intensity.toFixed(2))
    };
  }

  public calculateCarbonAdjustedPnL(shadowCarbonPricePerTon: number = 85): CarbonAdjustedPnL {
    const summary = this.getEmissionsSummary();
    const ebitda = this.annualRevenueUSD - this.baseOperatingExpensesUSD;
    const totalCarbonTaxImputed = summary.totalCO2eTons * shadowCarbonPricePerTon;
    const carbonAdjustedEbitda = ebitda - totalCarbonTaxImputed;
    const impactPct = (totalCarbonTaxImputed / ebitda) * 100;

    return {
      grossRevenueUSD: this.annualRevenueUSD,
      operatingExpensesUSD: this.baseOperatingExpensesUSD,
      ebitdaUSD: ebitda,
      shadowCarbonPricePerTon,
      totalCarbonTaxImputedUSD: Math.round(totalCarbonTaxImputed),
      carbonAdjustedEbitdaUSD: Math.round(carbonAdjustedEbitda),
      ebitdaImpactPct: Number(impactPct.toFixed(2))
    };
  }

  public upgradeToActivityBased(entryId: string, verifiedTons: number, docRef: string): boolean {
    const entry = this.entries.find(e => e.id === entryId);
    if (!entry) return false;

    entry.co2eTons = verifiedTons;
    entry.method = 'ACTIVITY_BASED_SUPPLIER';
    entry.evidenceRef = docRef;
    entry.uncertaintyMarginPct = 5.0;
    return true;
  }
}
