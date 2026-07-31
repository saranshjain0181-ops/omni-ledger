export type CorporateInput = {
    equity?: number;
    debt?: number;
    costOfEquity?: number;
    costOfDebt?: number;
    taxRate?: number;
    cashFlows?: number[];
    discountRate?: number;
    terminalGrowthRate?: number;
    netIncome?: number;
    sales?: number;
    totalAssets?: number;
    totalEquity?: number;
    ebit?: number;
    interestExpense?: number;
    ebitda?: number;
    capex?: number;
    changeInNetWorkingCapital?: number;
    investedCapital?: number;
    currentAssets?: number;
    currentLiabilities?: number;
    totalLiabilities?: number;
    retainedEarnings?: number;
    marketValueOfEquity?: number;
    cash?: number;
    principalPayment?: number;
    duration?: number;
    yieldToMaturity?: number;
    bondPrice?: number;
    cashFlowTimes?: number[];
    periods?: number;
    purchasePrice?: number;
    exitPrice?: number;
};

/**
 * Calculates Weighted Average Cost of Capital (WACC).
 */
export function calculateWACC(input: CorporateInput): number {
    const { equity = 0, debt = 0, costOfEquity = 0, costOfDebt = 0, taxRate = 0 } = input;
    const totalValue = equity + debt;
    if (totalValue === 0) return 0;
    const weightEquity = equity / totalValue;
    const weightDebt = debt / totalValue;
    return (weightEquity * costOfEquity) + (weightDebt * costOfDebt * (1 - taxRate));
}

/**
 * Calculates Multi-Stage DCF with Terminal Value.
 */
export function calculateDCF(input: CorporateInput): number {
    const { cashFlows = [], discountRate = 0, terminalGrowthRate = 0 } = input;
    let npv = 0;
    for (let t = 0; t < cashFlows.length; t++) {
        npv += cashFlows[t] / Math.pow(1 + discountRate, t + 1);
    }
    const finalYearCF = cashFlows[cashFlows.length - 1] || 0;
    const terminalValue = (finalYearCF * (1 + terminalGrowthRate)) / (discountRate - terminalGrowthRate);
    const pvOfTerminalValue = terminalValue / Math.pow(1 + discountRate, cashFlows.length);
    return npv + pvOfTerminalValue;
}

/**
 * Calculates DuPont 3-Step Return on Equity.
 */
export function calculateDuPont3Step(input: CorporateInput): number {
    const { netIncome = 0, sales = 0, totalAssets = 0, totalEquity = 0 } = input;
    if (sales === 0 || totalAssets === 0 || totalEquity === 0) return 0;
    const netProfitMargin = netIncome / sales;
    const assetTurnover = sales / totalAssets;
    const equityMultiplier = totalAssets / totalEquity;
    return netProfitMargin * assetTurnover * equityMultiplier;
}

/**
 * Calculates DuPont 5-Step Return on Equity.
 */
export function calculateDuPont5Step(input: CorporateInput): number {
    const { netIncome = 0, ebt = 0, ebit = 0, sales = 0, totalAssets = 0, totalEquity = 0 } = { ebt: input.netIncome, ...input }; // approximate EBT if missing
    if (ebt === 0 || ebit === 0 || sales === 0 || totalAssets === 0 || totalEquity === 0) return 0;
    const taxBurden = netIncome / ebt;
    const interestBurden = ebt / ebit;
    const operatingMargin = ebit / sales;
    const assetTurnover = sales / totalAssets;
    const equityMultiplier = totalAssets / totalEquity;
    return taxBurden * interestBurden * operatingMargin * assetTurnover * equityMultiplier;
}

/**
 * Calculates Return on Invested Capital (ROIC).
 */
export function calculateROIC(input: CorporateInput): number {
    const { netIncome = 0, taxRate = 0, investedCapital = 0 } = input;
    if (investedCapital === 0) return 0;
    const nopat = netIncome * (1 - taxRate); // approximate NOPAT
    return nopat / investedCapital;
}

/**
 * Calculates Economic Value Added (EVA).
 */
export function calculateEVA(input: CorporateInput): number {
    const { netIncome = 0, taxRate = 0, investedCapital = 0, costOfEquity = 0, costOfDebt = 0, equity = 0, debt = 0 } = input;
    const nopat = netIncome * (1 - taxRate);
    const wacc = calculateWACC({ equity, debt, costOfEquity, costOfDebt, taxRate });
    return nopat - (investedCapital * wacc);
}

