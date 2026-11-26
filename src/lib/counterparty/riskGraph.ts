// Feature 18: Counterparty Risk Graph Engine
// Entity Resolution, Shared-Identifier Graph Traversal, and BEC Wire Diversion Defense

export type CounterpartyType = 'VENDOR' | 'CUSTOMER' | 'EMPLOYEE' | 'BANK_ACCOUNT';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface GraphNode {
  id: string;
  label: string;
  type: CounterpartyType;
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  details: {
    taxId?: string;
    bankAccount?: string;
    emailDomain?: string;
    registeredAddress?: string;
  };
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: 'SHARES_BANK_ACCOUNT' | 'SHARES_DIRECTOR' | 'RECENT_BANK_CHANGE' | 'TRANSACTS_WITH';
  isSuspicious: boolean;
  evidenceNote: string;
}

export interface BankDetailChangeAlert {
  alertId: string;
  vendorId: string;
  vendorName: string;
  oldIban: string;
  newIban: string;
  detectedAt: string;
  coolingOffRemainingHours: number;
  outOfBandCallbackVerified: boolean;
  paymentGateHoldActive: boolean;
}

export class CounterpartyRiskGraphEngine {
  private nodes: GraphNode[] = [];
  private edges: GraphEdge[] = [];
  private alerts: BankDetailChangeAlert[] = [];

  constructor() {
    this.initDefaultGraph();
  }

  private initDefaultGraph() {
    this.nodes = [
      {
        id: 'vnd-apex-cloud',
        label: 'Apex Cloud Hosting Inc',
        type: 'VENDOR',
        riskScore: 12,
        riskLevel: 'LOW',
        details: { taxId: 'US-99128301', bankAccount: 'US89-SVB-9912-001', emailDomain: 'apexcloud.io' }
      },
      {
        id: 'vnd-shell-consulting',
        label: 'Vanguard Global Advisory LLC',
        type: 'VENDOR',
        riskScore: 88,
        riskLevel: 'CRITICAL',
        details: { taxId: 'US-77441199', bankAccount: 'US44-CHAS-8811-992', emailDomain: 'vanguard-global-advisory.co' }
      },
      {
        id: 'usr-procurement-lead',
        label: 'Markus Vance (Procurement Dir)',
        type: 'EMPLOYEE',
        riskScore: 78,
        riskLevel: 'HIGH',
        details: { bankAccount: 'US44-CHAS-8811-992', emailDomain: 'omni-ledger.internal' } // SHARES ACCOUNT!
      },
      {
        id: 'vnd-matrix-hardware',
        label: 'Matrix GPU Silicon Pods',
        type: 'VENDOR',
        riskScore: 65,
        riskLevel: 'HIGH',
        details: { taxId: 'US-44229911', bankAccount: 'US12-WF-7721-334', emailDomain: 'matrix-gpu-supply.com' }
      }
    ];

    this.edges = [
      {
        source: 'usr-procurement-lead',
        target: 'vnd-shell-consulting',
        relationship: 'SHARES_BANK_ACCOUNT',
        isSuspicious: true,
        evidenceNote: 'Employee personal payroll direct-deposit account matches vendor wire destination (Chase #8811-992).'
      },
      {
        source: 'vnd-matrix-hardware',
        target: 'vnd-shell-consulting',
        relationship: 'RECENT_BANK_CHANGE',
        isSuspicious: true,
        evidenceNote: 'Payee bank account modified 4 hours prior to $145,000 disbursement release. Lookalike domain detected.'
      }
    ];

    this.alerts = [
      {
        alertId: 'alt-bec-01',
        vendorId: 'vnd-matrix-hardware',
        vendorName: 'Matrix GPU Silicon Pods',
        oldIban: 'US12-WF-7721-334',
        newIban: 'US99-CITI-4412-881',
        detectedAt: '2026-11-04T09:12:00Z',
        coolingOffRemainingHours: 44,
        outOfBandCallbackVerified: false,
        paymentGateHoldActive: true
      }
    ];
  }

  public getNodes(): GraphNode[] {
    return [...this.nodes];
  }

  public getEdges(): GraphEdge[] {
    return [...this.edges];
  }

  public getAlerts(): BankDetailChangeAlert[] {
    return [...this.alerts];
  }

  public verifyCallback(alertId: string): void {
    const a = this.alerts.find(al => al.alertId === alertId);
    if (a) {
      a.outOfBandCallbackVerified = true;
      a.paymentGateHoldActive = false;
    }
  }
}
