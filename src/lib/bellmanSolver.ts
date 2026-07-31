export type TreasuryState = {
    cashLevel: number;
    timePeriod: number;
    marketCondition: 'BULL' | 'BEAR' | 'NEUTRAL';
};

export type AssetAction = 'T_BILLS' | 'MONEY_MARKET' | 'COMMERCIAL_PAPER' | 'USDC_POOL';

export interface YieldRates {
    T_BILLS: number;
    MONEY_MARKET: number;
    COMMERCIAL_PAPER: number;
    USDC_POOL: number;
}

export class BellmanSolver {
    private rates: YieldRates;
    private maxPeriods: number;
    private stateValues: Map<string, number> = new Map();
    private policy: Map<string, AssetAction> = new Map();
    
    constructor(rates: YieldRates, maxPeriods: number = 12) {
        this.rates = rates;
        this.maxPeriods = maxPeriods;
    }

    private getStateKey(state: TreasuryState): string {
        return `${state.cashLevel.toFixed(2)}|${state.timePeriod}|${state.marketCondition}`;
    }

    private getNextState(state: TreasuryState, action: AssetAction, marketShift: number): TreasuryState {
        const rate = this.rates[action];
        let nextCash = state.cashLevel * (1 + rate);
        
        // Simulating market condition transition based on shift
        let nextCond = state.marketCondition;
        if (marketShift > 0.8) nextCond = 'BULL';
        else if (marketShift < 0.2) nextCond = 'BEAR';
        
        return {
            cashLevel: nextCash,
            timePeriod: state.timePeriod + 1,
            marketCondition: nextCond
        };
    }

    public solve(initialCash: number, initialCondition: TreasuryState['marketCondition']) {
        const actions: AssetAction[] = ['T_BILLS', 'MONEY_MARKET', 'COMMERCIAL_PAPER', 'USDC_POOL'];
        const discountFactor = 0.99; // Time preference
        
        // Backward induction / Value iteration (simplified discrete)
        for (let t = this.maxPeriods; t >= 0; t--) {
            // Simplified state space for demonstration: just one path from initial, 
            // In a real DP we'd discretize cash levels.
            const cashLevels = [initialCash]; // Should expand based on transitions
            const conditions: TreasuryState['marketCondition'][] = ['BULL', 'BEAR', 'NEUTRAL'];
            
            for (const cash of cashLevels) {
                for (const cond of conditions) {
                    const state: TreasuryState = { cashLevel: cash, timePeriod: t, marketCondition: cond };
                    const key = this.getStateKey(state);
                    
                    if (t === this.maxPeriods) {
                        this.stateValues.set(key, cash); // Terminal value is just the cash
                        continue;
                    }
                    
                    let bestValue = -Infinity;
                    let bestAction: AssetAction = 'T_BILLS';
                    
                    for (const action of actions) {
                        // Expected value over stochastic market shifts
                        let expectedValue = 0;
                        const shifts = [0.1, 0.5, 0.9]; // Bear, Neutral, Bull probabilities
                        const probs = [0.33, 0.34, 0.33];
                        
                        for (let i = 0; i < shifts.length; i++) {
                            const nextState = this.getNextState(state, action, shifts[i]);
                            const nextKey = this.getStateKey(nextState);
                            
                            // Approximation if next state not perfectly in discrete set
                            const nextVal = this.stateValues.get(nextKey) || nextState.cashLevel; 
                            expectedValue += probs[i] * nextVal;
                        }
                        
                        const qValue = discountFactor * expectedValue;
                        if (qValue > bestValue) {
                            bestValue = qValue;
                            bestAction = action;
                        }
                    }
                    
                    this.stateValues.set(key, bestValue);
                    this.policy.set(key, bestAction);
                }
            }
        }
        
        return {
            optimalPolicy: this.policy,
            valueMap: this.stateValues
        };
    }

    public getOptimalAction(state: TreasuryState): AssetAction {
        const key = this.getStateKey(state);
        return this.policy.get(key) || 'T_BILLS';
    }
}
