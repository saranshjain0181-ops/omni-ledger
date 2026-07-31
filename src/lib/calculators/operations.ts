export type OperationsInput = {
    inventory?: number;
    cogs?: number;
    accountsReceivable?: number;
    sales?: number;
    accountsPayable?: number;
    annualDemand?: number;
    orderCost?: number;
    holdingCost?: number;
    quantity?: number;
    price?: number;
    variableCost?: number;
    fixedCost?: number;
    ebit?: number;
    interest?: number;
    currentAssets?: number;
    currentLiabilities?: number;
    totalAssets?: number;
};

/**
 * Calculates Days Inventory Outstanding (DIO).
 */
export function calculateDIO(input: OperationsInput): number {
    const { inventory = 0, cogs = 0 } = input;
    if (cogs === 0) return 0;
    return (inventory / cogs) * 365;
}

/**
 * Calculates Days Sales Outstanding (DSO).
 */
export function calculateDSO(input: OperationsInput): number {
    const { accountsReceivable = 0, sales = 0 } = input;
    if (sales === 0) return 0;
    return (accountsReceivable / sales) * 365;
}

/**
 * Calculates Days Payable Outstanding (DPO).
 */
export function calculateDPO(input: OperationsInput): number {
    const { accountsPayable = 0, cogs = 0 } = input;
    if (cogs === 0) return 0;
    return (accountsPayable / cogs) * 365;
}

/**
 * Calculates Cash Conversion Cycle (CCC).
 */
export function calculateCCC(input: OperationsInput): number {
    return calculateDIO(input) + calculateDSO(input) - calculateDPO(input);
}

/**
 * Calculates Economic Order Quantity (EOQ).
 */
export function calculateEOQ(input: OperationsInput): number {
    const { annualDemand = 0, orderCost = 0, holdingCost = 0 } = input;
    if (holdingCost === 0) return 0;
    return Math.sqrt((2 * annualDemand * orderCost) / holdingCost);
}

/**
 * Calculates Degree of Operating Leverage (DOL).
 */
export function calculateDOL(input: OperationsInput): number {
    const { quantity = 0, price = 0, variableCost = 0, fixedCost = 0 } = input;
    const contributionMargin = quantity * (price - variableCost);
    const operatingIncome = contributionMargin - fixedCost;
    if (operatingIncome === 0) return 0;
    return contributionMargin / operatingIncome;
}

/**
 * Calculates Degree of Financial Leverage (DFL).
 */
export function calculateDFL(input: OperationsInput): number {
    const { ebit = 0, interest = 0 } = input;
    const ebt = ebit - interest;
    if (ebt === 0) return 0;
    return ebit / ebt;
}

/**
 * Calculates Degree of Combined Leverage (DCL).
 */
export function calculateDCL(input: OperationsInput): number {
    return calculateDOL(input) * calculateDFL(input);
}

/**
 * Calculates Working Capital Ratio (Current Ratio).
 */
export function calculateWorkingCapitalRatio(input: OperationsInput): number {
    const { currentAssets = 0, currentLiabilities = 0 } = input;
    if (currentLiabilities === 0) return 0;
    return currentAssets / currentLiabilities;
}

/**
 * Calculates Inventory Turnover.
 */
export function calculateInventoryTurnover(input: OperationsInput): number {
    const { cogs = 0, inventory = 0 } = input;
    if (inventory === 0) return 0;
    return cogs / inventory;
}

/**
 * Calculates Receivables Turnover.
 */
export function calculateReceivablesTurnover(input: OperationsInput): number {
    const { sales = 0, accountsReceivable = 0 } = input;
    if (accountsReceivable === 0) return 0;
    return sales / accountsReceivable;
}

/**
 * Calculates Payables Turnover.
 */
export function calculatePayablesTurnover(input: OperationsInput): number {
    const { cogs = 0, accountsPayable = 0 } = input;
    if (accountsPayable === 0) return 0;
    return cogs / accountsPayable;
}

/**
 * Calculates Asset Turnover.
 */
export function calculateAssetTurnover(input: OperationsInput): number {
    const { sales = 0, totalAssets = 0 } = input;
    if (totalAssets === 0) return 0;
    return sales / totalAssets;
}
