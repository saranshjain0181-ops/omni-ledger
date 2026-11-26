// Feature 5: Selective-Disclosure Data Room ("Vault Rooms")
// Live projections through per-viewer disclosure policies with pseudonymisation and canary tracking

export type ViewerRole = 'LEAD_INVESTOR' | 'SYNDICATE_INVESTOR' | 'DEBT_LENDER' | 'COMMERCIAL_PARTNER';

export interface DisclosurePolicy {
  viewerRole: ViewerRole;
  showExactSalaries: boolean;
  customerAnonymization: 'FULL_NAMES' | 'CONSISTENT_ALIAS' | 'BUCKETED_ONLY';
  roundNumericFiguresTo: 'EXACT' | 'NEAREST_THOUSAND' | 'NEAREST_HUNDRED_THOUSAND';
  watermarkCanaryToken: string;
}

export interface DiligenceItem {
  id: string;
  category: 'FINANCIALS' | 'CAP_TABLE' | 'CUSTOMERS' | 'LEGAL' | 'ESG';
  title: string;
  sourceProjection: string;
  isProofAttached: boolean;
  proofId?: string;
  lastRefreshedAt: string;
}

export class VaultRoomEngine {
  private diligenceItems: DiligenceItem[] = [];
  private policies: Map<ViewerRole, DisclosurePolicy> = new Map();

  constructor() {
    this.initDefaultPolicies();
    this.initDefaultItems();
  }

  private initDefaultPolicies() {
    this.policies.set('LEAD_INVESTOR', {
      viewerRole: 'LEAD_INVESTOR',
      showExactSalaries: true,
      customerAnonymization: 'FULL_NAMES',
      roundNumericFiguresTo: 'EXACT',
      watermarkCanaryToken: 'canary-lead-seq-901'
    });

    this.policies.set('SYNDICATE_INVESTOR', {
      viewerRole: 'SYNDICATE_INVESTOR',
      showExactSalaries: false, // Masked
      customerAnonymization: 'CONSISTENT_ALIAS', // Customer 1, Customer 2
      roundNumericFiguresTo: 'NEAREST_THOUSAND',
      watermarkCanaryToken: 'canary-syn-acc-902'
    });

    this.policies.set('DEBT_LENDER', {
      viewerRole: 'DEBT_LENDER',
      showExactSalaries: false,
      customerAnonymization: 'BUCKETED_ONLY',
      roundNumericFiguresTo: 'NEAREST_THOUSAND',
      watermarkCanaryToken: 'canary-lender-svb-903'
    });

    this.policies.set('COMMERCIAL_PARTNER', {
      viewerRole: 'COMMERCIAL_PARTNER',
      showExactSalaries: false,
      customerAnonymization: 'BUCKETED_ONLY',
      roundNumericFiguresTo: 'NEAREST_HUNDRED_THOUSAND',
      watermarkCanaryToken: 'canary-partner-aws-904'
    });
  }

  private initDefaultItems() {
    this.diligenceItems = [
      {
        id: 'dil-01',
        category: 'FINANCIALS',
        title: 'Audited P&L, Balance Sheet & Cash Flow (ASC 606 / US GAAP)',
        sourceProjection: 'bitemporal_ledger_snapshots',
        isProofAttached: true,
        proofId: 'zk-proof-01',
        lastRefreshedAt: '2026-11-04T08:00:00Z'
      },
      {
        id: 'dil-02',
        category: 'CAP_TABLE',
        title: 'Fully-Diluted Equity Waterfall ($5M to $2B Exit Scenarios)',
        sourceProjection: 'cap_table_liquidation_matrix',
        isProofAttached: false,
        lastRefreshedAt: '2026-11-04T09:30:00Z'
      },
      {
        id: 'dil-03',
        category: 'CUSTOMERS',
        title: 'Top 50 Enterprise Accounts Cohort Retention & NRR Physics',
        sourceProjection: 'kaplan_meier_survival_series',
        isProofAttached: true,
        proofId: 'zk-proof-03',
        lastRefreshedAt: '2026-11-04T07:15:00Z'
      },
      {
        id: 'dil-04',
        category: 'LEGAL',
        title: 'Credit Facility Compliance & Borrowing Base Certificate',
        sourceProjection: 'covenant_guardian_tests',
        isProofAttached: true,
        proofId: 'zk-proof-02',
        lastRefreshedAt: '2026-11-04T06:00:00Z'
      }
    ];
  }

  public getDiligenceItems(): DiligenceItem[] {
    return [...this.diligenceItems];
  }

  public getPolicy(role: ViewerRole): DisclosurePolicy {
    return this.policies.get(role)!;
  }
}
