export type EconomicsInput = {
    quantity1?: number;
    quantity2?: number;
    price1?: number;
    price2?: number;
    income1?: number;
    income2?: number;
    crossPrice1?: number;
    crossPrice2?: number;
    marketShares?: number[];
    giniIncomes?: number[];
    tax?: number;
    fixedCosts?: number;
    variableCostPerUnit?: number;
    pricePerUnit?: number;
    willingnessToPay?: number[];
    actualPrice?: number;
    willingnessToSell?: number[];
    totalCost1?: number;
    totalCost2?: number;
    totalRevenue1?: number;
    totalRevenue2?: number;
};

/**
 * Calculates Price Elasticity of Demand.
 */
export function calculatePriceElasticityOfDemand(input: EconomicsInput): number {
    const { quantity1 = 0, quantity2 = 0, price1 = 0, price2 = 0 } = input;
    if (price1 === 0 || price2 === 0 || quantity1 === 0 || quantity1 === quantity2 || price1 === price2) return 0;
    const percentChangeQuantity = (quantity2 - quantity1) / ((quantity1 + quantity2) / 2);
    const percentChangePrice = (price2 - price1) / ((price1 + price2) / 2);
    return percentChangeQuantity / percentChangePrice;
}

/**
 * Calculates Cross-Price Elasticity.
 */
export function calculateCrossPriceElasticity(input: EconomicsInput): number {
    const { quantity1 = 0, quantity2 = 0, crossPrice1 = 0, crossPrice2 = 0 } = input;
    if (crossPrice1 === 0 || crossPrice2 === 0 || quantity1 === 0 || quantity1 === quantity2 || crossPrice1 === crossPrice2) return 0;
    const percentChangeQuantity = (quantity2 - quantity1) / ((quantity1 + quantity2) / 2);
    const percentChangeCrossPrice = (crossPrice2 - crossPrice1) / ((crossPrice1 + crossPrice2) / 2);
    return percentChangeQuantity / percentChangeCrossPrice;
}

/**
 * Calculates Income Elasticity.
 */
export function calculateIncomeElasticity(input: EconomicsInput): number {
    const { quantity1 = 0, quantity2 = 0, income1 = 0, income2 = 0 } = input;
    if (income1 === 0 || income2 === 0 || quantity1 === 0 || quantity1 === quantity2 || income1 === income2) return 0;
    const percentChangeQuantity = (quantity2 - quantity1) / ((quantity1 + quantity2) / 2);
    const percentChangeIncome = (income2 - income1) / ((income1 + income2) / 2);
    return percentChangeQuantity / percentChangeIncome;
}

/**
 * Calculates Herfindahl-Hirschman Index (HHI).
 */
export function calculateHHI(input: EconomicsInput): number {
    const { marketShares = [] } = input;
    return marketShares.reduce((acc, share) => acc + (share * 100) ** 2, 0); // Assuming shares are decimals
}

/**
 * Calculates Gini Coefficient.
 */
export function calculateGiniCoefficient(input: EconomicsInput): number {
    const { giniIncomes = [] } = input;
    if (giniIncomes.length === 0) return 0;
    const sorted = [...giniIncomes].sort((a, b) => a - b);
    const n = sorted.length;
    let sumDiff = 0;
    let sum = 0;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            sumDiff += Math.abs(sorted[i] - sorted[j]);
        }
        sum += sorted[i];
    }
    const mean = sum / n;
    if (mean === 0) return 0;
    return sumDiff / (2 * n * n * mean);
}

/**
 * Calculates Deadweight Loss.
 */
export function calculateDeadweightLoss(input: EconomicsInput): number {
    const { price1 = 0, price2 = 0, quantity1 = 0, quantity2 = 0, tax = 0 } = input; // Simplified linear model
    // DWL = 0.5 * (P2 - P1) * (Q1 - Q2)
    return 0.5 * Math.abs(price2 - price1) * Math.abs(quantity1 - quantity2);
}

/**
 * Calculates Break-Even Threshold in units.
 */
export function calculateBreakEvenThreshold(input: EconomicsInput): number {
    const { fixedCosts = 0, pricePerUnit = 0, variableCostPerUnit = 0 } = input;
    const contributionMargin = pricePerUnit - variableCostPerUnit;
    if (contributionMargin <= 0) return Infinity;
    return fixedCosts / contributionMargin;
}

/**
 * Calculates Consumer Surplus.
 */
export function calculateConsumerSurplus(input: EconomicsInput): number {
    const { willingnessToPay = [], actualPrice = 0 } = input;
    let surplus = 0;
    for (const wtp of willingnessToPay) {
        if (wtp > actualPrice) surplus += (wtp - actualPrice);
    }
    return surplus;
}

/**
 * Calculates Producer Surplus.
 */
export function calculateProducerSurplus(input: EconomicsInput): number {
    const { willingnessToSell = [], actualPrice = 0 } = input;
    let surplus = 0;
    for (const wts of willingnessToSell) {
        if (actualPrice > wts) surplus += (actualPrice - wts);
    }
    return surplus;
}

/**
 * Calculates Marginal Cost.
 */
export function calculateMarginalCost(input: EconomicsInput): number {
    const { totalCost1 = 0, totalCost2 = 0, quantity1 = 0, quantity2 = 0 } = input;
    const dQ = quantity2 - quantity1;
    if (dQ === 0) return 0;
    return (totalCost2 - totalCost1) / dQ;
}

/**
 * Calculates Marginal Revenue.
 */
export function calculateMarginalRevenue(input: EconomicsInput): number {
    const { totalRevenue1 = 0, totalRevenue2 = 0, quantity1 = 0, quantity2 = 0 } = input;
    const dQ = quantity2 - quantity1;
    if (dQ === 0) return 0;
    return (totalRevenue2 - totalRevenue1) / dQ;
}

/**
 * Calculates Profit Maximization Point (Returns quantity difference to reach MR=MC, simplified).
 */
export function calculateProfitMaximizationPoint(input: EconomicsInput): number {
    const mc = calculateMarginalCost(input);
    const mr = calculateMarginalRevenue(input);
    // Ideally requires a function, returning difference for now
    return mr - mc; 
}
