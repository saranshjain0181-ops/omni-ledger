// Continuous Close Orchestrator Engine
// Task Dependency DAG, Critical Path Longest-Path Analysis, and Continuous Soft-Close State Machine

export type TaskStatus = 'COMPLETED' | 'IN_PROGRESS' | 'BLOCKED' | 'READY';
export type TaskCategory = 'AUTOMATED' | 'ASSISTED' | 'MANUAL';
export type PeriodState = 'OPEN' | 'SOFT_CLOSED' | 'HARD_CLOSED';

export interface CloseTask {
  id: string;
  name: string;
  category: TaskCategory;
  owner: string;
  estimatedHours: number;
  dependencies: string[]; // Task IDs that must complete first
  status: TaskStatus;
  slackHours: number;
  isOnCriticalPath: boolean;
  evidenceRef?: string;
  completedAt?: string;
}

export interface AutomatedAccrualProposal {
  id: string;
  vendorName: string;
  accountCode: string;
  amount: number;
  confidence: number;
  evidenceSource: 'PO_WITHOUT_INVOICE' | 'GOODS_RECEIPT' | 'RECURRING_CONTRACT';
  status: 'PENDING_REVIEW' | 'POSTED_AS_SOFT' | 'REJECTED';
}

export interface CloseCertificate {
  period: string;
  legalEntity: string;
  closedAt: string;
  closedBy: string;
  totalTasksCompleted: number;
  totalAccrualsPosted: number;
  reconciliationDelta: number;
  certificateHash: string;
}

export class CloseOrchestrator {
  private tasks: Map<string, CloseTask> = new Map();
  private periodState: PeriodState = 'OPEN';
  private currentPeriod: string = '2026-Q3';
  private accruals: AutomatedAccrualProposal[] = [];

  constructor() {
    this.initDefaultTasks();
    this.initDefaultAccruals();
    this.computeCriticalPath();
  }

  private initDefaultTasks() {
    const rawTasks: Array<Omit<CloseTask, 'status' | 'slackHours' | 'isOnCriticalPath'>> = [
      { id: 'T1', name: 'Bank Statement Ingestion & Feed Reconciliation', category: 'AUTOMATED', owner: 'system-agent', estimatedHours: 2, dependencies: [] },
      { id: 'T2', name: 'Stripe & Payment Gateway Batch Settlements', category: 'AUTOMATED', owner: 'system-agent', estimatedHours: 3, dependencies: ['T1'] },
      { id: 'T3', name: 'Fixed Asset Depreciation & ROU Lease Run', category: 'AUTOMATED', owner: 'system-agent', estimatedHours: 1.5, dependencies: [] },
      { id: 'T4', name: 'Automated PO Accruals Proposal Generation', category: 'AUTOMATED', owner: 'system-agent', estimatedHours: 4, dependencies: ['T1'] },
      { id: 'T5', name: 'AP Aging & Vendor Invoice Cut-off Verification', category: 'ASSISTED', owner: 'alex.ap@omni.internal', estimatedHours: 6, dependencies: ['T4'] },
      { id: 'T6', name: 'AR Aging & Bad Debt Provision Review', category: 'ASSISTED', owner: 'rachel.ar@omni.internal', estimatedHours: 4, dependencies: ['T2'] },
      { id: 'T7', name: 'Intercompany Balance Reconciliation & Eliminations', category: 'AUTOMATED', owner: 'system-agent', estimatedHours: 5, dependencies: ['T5', 'T6'] },
      { id: 'T8', name: 'Tax Provisioning (US State Tax & Indian GST)', category: 'ASSISTED', owner: 'tax.lead@omni.internal', estimatedHours: 8, dependencies: ['T7'] },
      { id: 'T9', name: 'P&L Variance Flux Analysis & Why-Engine Signoff', category: 'MANUAL', owner: 'controller@omni.internal', estimatedHours: 6, dependencies: ['T8', 'T3'] },
      { id: 'T10', name: 'Executive Sign-Off & Hard-Close Lockdown', category: 'MANUAL', owner: 'cfo@omni.internal', estimatedHours: 2, dependencies: ['T9'] },
    ];

    rawTasks.forEach(t => {
      this.tasks.set(t.id, {
        ...t,
        status: t.id === 'T1' || t.id === 'T3' ? 'COMPLETED' : t.id === 'T2' || t.id === 'T4' ? 'IN_PROGRESS' : 'READY',
        slackHours: 0,
        isOnCriticalPath: false,
        completedAt: t.id === 'T1' || t.id === 'T3' ? '2026-11-04T08:00:00Z' : undefined
      });
    });
  }

