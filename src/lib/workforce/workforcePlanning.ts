// Feature 21: Workforce and Position Planning Engine
// Position Control, Fully-Loaded Cost Multipliers, Stock-Based Compensation Amortization, and AI Labor Leverage

export interface PositionRecord {
  positionId: string;
  roleTitle: string;
  department: 'ENGINEERING' | 'SALES' | 'PRODUCT' | 'FINANCE' | 'OPERATIONS';
  location: 'SAN_FRANCISCO' | 'BANGALORE' | 'LONDON' | 'REMOTE';
  status: 'FILLED' | 'OPEN_APPROVED' | 'FROZEN';
  baseSalary: number;
  fullyLoadedMultiplier: number; // e.g. 1.28x for benefits, employer taxes, software
  fullyLoadedAnnualCost: number;
  equityOptionGrants: number;
  monthlySBCExpense: number;
  rampMonths: number;
  aiAutomationBlendPct: number; // % of tasks capable of autonomous agent offload
  hiringQuarter: string;
}

export interface DepartmentSummary {
  department: string;
  headcount: number;
  totalCost: number;
  avgLoadedCost: number;
  aiOffloadPotentialPct: number;
}

export class WorkforcePlanningEngine {
  private positions: PositionRecord[] = [];

  constructor() {
    this.initDefaultPositions();
  }

  private initDefaultPositions() {
    this.positions = [
      {
        positionId: 'POS-ENG-01',
        roleTitle: 'Principal Distributed Systems Engineer',
        department: 'ENGINEERING',
        location: 'SAN_FRANCISCO',
        status: 'FILLED',
        baseSalary: 220000,
        fullyLoadedMultiplier: 1.28,
        fullyLoadedAnnualCost: 281600,
        equityOptionGrants: 25000,
        monthlySBCExpense: 3200,
        rampMonths: 2,
        aiAutomationBlendPct: 35.0,
        hiringQuarter: 'Q1-2026'
      },
      {
        positionId: 'POS-ENG-02',
        roleTitle: 'Lead Quantitative Python / Pyodide Engineer',
        department: 'ENGINEERING',
        location: 'BANGALORE',
        status: 'FILLED',
        baseSalary: 65000, // USD Equivalent (~₹54 Lakhs)
        fullyLoadedMultiplier: 1.22,
        fullyLoadedAnnualCost: 79300,
        equityOptionGrants: 15000,
        monthlySBCExpense: 1800,
        rampMonths: 1,
        aiAutomationBlendPct: 40.0,
        hiringQuarter: 'Q1-2026'
      },
      {
        positionId: 'POS-GTM-01',
        roleTitle: 'Strategic Enterprise Account Executive',
        department: 'SALES',
        location: 'LONDON',
        status: 'OPEN_APPROVED',
        baseSalary: 140000,
        fullyLoadedMultiplier: 1.30,
        fullyLoadedAnnualCost: 182000,
        equityOptionGrants: 10000,
        monthlySBCExpense: 1200,
        rampMonths: 4,
        aiAutomationBlendPct: 20.0,
        hiringQuarter: 'Q2-2026'
      },
      {
        positionId: 'POS-FIN-01',
        roleTitle: 'Senior CA Audit & Tax Controller',
        department: 'FINANCE',
        location: 'SAN_FRANCISCO',
        status: 'FILLED',
        baseSalary: 175000,
        fullyLoadedMultiplier: 1.26,
        fullyLoadedAnnualCost: 220500,
        equityOptionGrants: 12000,
        monthlySBCExpense: 1500,
        rampMonths: 2,
        aiAutomationBlendPct: 60.0, // Heavy AI leverage via OmniLedger Continuous Close
        hiringQuarter: 'Q1-2026'
      },
      {
        positionId: 'POS-PRD-01',
        roleTitle: 'Staff Quantitative Financial Product Architect',
        department: 'PRODUCT',
        location: 'SAN_FRANCISCO',
        status: 'OPEN_APPROVED',
        baseSalary: 195000,
        fullyLoadedMultiplier: 1.25,
        fullyLoadedAnnualCost: 243750,
        equityOptionGrants: 18000,
        monthlySBCExpense: 2100,
        rampMonths: 3,
        aiAutomationBlendPct: 30.0,
        hiringQuarter: 'Q3-2026'
      },
      {
        positionId: 'POS-OPS-01',
        roleTitle: 'Global Payroll & Sovereign Compliance Officer',
        department: 'OPERATIONS',
        location: 'REMOTE',
        status: 'FILLED',
        baseSalary: 115000,
        fullyLoadedMultiplier: 1.20,
        fullyLoadedAnnualCost: 138000,
        equityOptionGrants: 8000,
        monthlySBCExpense: 900,
        rampMonths: 1,
        aiAutomationBlendPct: 55.0,
        hiringQuarter: 'Q1-2026'
      }
    ];
  }

