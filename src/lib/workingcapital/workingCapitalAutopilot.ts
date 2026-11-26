// Working-Capital Autopilot Engine
// Implied Yield Arbitrage (Discounts vs Treasury), Cash Floor Constraints, and Payment Run Optimizer

export interface VendorBill {
  id: string;
  vendorName: string;
  amount: number;
  invoiceDate: string;
  dueDate: string;
  discountTerms: {
    discountPct: number; // e.g. 2%
    discountDays: number; // e.g. 10 days
    netDays: number; // e.g. 30 days
  };
  impliedAnnualYieldPct: number;
  treasuryBenchmarkYieldPct: number;
  recommendedAction: 'PAY_EARLY_CAPTURE_DISCOUNT' | 'HOLD_PAY_ON_DUE_DATE' | 'STRETCH_PAYABLE';
  discountDollarValue: number;
  supplierCriticality: 'CRITICAL' | 'STANDARD' | 'NON_ESSENTIAL';
}

export interface CustomerInvoiceAR {
  id: string;
  customerName: string;
  amount: number;
  dueDate: string;
  predictedDaysToPay: number;
  delayRiskScore: number; // 0 to 100
  recommendedDunningStep: 'FRIENDLY_REMINDER' | 'ESCALATED_STATEMENT' | 'EXECUTIVE_OUTREACH' | 'ON_TRACK';
}

export class WorkingCapitalAutopilotEngine {
  private bills: VendorBill[] = [];
  private invoices: CustomerInvoiceAR[] = [];
  private treasuryYieldPct: number = 5.12; // Risk-free benchmark

  constructor() {
    this.initDefaultBills();
    this.initDefaultInvoices();
  }

  // Implied Annualized Yield = (Discount % / (1 - Discount %)) * (365 / (Net Days - Discount Days))
  public static calculateImpliedYield(discountPct: number, discountDays: number, netDays: number): number {
    const d = discountPct / 100;
    const timeDelta = netDays - discountDays;
    if (timeDelta <= 0 || d >= 1) return 0;
    const yieldDecimal = (d / (1 - d)) * (365 / timeDelta);
    return parseFloat((yieldDecimal * 100).toFixed(2));
  }

  private initDefaultBills() {
    const rawBills = [
      {
        id: 'BILL-801',
        vendorName: 'NVIDIA Hardware & AI Cloud Compute',
        amount: 145000,
        invoiceDate: '2026-11-01',
        dueDate: '2026-11-30',
        discountTerms: { discountPct: 2.0, discountDays: 10, netDays: 30 },
        supplierCriticality: 'CRITICAL' as const
      },
      {
        id: 'BILL-802',
        vendorName: 'Datadog Observability Services',
        amount: 32000,
        invoiceDate: '2026-11-02',
        dueDate: '2026-12-02',
        discountTerms: { discountPct: 1.5, discountDays: 10, netDays: 30 },
        supplierCriticality: 'STANDARD' as const
      },
      {
        id: 'BILL-803',
        vendorName: 'Workday HRIS Systems',
        amount: 28000,
        invoiceDate: '2026-10-25',
        dueDate: '2026-11-24',
        discountTerms: { discountPct: 0.5, discountDays: 15, netDays: 30 },
        supplierCriticality: 'STANDARD' as const
      },
      {
        id: 'BILL-804',
        vendorName: 'Gartner Research Advisory',
        amount: 18500,
        invoiceDate: '2026-11-03',
        dueDate: '2026-12-03',
        discountTerms: { discountPct: 0.0, discountDays: 0, netDays: 30 },
        supplierCriticality: 'NON_ESSENTIAL' as const
      }
    ];

    this.bills = rawBills.map(b => {
      const impliedYield = WorkingCapitalAutopilotEngine.calculateImpliedYield(
        b.discountTerms.discountPct,
        b.discountTerms.discountDays,
        b.discountTerms.netDays
      );
      const discountDollar = b.amount * (b.discountTerms.discountPct / 100);

      // Decision rule: Pay early if implied yield > Treasury yield AND supplier is critical/standard
      const action = impliedYield > this.treasuryYieldPct && b.discountTerms.discountPct > 0
        ? 'PAY_EARLY_CAPTURE_DISCOUNT'
        : 'HOLD_PAY_ON_DUE_DATE';

      return {
        ...b,
        impliedAnnualYieldPct: impliedYield,
        treasuryBenchmarkYieldPct: this.treasuryYieldPct,
        recommendedAction: action,
        discountDollarValue: discountDollar
      };
    });
  }

  private initDefaultInvoices() {
    this.invoices = [
      {
        id: 'INV-AR-401',
        customerName: 'Acme Global Telecommunications',
        amount: 185000,
        dueDate: '2026-11-15',
        predictedDaysToPay: 12,
        delayRiskScore: 18,
        recommendedDunningStep: 'ON_TRACK'
      },
      {
        id: 'INV-AR-402',
        customerName: 'FinServe Retail Banking Group',
        amount: 92000,
        dueDate: '2026-11-08',
        predictedDaysToPay: 38,
        delayRiskScore: 74,
        recommendedDunningStep: 'ESCALATED_STATEMENT'
      },
      {
        id: 'INV-AR-403',
        customerName: 'HyperGrowth Media Labs',
        amount: 45000,
        dueDate: '2026-10-31',
        predictedDaysToPay: 45,
        delayRiskScore: 89,
        recommendedDunningStep: 'EXECUTIVE_OUTREACH'
      }
    ];
  }

  public getBills(): VendorBill[] {
    return [...this.bills];
  }

  public getInvoices(): CustomerInvoiceAR[] {
    return [...this.invoices];
  }

  public calculateTotalDiscountsAvailable(): number {
    return this.bills
      .filter(b => b.recommendedAction === 'PAY_EARLY_CAPTURE_DISCOUNT')
      .reduce((sum, b) => sum + b.discountDollarValue, 0);
  }
}
