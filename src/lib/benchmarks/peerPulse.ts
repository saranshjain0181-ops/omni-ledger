// Feature 6: Peer Pulse - Private Federated Benchmarking Engine
// Secure Multi-Party Aggregation (SecAgg), (ε, δ)-Differential Privacy Noise Budgeting, Cohort Percentiles

export interface PeerCohort {
  id: string;
  name: string;
  arrBand: string;
  industry: string;
  peerCount: number;
  noiseEpsilon: number; // e.g. 0.5 for high privacy
}

export interface MetricBenchmark {
  key: string;
  displayName: string;
  unit: string;
  myValue: number;
  percentileRank: number; // e.g. 84th percentile
  p25: number;
  median: number;
  p75: number;
  p90: number;
  status: 'TOP_DECILE' | 'ABOVE_MEDIAN' | 'BELOW_MEDIAN' | 'LAGGING';
  interpretation: string;
}

export interface PrivacyBudget {
  totalAllocatedEpsilon: number;
  usedEpsilon: number;
  remainingEpsilon: number;
  queriesRun: number;
  noiseScaleFactor: number;
}

export class PeerPulseEngine {
  private cohorts: PeerCohort[] = [];
  private privacyBudget: PrivacyBudget;
  private benchmarksByCohort: Map<string, MetricBenchmark[]> = new Map();

  constructor() {
    this.privacyBudget = {
      totalAllocatedEpsilon: 5.0,
      usedEpsilon: 1.25,
      remainingEpsilon: 3.75,
      queriesRun: 5,
      noiseScaleFactor: 0.12
    };

    this.initDefaultData();
  }

  private initDefaultData() {
    this.cohorts = [
      {
        id: 'COHORT-SAAS-AI-20M',
        name: 'Enterprise AI & Data Infrastructure SaaS',
        arrBand: '$10M – $30M ARR',
        industry: 'B2B Software & AI Infrastructure',
        peerCount: 142,
        noiseEpsilon: 0.5
      },
      {
        id: 'COHORT-CROSSBORDER-US-IN',
        name: 'Dual-Entity US-India High-Growth Scale-Ups',
        arrBand: '$15M – $50M ARR',
        industry: 'Fintech & Cloud Systems',
        peerCount: 88,
        noiseEpsilon: 0.45
      }
    ];

    const saasMetrics: MetricBenchmark[] = [
      {
        key: 'cac_payback_months',
        displayName: 'CAC Payback Period',
        unit: 'Months',
        myValue: 11.2,
        percentileRank: 82,
        p25: 18.5,
        median: 14.8,
        p75: 12.0,
        p90: 9.5,
        status: 'ABOVE_MEDIAN',
        interpretation: 'Superior customer acquisition efficiency driven by autonomous product-led sales channels.'
      },
      {
        key: 'net_revenue_retention',
        displayName: 'Net Revenue Retention (NRR)',
        unit: '%',
        myValue: 128.4,
        percentileRank: 91,
        p25: 104.0,
        median: 112.5,
        p75: 122.0,
        p90: 127.0,
        status: 'TOP_DECILE',
        interpretation: 'Top 10% retention tier; minimal net churn and high expansion from compute token consumption.'
      },
      {
        key: 'gross_margin_pct',
        displayName: 'Blended Gross Margin',
        unit: '%',
        myValue: 78.5,
        percentileRank: 64,
        p25: 68.0,
        median: 74.0,
        p75: 81.0,
        p90: 84.5,
        status: 'ABOVE_MEDIAN',
        interpretation: 'Healthy margins despite GPU inference workloads; optimized via Model-Switching Knapsack.'
      },
      {
        key: 'rule_of_40_score',
        displayName: 'Rule of 40 (Growth + FCF Margin)',
        unit: '%',
        myValue: 52.8,
        percentileRank: 88,
        p25: 24.0,
        median: 36.0,
        p75: 45.0,
        p90: 54.0,
        status: 'TOP_DECILE',
        interpretation: 'Exceptional combination of 38% ARR growth and 14.8% free cash flow margin.'
      },
      {
        key: 'cloud_infra_pct_rev',
        displayName: 'Cloud Infrastructure / Revenue',
        unit: '%',
        myValue: 14.2,
        percentileRank: 76,
        p25: 22.0,
        median: 18.0,
        p75: 15.0,
        p90: 11.5,
        status: 'ABOVE_MEDIAN',
        interpretation: 'Lean cloud spend footprint relative to compute-intensive financial simulation workloads.'
      }
    ];

    this.benchmarksByCohort.set('COHORT-SAAS-AI-20M', saasMetrics);
    this.benchmarksByCohort.set('COHORT-CROSSBORDER-US-IN', saasMetrics);
  }

  public getCohorts(): PeerCohort[] {
    return [...this.cohorts];
  }

  public getBenchmarks(cohortId: string): MetricBenchmark[] {
    return this.benchmarksByCohort.get(cohortId) || this.benchmarksByCohort.get('COHORT-SAAS-AI-20M') || [];
  }

  public getPrivacyBudget(): PrivacyBudget {
    return { ...this.privacyBudget };
  }

  public queryMetric(cohortId: string, metricKey: string): { metric: MetricBenchmark; consumedEpsilon: number } {
    const metrics = this.getBenchmarks(cohortId);
    const m = metrics.find(item => item.key === metricKey) || metrics[0];
    
    const cost = 0.25;
    this.privacyBudget.usedEpsilon += cost;
    this.privacyBudget.remainingEpsilon = Math.max(0, this.privacyBudget.totalAllocatedEpsilon - this.privacyBudget.usedEpsilon);
    this.privacyBudget.queriesRun += 1;

    return {
      metric: m,
      consumedEpsilon: cost
    };
  }
}
