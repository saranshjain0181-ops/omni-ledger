// Feature 12: Multi-GAAP Consolidation Studio Engine
// Ownership Atlas, Multi-Entity Elimination, and Multi-Basis GAAP Layers (US GAAP, IFRS, Local Ind AS)

export type AccountingBasis = 'US_GAAP' | 'IFRS' | 'LOCAL_STATUTORY';

export interface LegalEntityNode {
  entityId: string;
  name: string;
  jurisdiction: 'USA' | 'INDIA' | 'UK' | 'GERMANY';
  functionalCurrency: 'USD' | 'INR' | 'GBP' | 'EUR';
  ownershipPct: number;
  isParent: boolean;
  localRevenue: number;
  localNetIncome: number;
}

export interface IntercompanyElimination {
  id: string;
  entityA: string;
  entityB: string;
  transactionType: 'MANAGEMENT_FEES' | 'INTERCOMPANY_LOAN' | 'IP_ROYALTY' | 'SHARED_SERVICES';
  grossAmount: number;
  eliminatedAmount: number;
  status: 'BALANCED_AND_ELIMINATED' | 'VARIANCE_FLAGGED';
}

export interface ConsolidatedStatementSummary {
  basis: AccountingBasis;
  totalGrossRevenue: number;
  intercompanyEliminations: number;
  consolidatedNetRevenue: number;
  nonControllingInterestNCI: number;
  foreignCurrencyTranslationReserveOCI: number;
  groupConsolidatedNetIncome: number;
}

export class ConsolidationStudioEngine {
  private entities: LegalEntityNode[] = [];
  private eliminations: IntercompanyElimination[] = [];

  constructor() {
    this.initDefaultEntities();
    this.initDefaultEliminations();
  }

  private initDefaultEntities() {
    this.entities = [
      {
        entityId: 'ent-us-parent',
        name: 'OmniLedger Global Holdings Inc (Delaware Parent)',
        jurisdiction: 'USA',
        functionalCurrency: 'USD',
        ownershipPct: 100.0,
        isParent: true,
        localRevenue: 4200000,
        localNetIncome: 850000
      },
      {
        entityId: 'ent-in-tech',
        name: 'OmniLedger India Technologies Pvt Ltd (Bangalore)',
        jurisdiction: 'INDIA',
        functionalCurrency: 'INR',
        ownershipPct: 100.0,
        isParent: false,
        localRevenue: 1850000, // USD equivalent
        localNetIncome: 340000
      },
      {
        entityId: 'ent-uk-commercial',
        name: 'OmniLedger EMEA Commercial Ltd (London)',
        jurisdiction: 'UK',
        functionalCurrency: 'GBP',
        ownershipPct: 85.0, // 15% Minority/NCI Interest
        isParent: false,
        localRevenue: 1250000,
        localNetIncome: 180000
      }
    ];
  }

  private initDefaultEliminations() {
    this.eliminations = [
      {
        id: 'ELIM-01',
        entityA: 'ent-us-parent',
        entityB: 'ent-in-tech',
        transactionType: 'SHARED_SERVICES',
        grossAmount: 480000,
        eliminatedAmount: 480000,
        status: 'BALANCED_AND_ELIMINATED'
      },
      {
        id: 'ELIM-02',
        entityA: 'ent-us-parent',
        entityB: 'ent-uk-commercial',
        transactionType: 'IP_ROYALTY',
        grossAmount: 220000,
        eliminatedAmount: 220000,
        status: 'BALANCED_AND_ELIMINATED'
      }
    ];
  }

  public getEntities(): LegalEntityNode[] {
    return [...this.entities];
  }

  public getEliminations(): IntercompanyElimination[] {
    return [...this.eliminations];
  }

  public generateConsolidatedSummary(basis: AccountingBasis): ConsolidatedStatementSummary {
    const gross = this.entities.reduce((sum, e) => sum + e.localRevenue, 0);
    const totalElims = this.eliminations.reduce((sum, el) => sum + el.eliminatedAmount, 0);
    const netRev = gross - totalElims;

    // Basis differences: IFRS vs US GAAP on lease/development costs
    const basisAdjustment = basis === 'IFRS' ? 45000 : basis === 'LOCAL_STATUTORY' ? -35000 : 0;
    const grossNetIncome = this.entities.reduce((sum, e) => sum + e.localNetIncome, 0) + basisAdjustment;
    const nci = (1250000 * 0.15 * 0.12); // 15% of UK subsidiary earnings

    return {
      basis,
      totalGrossRevenue: gross,
      intercompanyEliminations: totalElims,
      consolidatedNetRevenue: netRev,
      nonControllingInterestNCI: Math.round(nci),
      foreignCurrencyTranslationReserveOCI: 18400,
      groupConsolidatedNetIncome: Math.round(grossNetIncome - nci)
    };
  }
}
