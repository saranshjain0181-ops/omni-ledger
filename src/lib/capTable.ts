export type InstrumentType = 'Common' | 'SeriesA' | 'SeriesB' | 'SeriesC' | 'SeriesD' | 'SeriesE' | 'PreMoneySAFE' | 'PostMoneySAFE' | 'ConvertibleNote' | 'OptionPool';

export interface Security {
    id: string;
    type: InstrumentType;
    owner: string;
    shares: number;
    investmentAmount: number;
    valuationCap?: number;
    discountRate?: number;
    interestRate?: number; // For CN
    issueDate?: Date;
    liquidationPreferenceMultiple?: number;
    participationCap?: number; // If 0, non-participating. If Infinity, fully participating.
    seniority?: number;
}

export interface CapTableState {
    securities: Security[];
}

export interface PayoutResult {
    owner: string;
    payout: number;
    type: InstrumentType;
}

export class CapTable {
    public state: CapTableState;

    constructor(initialState?: CapTableState) {
        this.state = initialState || { securities: [] };
    }

    addSecurity(security: Security) {
        this.state.securities.push(security);
    }

    // Convert notes and SAFEs based on a new priced round valuation
    convertInstruments(pricedRoundPreMoney: number, newPricePerShare: number) {
        // Simplified conversion logic
        for (const sec of this.state.securities) {
            if (sec.type === 'PreMoneySAFE' || sec.type === 'PostMoneySAFE' || sec.type === 'ConvertibleNote') {
                let conversionPrice = newPricePerShare;
                if (sec.discountRate) {
                    conversionPrice = newPricePerShare * (1 - sec.discountRate);
                }
                if (sec.valuationCap) {
                    // Assuming total outstanding shares calculation here is simplified
                    const outstanding = this.getTotalShares(); 
                    const capPrice = sec.valuationCap / outstanding;
                    conversionPrice = Math.min(conversionPrice, capPrice);
                }
                sec.shares = sec.investmentAmount / conversionPrice;
                // Once converted, we might treat it as preferred stock for exit
            }
        }
    }

    getTotalShares(): number {
        return this.state.securities.reduce((sum, sec) => sum + (sec.shares || 0), 0);
    }

    simulateExit(exitValue: number): PayoutResult[] {
        let remainingValue = exitValue;
        const payouts: PayoutResult[] = [];
        const secMap = new Map<string, PayoutResult>();

        // Sort by seniority (higher number = more senior, usually 1 is most senior but let's assume lower is senior: 1st, 2nd)
        // Let's assume 1 is highest priority.
        const sortedSecurities = [...this.state.securities].sort((a, b) => (a.seniority || 99) - (b.seniority || 99));

        // 1. Liquidation Preferences
        for (const sec of sortedSecurities) {
            if (remainingValue <= 0) break;
            if (sec.liquidationPreferenceMultiple && sec.liquidationPreferenceMultiple > 0) {
                const preferenceAmount = sec.investmentAmount * sec.liquidationPreferenceMultiple;
                const payout = Math.min(remainingValue, preferenceAmount);
                remainingValue -= payout;
                
                let current = secMap.get(sec.id) || { owner: sec.owner, payout: 0, type: sec.type };
                current.payout += payout;
                secMap.set(sec.id, current);
            }
        }

        // 2. Participation (simplified for pari-passu common & participating preferred)
        if (remainingValue > 0) {
            let totalParticipatingShares = 0;
            for (const sec of this.state.securities) {
                // If common, or participating preferred
                if (!sec.liquidationPreferenceMultiple || (sec.participationCap && sec.participationCap > 0)) {
                    totalParticipatingShares += sec.shares;
                }
            }

            if (totalParticipatingShares > 0) {
                const valuePerShare = remainingValue / totalParticipatingShares;
                for (const sec of this.state.securities) {
                    if (!sec.liquidationPreferenceMultiple || (sec.participationCap && sec.participationCap > 0)) {
                        const participationAmount = sec.shares * valuePerShare;
                        
                        let current = secMap.get(sec.id) || { owner: sec.owner, payout: 0, type: sec.type };
                        
                        // Check participation cap
                        let allowedParticipation = participationAmount;
                        if (sec.participationCap && sec.participationCap < Infinity) {
                            const maxTotalPayout = sec.investmentAmount * sec.participationCap;
                            if (current.payout + participationAmount > maxTotalPayout) {
                                allowedParticipation = Math.max(0, maxTotalPayout - current.payout);
                            }
                        }

                        current.payout += allowedParticipation;
                        // For a real model, unallocated remaining value would cascade back, ignoring for simplicity
                        secMap.set(sec.id, current);
                    }
                }
            }
        }

        return Array.from(secMap.values());
    }

    simulateExitRange(min: number = 5000000, max: number = 2000000000, steps: number = 10): { exitValue: number, payouts: PayoutResult[] }[] {
        const results = [];
        const stepSize = (max - min) / steps;
        for (let i = 0; i <= steps; i++) {
            const val = min + (stepSize * i);
            results.push({
                exitValue: val,
                payouts: this.simulateExit(val)
            });
        }
        return results;
    }
}
