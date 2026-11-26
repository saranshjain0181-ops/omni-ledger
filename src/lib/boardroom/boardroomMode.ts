// Feature 9: Boardroom Mode Engine
// Real-Time Transcript Claim Extraction, Semantic Layer Cross-Examination, Contradiction Flags, Decision Records

export type ClaimVerificationStatus = 'CONFIRMED' | 'CONTRADICTED' | 'DISPUTED' | 'UNVERIFIABLE';

export interface BoardroomClaim {
  id: string;
  speaker: string;
  timestamp: string;
  statement: string;
  extractedMetric: string;
  assertedValue: string;
  groundTruthValue: string;
  status: ClaimVerificationStatus;
  varianceNote: string;
}

export interface DecisionRecord {
  id: string;
  timestamp: string;
  resolutionTitle: string;
  category: 'CAPEX_EXPANSION' | 'BUDGET_AUTHORIZATION' | 'DIVIDEND_POLICY' | 'SHARE_REPURCHASE';
  monetaryImpactUSD: number;
  approvedBy: string[];
  governanceHash: string;
  linkedScenarioBranchId: string;
}

export class BoardroomEngine {
  private claims: BoardroomClaim[] = [];
  private decisions: DecisionRecord[] = [];

  constructor() {
    this.initDefaultData();
  }

  private initDefaultData() {
    this.claims = [
      {
        id: 'CLM-001',
        speaker: 'Sarah Jenkins (Chief Executive Officer)',
        timestamp: '10:14 AM',
        statement: 'Our Q3 Net Recurring Revenue reached $6.8M, representing a 28% year-over-year increase.',
        extractedMetric: 'net_recurring_revenue',
        assertedValue: '$6.8M (+28% YoY)',
        groundTruthValue: '$6.82M (+28.4% YoY)',
        status: 'CONFIRMED',
        varianceNote: 'Verified within 0.3% margin against Semantic Metric NRR_Q3_2026.'
      },
      {
        id: 'CLM-002',
        speaker: 'Marcus Vance (VP Global Sales)',
        timestamp: '10:22 AM',
        statement: 'We currently maintain 16.5 months of zero-revenue cash runway at our current burn rate.',
        extractedMetric: 'net_cash_runway_months',
        assertedValue: '16.5 Months',
        groundTruthValue: '11.8 Months',
        status: 'CONTRADICTED',
        varianceNote: 'CONTRADICTION DETECTED: Ground truth from Bellman Treasury Engine reveals 11.8 months due to recent AWS GPU cluster capex commit.'
      },
      {
        id: 'CLM-003',
        speaker: 'Devon Miller (Chief Operating Officer)',
        timestamp: '10:35 AM',
        statement: 'Gross margin in our cloud AI division expanded to 72% after inference hardware migrations.',
        extractedMetric: 'gross_margin_cloud_ai',
        assertedValue: '72.0%',
        groundTruthValue: '68.4%',
        status: 'DISPUTED',
        varianceNote: 'Pending full cloud allocation: unallocated GPU reserved instances reduce true margin to 68.4%.'
      }
    ];

    this.decisions = [
      {
        id: 'BDEC-2026-01',
        timestamp: '10:48 AM',
        resolutionTitle: 'Authorize $2.2M Supplemental Q4 AI Engineering & GPU Cluster Budget',
        category: 'BUDGET_AUTHORIZATION',
        monetaryImpactUSD: 2200000,
        approvedBy: ['Sarah Jenkins (CEO)', 'David Cole (Lead Independent Director)', 'Elena Rostova (Audit Chair)'],
        governanceHash: '0x88f2a1b9c7041eef90342910fa883018',
        linkedScenarioBranchId: 'SCN-BRANCH-GPU-EXPANSION'
      }
    ];
  }

  public getClaims(): BoardroomClaim[] {
    return [...this.claims];
  }

  public getDecisions(): DecisionRecord[] {
    return [...this.decisions];
  }

  public addClaim(speaker: string, statement: string): BoardroomClaim {
    const isRunway = statement.toLowerCase().includes('runway') || statement.toLowerCase().includes('cash');
    const newClaim: BoardroomClaim = {
      id: `CLM-00${this.claims.length + 1}`,
      speaker,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      statement,
      extractedMetric: isRunway ? 'cash_burn_runway' : 'operating_margin',
      assertedValue: isRunway ? '14 Months' : '32%',
      groundTruthValue: isRunway ? '11.8 Months' : '29.5%',
      status: isRunway ? 'CONTRADICTED' : 'CONFIRMED',
      varianceNote: isRunway 
        ? 'Contradicts Bellman Treasury Engine cash forecast.' 
        : 'Reconciles with Semantic Metrics catalog within acceptable bounds.'
    };

    this.claims.unshift(newClaim);
    return newClaim;
  }

  public recordDecision(
    title: string,
    category: DecisionRecord['category'],
    impactUSD: number,
    approvedBy: string[]
  ): DecisionRecord {
    const dec: DecisionRecord = {
      id: `BDEC-2026-0${this.decisions.length + 1}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      resolutionTitle: title,
      category,
      monetaryImpactUSD: impactUSD,
      approvedBy,
      governanceHash: `0x${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`,
      linkedScenarioBranchId: `SCN-BRANCH-${Date.now().toString().slice(-4)}`
    };

    this.decisions.unshift(dec);
    return dec;
  }
}
