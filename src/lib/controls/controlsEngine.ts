// Continuous Controls & Segregation of Duties (SoD) Engine
// 100% Population Testing & Toxic Combination Simulation across Humans and AI Agents

export type FrameworkType = 'SOX_404' | 'COSO' | 'IFC_INDIA_CA2013' | 'INTERNAL_AUDIT';
export type ProcessCategory = 'PROCURE_TO_PAY' | 'ORDER_TO_CASH' | 'RECORD_TO_REPORT' | 'TREASURY';

export interface InternalControl {
  controlId: string;
  name: string;
  framework: FrameworkType;
  process: ProcessCategory;
  enforcementMode: 'PREVENTIVE' | 'DETECTIVE';
  description: string;
  populationTested: number;
  exceptionsCount: number;
  passRatePct: number;
  status: 'EFFECTIVE' | 'DEFICIENT' | 'AT_RISK';
}

export interface SoDConflict {
  ruleId: string;
  title: string;
  dutyA: string;
  dutyB: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  conflictedPrincipals: Array<{
    principalId: string;
    principalName: string;
    type: 'HUMAN' | 'AI_AGENT';
    mitigatingControl?: string;
  }>;
}

export interface BreakGlassRequest {
  requestId: string;
  requesterId: string;
  roleRequested: string;
  justification: string;
  durationMinutes: number;
  approvedBy: string;
  expiresAt: string;
  active: boolean;
}

export class ControlsEngine {
  private controls: InternalControl[] = [];
  private sodConflicts: SoDConflict[] = [];
  private breakGlassLogs: BreakGlassRequest[] = [];

  constructor() {
    this.initDefaultControls();
    this.initSoDConflicts();
  }

  private initDefaultControls() {
    this.controls = [
      {
        controlId: 'CTL-P2P-01',
        name: 'Three-Way Match Mandatory Verification',
        framework: 'SOX_404',
        process: 'PROCURE_TO_PAY',
        enforcementMode: 'PREVENTIVE',
        description: 'Every payment must match PO, Receiving report, and Vendor Invoice within 1% price tolerance.',
        populationTested: 4820,
        exceptionsCount: 3,
        passRatePct: 99.94,
        status: 'EFFECTIVE'
      },
      {
        controlId: 'CTL-P2P-02',
        name: 'Dual Approval for Disbursements > $25K',
        framework: 'IFC_INDIA_CA2013',
        process: 'PROCURE_TO_PAY',
        enforcementMode: 'PREVENTIVE',
        description: 'Disbursements exceeding monetary ceiling require two independent authorized signatory approvals.',
        populationTested: 320,
        exceptionsCount: 0,
        passRatePct: 100.0,
        status: 'EFFECTIVE'
      },
      {
        controlId: 'CTL-R2R-01',
        name: 'Continuous Subledger to GL Reconciliation',
        framework: 'COSO',
        process: 'RECORD_TO_REPORT',
        enforcementMode: 'DETECTIVE',
        description: 'Nightly automated verification that accounts receivable and accounts payable subledgers tie to GL trial balance.',
        populationTested: 90,
        exceptionsCount: 1,
        passRatePct: 98.89,
        status: 'EFFECTIVE'
      },
      {
        controlId: 'CTL-TRY-01',
        name: '60-Day Liquidity Buffer Hard Floor Enforcement',
        framework: 'INTERNAL_AUDIT',
        process: 'TREASURY',
        enforcementMode: 'PREVENTIVE',
        description: 'Automated treasury rebalancing commands must preserve $500K untouchable operational liquidity floor.',
        populationTested: 145,
        exceptionsCount: 0,
        passRatePct: 100.0,
        status: 'EFFECTIVE'
      }
    ];
  }

  private initSoDConflicts() {
    this.sodConflicts = [
      {
        ruleId: 'SOD-001',
        title: 'Vendor Master Maintenance vs Payment Approval',
        dutyA: 'CREATE_OR_EDIT_VENDOR',
        dutyB: 'APPROVE_VENDOR_PAYMENT',
        severity: 'CRITICAL',
        conflictedPrincipals: [
          {
            principalId: 'usr-accts-payable-lead',
            principalName: 'Alex Morgan (AP Lead)',
            type: 'HUMAN',
            mitigatingControl: 'Secondary signoff by Financial Controller'
          }
        ]
      },
      {
        ruleId: 'SOD-002',
        title: 'Journal Entry Posting vs Bank Account Reconciliation',
        dutyA: 'POST_MANUAL_JOURNAL',
        dutyB: 'RECONCILE_BANK_ACCOUNT',
        severity: 'HIGH',
        conflictedPrincipals: [] // Clean! No conflicts
      },
      {
        ruleId: 'SOD-003',
        title: 'Autonomous AI Invoice Extraction vs Autonomous Payment Release',
        dutyA: 'EXTRACT_INVOICE_DATA',
        dutyB: 'RELEASE_WIRE_TRANSFER',
        severity: 'CRITICAL',
        conflictedPrincipals: [
          {
            principalId: 'agent-omni-cfo',
            principalName: 'Omni AI CFO Agent',
            type: 'AI_AGENT',
            mitigatingControl: 'Hard-coded Autonomy Ceiling (Act with Approval)'
          }
        ]
      }
    ];
  }

  public getControls(): InternalControl[] {
    return [...this.controls];
  }

  public getSoDConflicts(): SoDConflict[] {
    return [...this.sodConflicts];
  }

  public requestBreakGlass(requesterId: string, role: string, justification: string): BreakGlassRequest {
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
    const req: BreakGlassRequest = {
      requestId: `bg-${Date.now().toString(36)}`,
      requesterId,
      roleRequested: role,
      justification,
      durationMinutes: 60,
      approvedBy: 'SYSTEM_SECURITY_POLICY',
      expiresAt,
      active: true
    };
    this.breakGlassLogs.unshift(req);
    return req;
  }

  public getBreakGlassLogs(): BreakGlassRequest[] {
    return [...this.breakGlassLogs];
  }
}
