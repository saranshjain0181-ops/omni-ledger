// Feature 20: Regulatory Change Radar Engine
// Real-time Gazette and Standards Ingestion, Bitemporal Impact Replay, Shadow-Mode Rule Testing, Cross-Border Jurisdictions

export type JurisdictionCode = 'US_FED' | 'US_STATE' | 'EU' | 'UK' | 'IN_GST' | 'IN_CBDT' | 'OECD_PILLAR2';

export interface RegulatoryAlert {
  id: string;
  title: string;
  issuingBody: string;
  jurisdiction: JurisdictionCode;
  announcedDate: string;
  effectiveDate: string;
  status: 'PROPOSED' | 'ENACTED' | 'EFFECTIVE_IMMEDIATELY';
  ruleCategory: 'TAX_RATE' | 'TRANSFER_PRICING' | 'PILLAR_TWO' | 'E_INVOICING' | 'RESEARCH_CAPITALIZATION' | 'ESG_DISCLOSURE';
  summary: string;
  estimatedFinancialImpactUSD: number;
  shadowModeActive: boolean;
  affectedAccounts: string[];
}

export interface ImpactReplayResult {
  alertId: string;
  title: string;
  baselineExpenseUSD: number;
  simulatedExpenseUSD: number;
  varianceUSD: number;
  variancePct: number;
  affectedTransactionCount: number;
  recommendedAction: string;
  journalAdjustment: {
    debitAccount: string;
    creditAccount: string;
    amountUSD: number;
    memo: string;
  };
}

export class RegulatoryRadarEngine {
  private alerts: RegulatoryAlert[] = [];

  constructor() {
    this.initDefaultAlerts();
  }

  private initDefaultAlerts() {
    this.alerts = [
      {
        id: 'REG-2026-01',
        title: 'OECD Pillar Two: 15% Global Minimum Top-Up Tax (QDMTT)',
        issuingBody: 'OECD / EU Council Directive 2022/2523',
        jurisdiction: 'OECD_PILLAR2',
        announcedDate: '2026-01-15',
        effectiveDate: '2026-12-31',
        status: 'ENACTED',
        ruleCategory: 'PILLAR_TWO',
        summary: 'Enforces 15% minimum effective tax rate (ETR) on constituent entities. Irish and Singapore R&D subsidiaries triggered top-up liability calculation.',
        estimatedFinancialImpactUSD: 245000,
        shadowModeActive: true,
        affectedAccounts: ['2190-Accrued-Pillar-Two-Tax', '5120-Income-Tax-Expense']
      },
      {
        id: 'REG-2026-02',
        title: 'Indian CBIC GST: Mandatory Real-Time E-Way Bill & B2B E-Invoicing Threshold',
        issuingBody: 'Ministry of Finance, Government of India (CBIC)',
        jurisdiction: 'IN_GST',
        announcedDate: '2026-02-10',
        effectiveDate: '2026-04-01',
        status: 'ENACTED',
        ruleCategory: 'E_INVOICING',
        summary: 'Turnover threshold lowered to ₹2.5 Crore. Bangalore engineering hub cross-charges to US Parent require automated IRN generation via GSTN IRP portal within 24 hours.',
        estimatedFinancialImpactUSD: 18500,
        shadowModeActive: true,
        affectedAccounts: ['2201-Output-CGST-Payable', '2202-Output-SGST-Payable']
      },
      {
        id: 'REG-2026-03',
        title: 'US IRC Section 174 R&D Domestic Amortization Repeal & Retroactive Expensing',
        issuingBody: 'US Internal Revenue Service / Congressional Budget Office',
        jurisdiction: 'US_FED',
        announcedDate: '2026-03-01',
        effectiveDate: '2026-10-01',
        status: 'PROPOSED',
        ruleCategory: 'RESEARCH_CAPITALIZATION',
        summary: 'Restores immediate 100% expensing for domestic R&D software engineer payroll, reversing mandatory 5-year straight-line capitalization.',
        estimatedFinancialImpactUSD: -480000, // Favorable tax shield
        shadowModeActive: false,
        affectedAccounts: ['1800-Capitalized-RD-Costs', '5100-RD-Payroll-Expense', '2195-Deferred-Tax-Asset']
      },
      {
        id: 'REG-2026-04',
        title: 'California Climate Corporate Data Accountability Act (SB 253)',
        issuingBody: 'California Air Resources Board (CARB)',
        jurisdiction: 'US_STATE',
        announcedDate: '2026-01-20',
        effectiveDate: '2026-06-30',
        status: 'ENACTED',
        ruleCategory: 'ESG_DISCLOSURE',
        summary: 'Mandates audited Scope 1, 2, and 3 disclosures with third-party assurance for entities doing business in California with total revenues exceeding $1B.',
        estimatedFinancialImpactUSD: 45000,
        shadowModeActive: false,
        affectedAccounts: ['5310-Audit-Assurance-Fees']
      }
    ];
  }

  public getAlerts(): RegulatoryAlert[] {
    return [...this.alerts];
  }

  public toggleShadowMode(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.shadowModeActive = !alert.shadowModeActive;
    }
  }

  public runImpactReplay(alertId: string): ImpactReplayResult {
    const alert = this.alerts.find(a => a.id === alertId);
    if (!alert) {
      throw new Error(`Alert ${alertId} not found`);
    }

    let baseline = 1820000;
    let simulated = baseline + alert.estimatedFinancialImpactUSD;
    let diff = simulated - baseline;

    return {
      alertId: alert.id,
      title: alert.title,
      baselineExpenseUSD: baseline,
      simulatedExpenseUSD: simulated,
      varianceUSD: diff,
      variancePct: Number(((diff / baseline) * 100).toFixed(2)),
      affectedTransactionCount: alert.ruleCategory === 'RESEARCH_CAPITALIZATION' ? 420 : 88,
      recommendedAction: alert.estimatedFinancialImpactUSD < 0 
        ? 'Book retroactive tax benefit and file amended quarterly estimated return to recover cash.'
        : 'Spin up automated tax reserve accrual and adjust intercompany transfer pricing markup.',
      journalAdjustment: {
        debitAccount: diff > 0 ? '5120-Income-Tax-Expense' : '1100-Cash-And-Equivalents',
        creditAccount: diff > 0 ? '2190-Accrued-Tax-Liabilities' : '1800-Capitalized-RD-Costs',
        amountUSD: Math.abs(diff),
        memo: `Omni-Ledger Replay Adjustment for ${alert.title}`
      }
    };
  }
}
