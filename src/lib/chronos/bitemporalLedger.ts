// Chronos: Bitemporal Time-Travel Ledger Engine
// Valid Time (When economic event happened) vs Transaction Time (When known to system)

export interface TimeRange {
  start: string; // ISO 8601 UTC
  end: string | null; // null represents active / current infinity
}

export interface MoneyAmount {
  units: number; // Minor units (cents/paise) or float representation
  currency: string;
}

export interface BitemporalEvent<T = Record<string, any>> {
  eventId: string;
  tenantId: string;
  legalEntityId: string;
  bookId: string; // 'US_GAAP' | 'IFRS' | 'LOCAL_STATUTORY' | 'MANAGEMENT'
  accountCode: string;
  accountName: string;
  eventType: 'JOURNAL_ENTRY' | 'ACCRUAL' | 'INVOICE_POSTED' | 'PAYMENT_SETTLED' | 'RECONCILIATION_CORRECTION';
  debit: number;
  credit: number;
  currency: string;
  payload: T;
  
  // Bitemporal Dimensions
  validTime: TimeRange;
  transactionTime: TimeRange;
  
  // Provenance & Chain
  actor: {
    type: 'HUMAN' | 'AGENT' | 'SYSTEM';
    id: string;
    role?: string;
  };
  reasonCode?: string;
  supersededEventId?: string;
  previousEventHash: string;
  contentHash: string;
}

export interface AsOfCoordinates {
  validAt: string; // Date string (YYYY-MM-DD)
  knownAt: string; // Date string (YYYY-MM-DD or ISO)
}

export interface AccountBalanceSnapshot {
  accountCode: string;
  accountName: string;
  debitTotal: number;
  creditTotal: number;
  netBalance: number;
  eventCount: number;
}

export interface RestatementDiff {
  accountCode: string;
  accountName: string;
  originalBalance: number;
  revisedBalance: number;
  variance: number;
  reason: string;
  lateArrival: boolean;
}

// Pure SHA-256 helper in browser/node environment
async function sha256(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback fast hash
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

export class BitemporalLedger {
  private events: BitemporalEvent[] = [];
  private lastHash: string = '0000000000000000000000000000000000000000000000000000000000000000';

  constructor(initialEvents: BitemporalEvent[] = []) {
    this.events = [...initialEvents];
    if (this.events.length > 0) {
      this.lastHash = this.events[this.events.length - 1].contentHash;
    }
  }

  public async appendEvent(
    data: Omit<BitemporalEvent, 'contentHash' | 'previousEventHash'>
  ): Promise<BitemporalEvent> {
    const rawPayload = JSON.stringify({
      id: data.eventId,
      entity: data.legalEntityId,
      account: data.accountCode,
      debit: data.debit,
      credit: data.credit,
      valid: data.validTime,
      tx: data.transactionTime,
      prev: this.lastHash
    });

    const contentHash = await sha256(rawPayload);
    const event: BitemporalEvent = {
      ...data,
      previousEventHash: this.lastHash,
      contentHash
    };

    this.events.push(event);
    this.lastHash = contentHash;
    return event;
  }

  // As-Of query: returns exact state as of (validAt, knownAt)
  public queryAsOf(coords: AsOfCoordinates): AccountBalanceSnapshot[] {
    const targetValid = new Date(coords.validAt).getTime();
    const targetKnown = new Date(coords.knownAt).getTime();

    // Filter events active in bitemporal slice:
    // 1. Transaction time start <= knownAt AND (transaction time end is null OR > knownAt)
    // 2. Valid time start <= validAt AND (valid time end is null OR > validAt)
    const matching = this.events.filter(e => {
      const txStart = new Date(e.transactionTime.start).getTime();
      const txEnd = e.transactionTime.end ? new Date(e.transactionTime.end).getTime() : Infinity;
      const valStart = new Date(e.validTime.start).getTime();
      const valEnd = e.validTime.end ? new Date(e.validTime.end).getTime() : Infinity;

      const isKnown = txStart <= targetKnown && targetKnown < txEnd;
      const isValid = valStart <= targetValid && targetValid < valEnd;
      return isKnown && isValid;
    });

    const accountMap = new Map<string, AccountBalanceSnapshot>();

    matching.forEach(e => {
      const current = accountMap.get(e.accountCode) || {
        accountCode: e.accountCode,
        accountName: e.accountName,
        debitTotal: 0,
        creditTotal: 0,
        netBalance: 0,
        eventCount: 0
      };

      current.debitTotal += e.debit;
      current.creditTotal += e.credit;
      current.netBalance += (e.debit - e.credit);
      current.eventCount += 1;

      accountMap.set(e.accountCode, current);
    });

    return Array.from(accountMap.values());
  }

  // Calculate Restatement Diff between two knowledge points
  public computeRestatementDiff(
    validAt: string,
    knownAtOriginal: string,
    knownAtRevised: string
  ): RestatementDiff[] {
    const original = this.queryAsOf({ validAt, knownAt: knownAtOriginal });
    const revised = this.queryAsOf({ validAt, knownAt: knownAtRevised });

    const diffs: RestatementDiff[] = [];
    const allAccounts = Array.from(new Set([
      ...original.map(a => a.accountCode),
      ...revised.map(a => a.accountCode)
    ]));

    for (const code of allAccounts) {
      const orig = original.find(a => a.accountCode === code);
      const rev = revised.find(a => a.accountCode === code);

      const origBal = orig ? orig.netBalance : 0;
      const revBal = rev ? rev.netBalance : 0;
      const variance = revBal - origBal;

      if (Math.abs(variance) > 0.001) {
        diffs.push({
          accountCode: code,
          accountName: rev?.accountName || orig?.accountName || code,
          originalBalance: origBal,
          revisedBalance: revBal,
          variance,
          reason: variance > 0 ? 'Late Inflow / Correction' : 'Late Expense / Correction',
          lateArrival: !orig && !!rev
        });
      }
    }

    return diffs;
  }

  // Compute Merkle Root for commitment
  public async computeMerkleRoot(eventList: BitemporalEvent[] = this.events): Promise<string> {
    if (eventList.length === 0) return '0'.repeat(64);
    let hashes = eventList.map(e => e.contentHash);

    while (hashes.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < hashes.length; i += 2) {
        if (i + 1 < hashes.length) {
          nextLevel.push(await sha256(hashes[i] + hashes[i + 1]));
        } else {
          nextLevel.push(hashes[i]);
        }
      }
      hashes = nextLevel;
    }

    return hashes[0];
  }

  public getAllEvents(): BitemporalEvent[] {
    return [...this.events];
  }
}

