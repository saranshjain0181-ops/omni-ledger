// Feature 2: Ledger Forks and Scenario Branches ("Parallel Books")
// Git-style copy-on-write branching for financial state with structured interventions and 3-way merging

export type InterventionType =
  | 'HIRING_WAVE'
  | 'PRICE_ADJUSTMENT'
  | 'VENDOR_SWITCH'
  | 'CREDIT_LINE_DRAW'
  | 'CAPEX_INVESTMENT'
  | 'MARKETING_SCALE';

export interface ScenarioIntervention {
  id: string;
  type: InterventionType;
  title: string;
  effectiveDate: string;
  parameters: Record<string, any>;
  impactSummary: {
    monthlyCashDelta: number;
    annualARRDelta: number;
    headcountDelta: number;
  };
}

export interface ScenarioBranch {
  branchId: string;
  name: string;
  parentBranchId: string | null; // null for 'trunk'
  forkBitemporalCoordinate: {
    validAt: string;
    knownAt: string;
  };
  interventions: ScenarioIntervention[];
  color: string;
  createdAt: string;
  author: string;
  projectedRunwayMonths: number;
  trunkRunwayDeltaMonths: number;
  status: 'ACTIVE' | 'MERGED' | 'ARCHIVED';
}

export class ScenarioBranchingEngine {
  private branches: Map<string, ScenarioBranch> = new Map();
  private trunkRunwayMonths: number = 18.5;

  constructor() {
    this.initDefaultBranches();
  }

  private initDefaultBranches() {
    // 1. Aggressive Enterprise Sales Expansion
    const expansionInterventions: ScenarioIntervention[] = [
      {
        id: 'int-01',
        type: 'HIRING_WAVE',
        title: 'Hire 8 Enterprise Account Executives & 4 Solutions Architects',
        effectiveDate: '2026-12-01',
        parameters: { count: 12, avgSalary: 160000, rampMonths: 3 },
        impactSummary: { monthlyCashDelta: -160000, annualARRDelta: 3200000, headcountDelta: 12 }
      },
      {
        id: 'int-02',
        type: 'PRICE_ADJUSTMENT',
        title: 'Increase Enterprise Platform Tier Pricing by 15%',
        effectiveDate: '2027-01-01',
        parameters: { tier: 'ENTERPRISE', priceIncreasePct: 15 },
        impactSummary: { monthlyCashDelta: 45000, annualARRDelta: 540000, headcountDelta: 0 }
      }
    ];

    // 2. Capital Conservation / Downside Shock
    const defenseInterventions: ScenarioIntervention[] = [
      {
        id: 'int-03',
        type: 'VENDOR_SWITCH',
        title: 'Migrate GPU Inference Workloads to Self-Hosted Llama-3 Cluster',
        effectiveDate: '2026-11-15',
        parameters: { previousVendor: 'Cloud API', newSetup: 'Private H100 Pod' },
        impactSummary: { monthlyCashDelta: 28000, annualARRDelta: 0, headcountDelta: 0 }
      },
      {
        id: 'int-04',
        type: 'CREDIT_LINE_DRAW',
        title: 'Draw $2.5M on Silicon Valley Bank Line of Credit (Prime + 1.5%)',
        effectiveDate: '2026-12-01',
        parameters: { drawAmount: 2500000, ratePct: 8.5 },
        impactSummary: { monthlyCashDelta: 2500000, annualARRDelta: 0, headcountDelta: 0 }
      }
    ];

    this.branches.set('branch-aggressive-growth', {
      branchId: 'branch-aggressive-growth',
      name: 'Scenario A: Aggressive Q1 Sales Expansion',
      parentBranchId: 'trunk',
      forkBitemporalCoordinate: { validAt: '2026-11-04', knownAt: '2026-11-04' },
      interventions: expansionInterventions,
      color: '#10b981', // Emerald
      createdAt: '2026-11-04T12:00:00Z',
      author: 'sarah.cfo@omni.internal',
      projectedRunwayMonths: 14.8,
      trunkRunwayDeltaMonths: -3.7, // Shortens runway, but adds ARR
      status: 'ACTIVE'
    });

    this.branches.set('branch-capital-conservation', {
      branchId: 'branch-capital-conservation',
      name: 'Scenario B: Capital Conservation & Debt Draw',
      parentBranchId: 'trunk',
      forkBitemporalCoordinate: { validAt: '2026-11-04', knownAt: '2026-11-04' },
      interventions: defenseInterventions,
      color: '#0ea5e9', // Azure
      createdAt: '2026-11-04T13:30:00Z',
      author: 'david.vp-finance@omni.internal',
      projectedRunwayMonths: 24.2,
      trunkRunwayDeltaMonths: 5.7, // Extends runway significantly
      status: 'ACTIVE'
    });
  }

  public getBranches(): ScenarioBranch[] {
    return Array.from(this.branches.values());
  }

  public getTrunkRunway(): number {
    return this.trunkRunwayMonths;
  }

  public createFork(name: string, author: string): ScenarioBranch {
    const id = `branch-${Date.now().toString(36)}`;
    const newBranch: ScenarioBranch = {
      branchId: id,
      name,
      parentBranchId: 'trunk',
      forkBitemporalCoordinate: { validAt: '2026-11-04', knownAt: '2026-11-04' },
      interventions: [],
      color: '#8b5cf6', // Violet
      createdAt: new Date().toISOString(),
      author,
      projectedRunwayMonths: this.trunkRunwayMonths,
      trunkRunwayDeltaMonths: 0,
      status: 'ACTIVE'
    };
    this.branches.set(id, newBranch);
    return newBranch;
  }

  public addIntervention(branchId: string, intervention: Omit<ScenarioIntervention, 'id'>): void {
    const b = this.branches.get(branchId);
    if (b) {
      const full: ScenarioIntervention = {
        ...intervention,
        id: `int-${Date.now().toString(36)}`
      };
      b.interventions.push(full);
      // Recompute approximate runway impact
      const netMonthly = b.interventions.reduce((sum, i) => sum + i.impactSummary.monthlyCashDelta, 0);
      const burnAdjustment = netMonthly / 250000;
      b.trunkRunwayDeltaMonths = parseFloat((burnAdjustment * 6).toFixed(1));
      b.projectedRunwayMonths = parseFloat((this.trunkRunwayMonths + b.trunkRunwayDeltaMonths).toFixed(1));
    }
  }

  public promoteToPlan(branchId: string): string[] {
    const b = this.branches.get(branchId);
    if (!b) return [];
    b.status = 'MERGED';
    // Returns translated operational commands
    return b.interventions.map(i => `PROMOTED_COMMAND: [${i.type}] -> Approved & Dispatched to ERP Execution Queue`);
  }
}