  private initDefaultAccruals() {
    this.accruals = [
      {
        id: 'acc-01',
        vendorName: 'Datadog Cloud Monitoring',
        accountCode: '5200-SaaS-Hosting',
        amount: 34500,
        confidence: 0.96,
        evidenceSource: 'RECURRING_CONTRACT',
        status: 'POSTED_AS_SOFT'
      },
      {
        id: 'acc-02',
        vendorName: 'Snowflake Data Cloud',
        accountCode: '5200-SaaS-Hosting',
        amount: 68200,
        confidence: 0.91,
        evidenceSource: 'PO_WITHOUT_INVOICE',
        status: 'PENDING_REVIEW'
      },
      {
        id: 'acc-03',
        vendorName: 'Latham & Watkins LLP',
        accountCode: '6100-Legal-Advisory',
        amount: 45000,
        confidence: 0.88,
        evidenceSource: 'GOODS_RECEIPT',
        status: 'PENDING_REVIEW'
      }
    ];
  }

  // Longest-path critical path computation
  public computeCriticalPath(): void {
    const taskList = Array.from(this.tasks.values());
    const earliestFinish = new Map<string, number>();

    // Topological forward pass
    const getEF = (id: string): number => {
      if (earliestFinish.has(id)) return earliestFinish.get(id)!;
      const task = this.tasks.get(id)!;
      let maxDepEF = 0;
      for (const depId of task.dependencies) {
        maxDepEF = Math.max(maxDepEF, getEF(depId));
      }
      const ef = maxDepEF + task.estimatedHours;
      earliestFinish.set(id, ef);
      return ef;
    };

    let projectDuration = 0;
    for (const t of taskList) {
      projectDuration = Math.max(projectDuration, getEF(t.id));
    }

    // Backward pass for slack
    const latestStart = new Map<string, number>();
    const getLS = (id: string): number => {
      if (latestStart.has(id)) return latestStart.get(id)!;
      const task = this.tasks.get(id)!;
      // find all tasks that depend on this one
      const dependents = taskList.filter(other => other.dependencies.includes(id));
      if (dependents.length === 0) {
        const ls = projectDuration - task.estimatedHours;
        latestStart.set(id, ls);
        return ls;
      }
      let minDepLS = Infinity;
      for (const dep of dependents) {
        minDepLS = Math.min(minDepLS, getLS(dep.id));
      }
      const ls = minDepLS - task.estimatedHours;
      latestStart.set(id, ls);
      return ls;
    };

    for (const t of taskList) {
      const ef = earliestFinish.get(t.id)!;
      const ls = getLS(t.id);
      const es = ef - t.estimatedHours;
      const slack = Math.max(0, ls - es);
      t.slackHours = parseFloat(slack.toFixed(1));
      t.isOnCriticalPath = slack < 0.1;
    }
  }

  public getTasks(): CloseTask[] {
    return Array.from(this.tasks.values());
  }

  public getAccruals(): AutomatedAccrualProposal[] {
    return [...this.accruals];
  }

  public getPeriodState(): PeriodState {
    return this.periodState;
  }

  public advanceTask(taskId: string, newStatus: TaskStatus): void {
    const t = this.tasks.get(taskId);
    if (t) {
      t.status = newStatus;
      if (newStatus === 'COMPLETED') {
        t.completedAt = new Date().toISOString();
      }
      this.computeCriticalPath();
    }
  }

  public lockPeriodHardClose(): CloseCertificate {
    this.periodState = 'HARD_CLOSED';
    const cert: CloseCertificate = {
      period: this.currentPeriod,
      legalEntity: 'OmniLedger Consolidated Global',
      closedAt: new Date().toISOString(),
      closedBy: 'usr-cfo-sarah',
      totalTasksCompleted: Array.from(this.tasks.values()).filter(t => t.status === 'COMPLETED').length,
      totalAccrualsPosted: this.accruals.filter(a => a.status === 'POSTED_AS_SOFT').length,
      reconciliationDelta: 0.0,
      certificateHash: '9f8e7d6c5b4a3210fedcba9876543210abcdef0123456789abcdef0123456789'
    };
    return cert;
  }
}