// Generate Realistic Sample Seed Data demonstrating Late Arrivals & Restatements
export function generateChronosSeedData(): BitemporalEvent[] {
  return [
    {
      eventId: 'evt-101',
      tenantId: 'tenant-apex',
      legalEntityId: 'ent-us-corp',
      bookId: 'US_GAAP',
      accountCode: '4000',
      accountName: 'SaaS Subscription Revenue',
      eventType: 'JOURNAL_ENTRY',
      debit: 0,
      credit: 1250000,
      currency: 'USD',
      payload: { invoiceRef: 'INV-2026-001', customer: 'Acme Enterprises' },
      validTime: { start: '2026-01-15T00:00:00Z', end: null },
      transactionTime: { start: '2026-01-15T10:00:00Z', end: null },
      actor: { type: 'HUMAN', id: 'usr-controller' },
      previousEventHash: '0000000000000000000000000000000000000000000000000000000000000000',
      contentHash: 'a1b2c3d4e5f60101010101010101010101010101010101010101010101010101'
    },
    {
      eventId: 'evt-102',
      tenantId: 'tenant-apex',
      legalEntityId: 'ent-us-corp',
      bookId: 'US_GAAP',
      accountCode: '5000',
      accountName: 'Cloud Infrastructure COGS',
      eventType: 'JOURNAL_ENTRY',
      debit: 280000,
      credit: 0,
      currency: 'USD',
      payload: { vendor: 'AWS Cloud Services', invoiceRef: 'AWS-9912' },
      validTime: { start: '2026-01-31T00:00:00Z', end: null },
      transactionTime: { start: '2026-02-01T14:30:00Z', end: null },
      actor: { type: 'AGENT', id: 'agent-capture-ocr' },
      previousEventHash: 'a1b2c3d4e5f60101010101010101010101010101010101010101010101010101',
      contentHash: 'b2c3d4e5f6a10202020202020202020202020202020202020202020202020202'
    },
    // Late-arriving invoice for January that arrived in March! (Classic Restatement Case)
    {
      eventId: 'evt-103',
      tenantId: 'tenant-apex',
      legalEntityId: 'ent-us-corp',
      bookId: 'US_GAAP',
      accountCode: '6100',
      accountName: 'Legal & Compliance Advisory',
      eventType: 'ACCRUAL',
      debit: 75000,
      credit: 0,
      currency: 'USD',
      payload: { vendor: 'Cooley LLP', note: 'Late received Q1 advisory billing' },
      validTime: { start: '2026-01-20T00:00:00Z', end: null }, // Valid in Jan
      transactionTime: { start: '2026-03-12T16:45:00Z', end: null }, // Only known in March
      actor: { type: 'HUMAN', id: 'usr-ca-auditor' },
      reasonCode: 'LATE_INVOICE_ARRIVAL',
      previousEventHash: 'b2c3d4e5f6a10202020202020202020202020202020202020202020202020202',
      contentHash: 'c3d4e5f6a1b20303030303030303030303030303030303030303030303030303'
    },
    // Revenue Correction: Contract discount applied retroactively
    {
      eventId: 'evt-104',
      tenantId: 'tenant-apex',
      legalEntityId: 'ent-us-corp',
      bookId: 'US_GAAP',
      accountCode: '4000',
      accountName: 'SaaS Subscription Revenue',
      eventType: 'RECONCILIATION_CORRECTION',
      debit: 45000, // Debit revenue reduces net revenue
      credit: 0,
      currency: 'USD',
      payload: { customer: 'Acme Enterprises', note: 'SLA refund debit memo' },
      validTime: { start: '2026-01-28T00:00:00Z', end: null },
      transactionTime: { start: '2026-03-25T11:20:00Z', end: null }, // Discovered in late March
      actor: { type: 'HUMAN', id: 'usr-cfo' },
      reasonCode: 'SLA_CREDIT_ADJUSTMENT',
      previousEventHash: 'c3d4e5f6a1b20303030303030303030303030303030303030303030303030303',
      contentHash: 'd4e5f6a1b2c30404040404040404040404040404040404040404040404040404'
    }
  ];
}
