export type SaasInput = {
    salesAndMarketingExpense?: number;
    newARR?: number;
    cac?: number;
    arpu?: number;
    grossMargin?: number;
    newCustomers?: number;
    totalMarketingExpense?: number;
    totalSalesExpense?: number;
    totalOverheadExpense?: number;
    startingMRR?: number;
    expansionMRR?: number;
    contractionMRR?: number;
    churnMRR?: number;
    startingCustomers?: number;
    churnedCustomers?: number;
    revenueGrowthRate?: number;
    profitMargin?: number;
    netBurnRate?: number;
    netNewARR?: number;
    invitationsSent?: number;
    conversionRate?: number;
    upgradesMRR?: number;
};

/**
 * Calculates the Magic Number (efficiency of sales and marketing).
 */
export function calculateMagicNumber(input: SaasInput): number {
    if (!input.newARR || !input.salesAndMarketingExpense) return 0;
    return input.newARR / input.salesAndMarketingExpense;
}

/**
 * Calculates CAC Payback Period in months.
 */
export function calculateCACPaybackPeriod(input: SaasInput): number {
    if (!input.cac || !input.arpu || !input.grossMargin) return 0;
    return input.cac / (input.arpu * input.grossMargin);
}

/**
 * Calculates Blended CAC.
 */
export function calculateBlendedCAC(input: SaasInput): number {
    if (!input.salesAndMarketingExpense || !input.newCustomers) return 0;
    return input.salesAndMarketingExpense / input.newCustomers;
}

/**
 * Calculates Fully-Loaded CAC.
 */
export function calculateFullyLoadedCAC(input: SaasInput): number {
    if (!input.totalMarketingExpense || !input.totalSalesExpense || !input.totalOverheadExpense || !input.newCustomers) return 0;
    return (input.totalMarketingExpense + input.totalSalesExpense + input.totalOverheadExpense) / input.newCustomers;
}

/**
 * Calculates Net Revenue Retention (NRR).
 */
export function calculateNRR(input: SaasInput): number {
    if (!input.startingMRR) return 0;
    const { startingMRR, expansionMRR = 0, contractionMRR = 0, churnMRR = 0 } = input;
    return ((startingMRR + expansionMRR - contractionMRR - churnMRR) / startingMRR) * 100;
}

/**
 * Calculates Gross Revenue Retention (GRR).
 */
export function calculateGRR(input: SaasInput): number {
    if (!input.startingMRR) return 0;
    const { startingMRR, contractionMRR = 0, churnMRR = 0 } = input;
    return ((startingMRR - contractionMRR - churnMRR) / startingMRR) * 100;
}

/**
 * Calculates Rule of 40.
 */
export function calculateRuleOf40(input: SaasInput): number {
    if (input.revenueGrowthRate === undefined || input.profitMargin === undefined) return 0;
    return input.revenueGrowthRate + input.profitMargin;
}

/**
 * Calculates Burn Multiple.
 */
export function calculateBurnMultiple(input: SaasInput): number {
    if (!input.netBurnRate || !input.netNewARR) return 0;
    return input.netBurnRate / input.netNewARR;
}

/**
 * Calculates Virality K-Factor.
 */
export function calculateKFactor(input: SaasInput): number {
    if (!input.invitationsSent || !input.conversionRate) return 0;
    return input.invitationsSent * input.conversionRate;
}

/**
 * Calculates MRR (Monthly Recurring Revenue).
 */
export function calculateMRR(input: SaasInput): number {
    if (!input.startingMRR) return 0;
    const { startingMRR, newARR = 0, expansionMRR = 0, contractionMRR = 0, churnMRR = 0 } = input;
    // Assuming newARR is annual, converted to MRR for new business
    const newMRR = newARR / 12;
    return startingMRR + newMRR + expansionMRR - contractionMRR - churnMRR;
}

/**
 * Calculates ARR (Annual Recurring Revenue).
 */
export function calculateARR(input: SaasInput): number {
    return calculateMRR(input) * 12;
}

/**
 * Calculates Customer Churn Rate.
 */
export function calculateChurnRate(input: SaasInput): number {
    if (!input.startingCustomers || !input.churnedCustomers) return 0;
    return (input.churnedCustomers / input.startingCustomers) * 100;
}

/**
 * Calculates Quick Ratio.
 */
export function calculateQuickRatio(input: SaasInput): number {
    const { newARR = 0, expansionMRR = 0, contractionMRR = 0, churnMRR = 0 } = input;
    const newMRR = newARR / 12;
    const churnContraction = contractionMRR + churnMRR;
    if (churnContraction === 0) return 0;
    return (newMRR + expansionMRR) / churnContraction;
}

/**
 * Calculates Customer Lifetime Value (LTV).
 */
export function calculateLTV(input: SaasInput): number {
    if (!input.arpu || !input.grossMargin || !input.startingCustomers || !input.churnedCustomers) return 0;
    const churnRate = input.churnedCustomers / input.startingCustomers;
    if (churnRate === 0) return 0;
    return (input.arpu * input.grossMargin) / churnRate;
}

/**
 * Calculates LTV to CAC Ratio.
 */
export function calculateLTVCACRatio(input: SaasInput): number {
    const ltv = calculateLTV(input);
    const cac = calculateBlendedCAC(input);
    if (cac === 0) return 0;
    return ltv / cac;
}

/**
 * Calculates Months to Recover CAC.
 */
export function calculateMonthsToRecoverCAC(input: SaasInput): number {
    return calculateCACPaybackPeriod(input);
}

/**
 * Calculates Net Dollar Retention (Same as NRR).
 */
export function calculateNetDollarRetention(input: SaasInput): number {
    return calculateNRR(input);
}

/**
 * Calculates Expansion Revenue Rate.
 */
export function calculateExpansionRevenueRate(input: SaasInput): number {
    if (!input.startingMRR || !input.expansionMRR) return 0;
    return (input.expansionMRR / input.startingMRR) * 100;
}

/**
 * Calculates Contraction Revenue Rate.
 */
export function calculateContractionRevenueRate(input: SaasInput): number {
    if (!input.startingMRR || !input.contractionMRR) return 0;
    return (input.contractionMRR / input.startingMRR) * 100;
}