  public getPositions(): PositionRecord[] {
    return [...this.positions];
  }

  public toggleFreeze(positionId: string): void {
    const pos = this.positions.find(p => p.positionId === positionId);
    if (pos) {
      if (pos.status === 'FROZEN') {
        pos.status = 'OPEN_APPROVED';
      } else if (pos.status === 'OPEN_APPROVED') {
        pos.status = 'FROZEN';
      }
    }
  }

  public addPosition(newPos: Omit<PositionRecord, 'fullyLoadedAnnualCost'>): PositionRecord {
    const loadedCost = Math.round(newPos.baseSalary * newPos.fullyLoadedMultiplier);
    const pos: PositionRecord = {
      ...newPos,
      fullyLoadedAnnualCost: loadedCost
    };
    this.positions.push(pos);
    return pos;
  }

  public calculateDepartmentBreakdown(): DepartmentSummary[] {
    const map = new Map<string, { count: number; totalCost: number; totalAiBlend: number }>();
    for (const p of this.positions) {
      const current = map.get(p.department) || { count: 0, totalCost: 0, totalAiBlend: 0 };
      current.count += 1;
      current.totalCost += p.fullyLoadedAnnualCost;
      current.totalAiBlend += p.aiAutomationBlendPct;
      map.set(p.department, current);
    }

    return Array.from(map.entries()).map(([dept, data]) => ({
      department: dept,
      headcount: data.count,
      totalCost: data.totalCost,
      avgLoadedCost: Math.round(data.totalCost / data.count),
      aiOffloadPotentialPct: Math.round(data.totalAiBlend / data.count)
    }));
  }

  public calculateTotalHeadcount(): {
    totalFTEs: number;
    filledFTEs: number;
    openFTEs: number;
    frozenFTEs: number;
    totalPayrollRunRate: number;
    totalMonthlySBC: number;
    annualAiCostOffset: number;
  } {
    const total = this.positions.length;
    const filled = this.positions.filter(p => p.status === 'FILLED').length;
    const open = this.positions.filter(p => p.status === 'OPEN_APPROVED').length;
    const frozen = this.positions.filter(p => p.status === 'FROZEN').length;
    const payroll = this.positions.reduce((sum, p) => sum + p.fullyLoadedAnnualCost, 0);
    const sbc = this.positions.reduce((sum, p) => sum + p.monthlySBCExpense, 0);
    
    // AI cost offset: value delivered by AI labor augmentation (e.g. 30% tasks offloaded * loaded cost)
    const annualAiCostOffset = Math.round(
      this.positions.reduce((sum, p) => sum + (p.fullyLoadedAnnualCost * (p.aiAutomationBlendPct / 100) * 0.45), 0)
    );

    return {
      totalFTEs: total,
      filledFTEs: filled,
      openFTEs: open,
      frozenFTEs: frozen,
      totalPayrollRunRate: payroll,
      totalMonthlySBC: sbc,
      annualAiCostOffset
    };
  }
}
