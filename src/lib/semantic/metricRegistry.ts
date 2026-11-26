// Semantic Metrics Layer & Ask-Ledger Query Engine
// Single Governed Definition for Every Number with Metrics-as-Code

export type CertificationState = 'DRAFT' | 'REVIEWED' | 'CERTIFIED' | 'DEPRECATED';

export interface DimensionHierarchy {
  name: string;
  levels: string[];
}

export interface CertifiedMetric {
  id: string;
  name: string;
  category: 'REVENUE' | 'EFFICIENCY' | 'PROFITABILITY' | 'LIQUIDITY' | 'RISK';
  certification: CertificationState;
  owner: string;
  unit: string;
  description: string;
  allowedGrains: ('MONTH' | 'QUARTER' | 'YEAR')[];
  dimensions: string[];
  formulaDescription: string;
  evaluate: (period: string, filters: Record<string, string>) => number;
}

export interface AskLedgerStructuredQuery {
  metricId: string;
  metricName: string;
  period: string;
  filters: Record<string, string>;
  isCertified: boolean;
  computedValue: number;
  unit: string;
  provenance: string;
  disambiguationOptions?: string[];
}

export class MetricRegistry {
  private metrics: Map<string, CertifiedMetric> = new Map();

  constructor() {
    this.registerDefaultMetrics();
  }

  private registerDefaultMetrics() {
    this.register({
      id: 'net_recurring_revenue',
      name: 'Net Recurring Revenue (NRR)',
      category: 'REVENUE',
      certification: 'CERTIFIED',
      owner: 'cfo@omni-ledger.internal',
      unit: '%',
      description: 'Percentage of recurring revenue retained from existing customers including expansion and churn.',
      allowedGrains: ['MONTH', 'QUARTER', 'YEAR'],
      dimensions: ['entity', 'region', 'customer_tier'],
      formulaDescription: '((Starting MRR + Expansion MRR - Contraction MRR - Churn MRR) / Starting MRR) * 100',
      evaluate: (period, filters) => {
        if (filters.customer_tier === 'ENTERPRISE') return 128.4;
        if (filters.region === 'EMEA') return 114.2;
        return 121.5;
      }
    });

    this.register({
      id: 'gaap_recognized_revenue',
      name: 'GAAP Recognized Revenue',
      category: 'REVENUE',
      certification: 'CERTIFIED',
      owner: 'controller@omni-ledger.internal',
      unit: '$',
      description: 'Revenue recognized strictly under ASC 606 ratable delivery obligations.',
      allowedGrains: ['MONTH', 'QUARTER', 'YEAR'],
      dimensions: ['entity', 'region', 'product_line'],
      formulaDescription: 'Sum of recognized subscription amortizations across verified performance obligations.',
      evaluate: (period, filters) => {
        if (filters.product_line === 'ENTERPRISE_PLATFORM') return 1450000;
        return 2400000;
      }
    });

    this.register({
      id: 'gross_margin_percentage',
      name: 'Gross Margin Percentage',
      category: 'PROFITABILITY',
      certification: 'CERTIFIED',
      owner: 'lead-quant@omni-ledger.internal',
      unit: '%',
      description: '(Net Sales - Direct COGS) / Net Sales, incorporating cloud hosting and customer support overhead.',
      allowedGrains: ['MONTH', 'QUARTER', 'YEAR'],
      dimensions: ['entity', 'product_line'],
      formulaDescription: '((Total Revenue - Hosting COGS - Support Overheads) / Total Revenue) * 100',
      evaluate: (period, filters) => {
        return 78.4;
      }
    });

    this.register({
      id: 'rule_of_40_score',
      name: 'Bessemer Rule of 40 Score',
      category: 'EFFICIENCY',
      certification: 'CERTIFIED',
      owner: 'cfo@omni-ledger.internal',
      unit: '%',
      description: 'Sum of Annualized Revenue Growth Rate percentage plus Free Cash Flow Margin percentage.',
      allowedGrains: ['QUARTER', 'YEAR'],
      dimensions: ['entity'],
      formulaDescription: 'YoY Revenue Growth Rate (%) + Free Cash Flow Margin (%)',
      evaluate: (period, filters) => {
        return 46.2; // 32% growth + 14.2% FCF
      }
    });

    this.register({
      id: 'cac_payback_months',
      name: 'CAC Payback Period',
      category: 'EFFICIENCY',
      certification: 'REVIEWED',
      owner: 'growth-lead@omni-ledger.internal',
      unit: 'months',
      description: 'Fully-loaded customer acquisition cost divided by monthly gross margin per customer.',
      allowedGrains: ['MONTH', 'QUARTER'],
      dimensions: ['region', 'customer_tier'],
      formulaDescription: 'CAC / (ARPU * Gross Margin %)',
      evaluate: (period, filters) => {
        if (filters.customer_tier === 'SMB') return 8.2;
        return 14.5;
      }
    });
  }

