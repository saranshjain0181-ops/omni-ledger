export interface AssetClass {
    id: string;
    name: string;
    yieldRate: number; // Annualized
    liquidityDays: number;
    riskScore: number; // 1-10 (1 is safest)
}

export interface KnapsackInput {
    totalCash: number;
    monthlyBurnRate: number;
    assets: AssetClass[];
    maxRiskTolerance: number; // max average risk
}

export interface AllocationResult {
    assetId: string;
    amount: number;
    expectedYield: number;
}

export class KnapsackRouter {
    /**
     * Fractional knapsack yield optimization for excess operational cash.
     * Enforces a 60-day burn liquidity floor (untouchable buffer).
     */
    static optimizeAllocation(input: KnapsackInput): {
        allocations: AllocationResult[],
        bufferCash: number,
        totalExpectedYield: number
    } {
        // 60-day burn = 2 months
        const liquidityFloor = input.monthlyBurnRate * 2;
        
        if (input.totalCash <= liquidityFloor) {
            return {
                allocations: [],
                bufferCash: input.totalCash,
                totalExpectedYield: 0
            };
        }
        
        let deployableCash = input.totalCash - liquidityFloor;
        const allocations: AllocationResult[] = [];
        let totalExpectedYield = 0;
        
        // Filter by risk tolerance
        const validAssets = input.assets.filter(a => a.riskScore <= input.maxRiskTolerance);
        
        // Sort by yield rate descending (Fractional Knapsack greedy approach)
        validAssets.sort((a, b) => b.yieldRate - a.yieldRate);
        
        // Since it's continuous money and no max capacity per asset specified in basic knapsack, 
        // a pure greedy approach puts 100% in the highest yield.
        // However, standard portfolio knapsack might have limits. 
        // Let's assume we can allocate everything to the best asset, or spread it for risk.
        // We will spread it evenly among top 2 if they exist for slight diversification,
        // or just greedy to the top 1. Let's do pure greedy as requested by "fractional knapsack".
        
        for (const asset of validAssets) {
            if (deployableCash <= 0) break;
            
            // Assume no upper bound per asset for now, so it takes all deployable cash
            const amount = deployableCash;
            const y = amount * asset.yieldRate;
            
            allocations.push({
                assetId: asset.id,
                amount: amount,
                expectedYield: y
            });
            
            totalExpectedYield += y;
            deployableCash -= amount;
        }
        
        return {
            allocations,
            bufferCash: liquidityFloor,
            totalExpectedYield
        };
    }
}