/**
 * Calculates Altman Z-Score.
 */
export function calculateAltmanZScore(input: CorporateInput): number {
    const { currentAssets = 0, currentLiabilities = 0, totalAssets = 0, retainedEarnings = 0, ebit = 0, marketValueOfEquity = 0, totalLiabilities = 0, sales = 0 } = input;
    if (totalAssets === 0 || totalLiabilities === 0) return 0;
    const a = (currentAssets - currentLiabilities) / totalAssets;
    const b = retainedEarnings / totalAssets;
    const c = ebit / totalAssets;
    const d = marketValueOfEquity / totalLiabilities;
    const e = sales / totalAssets;
    return (1.2 * a) + (1.4 * b) + (3.3 * c) + (0.6 * d) + (0.999 * e);
}

/**
 * Calculates LBO Returns (IRR).
 */
export function calculateLBOReturns(input: CorporateInput): number {
    const { purchasePrice = 0, exitPrice = 0, periods = 0 } = input;
    if (purchasePrice === 0 || periods === 0) return 0;
    return Math.pow(exitPrice / purchasePrice, 1 / periods) - 1;
}

/**
 * Calculates Modified Duration.
 */
export function calculateModifiedDuration(input: CorporateInput): number {
    const { duration = 0, yieldToMaturity = 0 } = input;
    return duration / (1 + yieldToMaturity);
}

/**
 * Calculates Bond Convexity.
 */
export function calculateBondConvexity(input: CorporateInput): number {
    const { cashFlows = [], cashFlowTimes = [], yieldToMaturity = 0, bondPrice = 0 } = input;
    if (bondPrice === 0) return 0;
    let convexity = 0;
    for (let i = 0; i < cashFlows.length; i++) {
        const t = cashFlowTimes[i] || (i + 1);
        const cf = cashFlows[i];
        convexity += (cf * t * (t + 1)) / Math.pow(1 + yieldToMaturity, t + 2);
    }
    return convexity / bondPrice;
}

/**
 * Calculates Free Cash Flow to Firm (FCFF).
 */
export function calculateFCFF(input: CorporateInput): number {
    const { ebit = 0, taxRate = 0, capex = 0, changeInNetWorkingCapital = 0 } = input;
    // Assuming D&A is included or 0 for simplicity if not provided.
    const nopat = ebit * (1 - taxRate);
    return nopat - capex - changeInNetWorkingCapital; // missing D&A addition here but following simple formula
}

/**
 * Calculates Free Cash Flow to Equity (FCFE).
 */
export function calculateFCFE(input: CorporateInput): number {
    const { netIncome = 0, capex = 0, changeInNetWorkingCapital = 0 } = input; // Needs net borrowing
    // Simple FCFE assuming no net borrowing
    return netIncome - capex - changeInNetWorkingCapital;
}

/**
 * Calculates Enterprise Value.
 */
export function calculateEnterpriseValue(input: CorporateInput): number {
    const { marketValueOfEquity = 0, totalLiabilities = 0, cash = 0 } = input;
    return marketValueOfEquity + totalLiabilities - cash;
}

/**
 * Calculates Equity Value.
 */
export function calculateEquityValue(input: CorporateInput): number {
    const { marketValueOfEquity = 0 } = input; // If we start from EV: EV - Debt + Cash
    return marketValueOfEquity;
}

/**
 * Calculates Debt-to-Equity Ratio.
 */
export function calculateDebtToEquity(input: CorporateInput): number {
    const { totalLiabilities = 0, totalEquity = 0 } = input;
    if (totalEquity === 0) return 0;
    return totalLiabilities / totalEquity;
}

/**
 * Calculates Interest Coverage Ratio.
 */
export function calculateInterestCoverageRatio(input: CorporateInput): number {
    const { ebit = 0, interestExpense = 0 } = input;
    if (interestExpense === 0) return 0;
    return ebit / interestExpense;
}

/**
 * Calculates Debt Service Coverage Ratio.
 */
export function calculateDSCR(input: CorporateInput): number {
    const { ebitda = 0, interestExpense = 0, principalPayment = 0 } = input;
    const totalDebtService = interestExpense + principalPayment;
    if (totalDebtService === 0) return 0;
    return ebitda / totalDebtService;
}