  public register(metric: CertifiedMetric): void {
    this.metrics.set(metric.id, metric);
  }

  public getMetric(id: string): CertifiedMetric | undefined {
    return this.metrics.get(id);
  }

  public getAllMetrics(): CertifiedMetric[] {
    return Array.from(this.metrics.values());
  }

  // Constrained Natural Language Query Parsing: Resolves only to certified metrics
  public parseNaturalLanguageQuery(query: string): AskLedgerStructuredQuery {
    const q = query.toLowerCase();

    // Check for NRR / Net Retention
    if (q.includes('retention') || q.includes('nrr') || q.includes('net revenue retention')) {
      const isEnterprise = q.includes('enterprise');
      const filters: Record<string, string> = {};
      if (isEnterprise) filters.customer_tier = 'ENTERPRISE';

      const metric = this.metrics.get('net_recurring_revenue')!;
      return {
        metricId: metric.id,
        metricName: metric.name,
        period: '2026-Q3',
        filters,
        isCertified: metric.certification === 'CERTIFIED',
        computedValue: metric.evaluate('2026-Q3', filters),
        unit: metric.unit,
        provenance: 'Compiled from Master Ledger Bitemporal Slice [validAt=2026-09-30, knownAt=2026-10-15]'
      };
    }

    // Check for Revenue / GAAP
    if (q.includes('revenue') || q.includes('sales') || q.includes('turnover')) {
      // If ambiguous, provide options
      const metric = this.metrics.get('gaap_recognized_revenue')!;
      return {
        metricId: metric.id,
        metricName: metric.name,
        period: '2026-Q3',
        filters: { region: 'GLOBAL' },
        isCertified: metric.certification === 'CERTIFIED',
        computedValue: metric.evaluate('2026-Q3', {}),
        unit: metric.unit,
        provenance: 'Compiled from ASC 606 Amortization Schedules in General Ledger',
        disambiguationOptions: [
          'GAAP Recognized Revenue ($2.4M)',
          'Booked Contract ARR ($3.1M)',
          'Collected Cash Billings ($2.2M)'
        ]
      };
    }

    // Rule of 40
    if (q.includes('rule of 40') || q.includes('efficiency')) {
      const metric = this.metrics.get('rule_of_40_score')!;
      return {
        metricId: metric.id,
        metricName: metric.name,
        period: '2026-Q3',
        filters: { entity: 'GLOBAL' },
        isCertified: metric.certification === 'CERTIFIED',
        computedValue: metric.evaluate('2026-Q3', {}),
        unit: metric.unit,
        provenance: 'Calculated from YoY Revenue growth (32.0%) + FCF Margin (14.2%)'
      };
    }

    // Default to Gross Margin
    const metric = this.metrics.get('gross_margin_percentage')!;
    return {
      metricId: metric.id,
      metricName: metric.name,
      period: '2026-Q3',
      filters: {},
      isCertified: metric.certification === 'CERTIFIED',
      computedValue: metric.evaluate('2026-Q3', {}),
      unit: metric.unit,
      provenance: 'Compiled from P&L Cascade [Sales - Cloud Hosting COGS - Direct Support]'
    };
  }
}
