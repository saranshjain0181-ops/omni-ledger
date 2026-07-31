export type MarketsInput = {
    spotPrice?: number;
    strikePrice?: number;
    timeToMaturity?: number;
    riskFreeRate?: number;
    volatility?: number;
    dividendYield?: number;
    expectedMarketReturn?: number;
    beta?: number;
    cashFlows?: number[];
    cashFlowTimes?: number[];
    yieldToMaturity?: number;
    bondPrice?: number;
    faceValue?: number;
    couponRate?: number;
    frequency?: number;
    portfolioReturn?: number;
    portfolioReturns?: number[];
    benchmarkReturn?: number;
    benchmarkReturns?: number[];
    downsideDeviation?: number;
    trackingError?: number;
};

// Standard Normal cumulative distribution function
function N(x: number): number {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    if (x > 0) return 1 - prob;
    return prob;
}

export function calculateD1(S: number, K: number, t: number, r: number, v: number, q: number = 0): number {
    if (v === 0 || t === 0) return 0;
    return (Math.log(S / K) + (r - q + v * v / 2) * t) / (v * Math.sqrt(t));
}

export function calculateD2(d1: number, v: number, t: number): number {
    return d1 - v * Math.sqrt(t);
}

/**
 * Calculates Black-Scholes Call Option Price.
 */
export function calculateBlackScholesCall(input: MarketsInput): number {
    const { spotPrice = 0, strikePrice = 0, timeToMaturity = 0, riskFreeRate = 0, volatility = 0, dividendYield = 0 } = input;
    if (spotPrice === 0 || strikePrice === 0 || timeToMaturity === 0 || volatility === 0) return 0;
    const d1 = calculateD1(spotPrice, strikePrice, timeToMaturity, riskFreeRate, volatility, dividendYield);
    const d2 = calculateD2(d1, volatility, timeToMaturity);
    return spotPrice * Math.exp(-dividendYield * timeToMaturity) * N(d1) - strikePrice * Math.exp(-riskFreeRate * timeToMaturity) * N(d2);
}

/**
 * Calculates Black-Scholes Put Option Price.
 */
export function calculateBlackScholesPut(input: MarketsInput): number {
    const { spotPrice = 0, strikePrice = 0, timeToMaturity = 0, riskFreeRate = 0, volatility = 0, dividendYield = 0 } = input;
    if (spotPrice === 0 || strikePrice === 0 || timeToMaturity === 0 || volatility === 0) return 0;
    const d1 = calculateD1(spotPrice, strikePrice, timeToMaturity, riskFreeRate, volatility, dividendYield);
    const d2 = calculateD2(d1, volatility, timeToMaturity);
    return strikePrice * Math.exp(-riskFreeRate * timeToMaturity) * N(-d2) - spotPrice * Math.exp(-dividendYield * timeToMaturity) * N(-d1);
}

/**
 * Calculates Expected Return using CAPM.
 */
export function calculateCAPM(input: MarketsInput): number {
    const { riskFreeRate = 0, expectedMarketReturn = 0, beta = 0 } = input;
    return riskFreeRate + beta * (expectedMarketReturn - riskFreeRate);
}

/**
 * Calculates Macaulay Duration.
 */
export function calculateMacaulayDuration(input: MarketsInput): number {
    const { cashFlows = [], cashFlowTimes = [], yieldToMaturity = 0, bondPrice = 0 } = input;
    if (bondPrice === 0 || cashFlows.length === 0) return 0;
    let macD = 0;
    for (let i = 0; i < cashFlows.length; i++) {
        const t = cashFlowTimes[i] || (i + 1);
        const cf = cashFlows[i];
        macD += (t * cf) / Math.pow(1 + yieldToMaturity, t);
    }
    return macD / bondPrice;
}

/**
 * Calculates Modified Duration.
 */
export function calculateModifiedDuration(input: MarketsInput): number {
    const macD = calculateMacaulayDuration(input);
    const ytm = input.yieldToMaturity || 0;
    const freq = input.frequency || 1;
    return macD / (1 + ytm / freq);
}

/**
 * Calculates Yield to Maturity (Newton-Raphson).
 */
export function calculateYTM(input: MarketsInput): number {
    const { bondPrice = 0, faceValue = 0, couponRate = 0, timeToMaturity = 0, frequency = 1 } = input;
    if (bondPrice === 0 || timeToMaturity === 0) return 0;
    const coupon = (faceValue * couponRate) / frequency;
    const periods = timeToMaturity * frequency;
    let ytm = couponRate; // initial guess
    for (let iter = 0; iter < 100; iter++) {
        let pv = 0;
        let dpv = 0;
        for (let t = 1; t <= periods; t++) {
            const df = Math.pow(1 + ytm / frequency, -t);
            pv += coupon * df;
            dpv += -t / frequency * coupon * Math.pow(1 + ytm / frequency, -t - 1);
        }
        pv += faceValue * Math.pow(1 + ytm / frequency, -periods);
        dpv += -periods / frequency * faceValue * Math.pow(1 + ytm / frequency, -periods - 1);
        
        const diff = pv - bondPrice;
        if (Math.abs(diff) < 1e-6) break;
        ytm = ytm - diff / dpv;
    }
    return ytm;
}

/**
 * Calculates Bond Convexity.
 */
export function calculateBondConvexity(input: MarketsInput): number {
    const { cashFlows = [], cashFlowTimes = [], yieldToMaturity = 0, bondPrice = 0, frequency = 1 } = input;
    if (bondPrice === 0) return 0;
    let convexity = 0;
    for (let i = 0; i < cashFlows.length; i++) {
        const t = cashFlowTimes[i] || (i + 1);
        const cf = cashFlows[i];
        convexity += (cf * t * (t + 1)) / Math.pow(1 + yieldToMaturity / frequency, t + 2);
    }
    return convexity / bondPrice;
}

/**
 * Calculates Sharpe Ratio.
 */
export function calculateSharpeRatio(input: MarketsInput): number {
    const { portfolioReturn = 0, riskFreeRate = 0, volatility = 0 } = input; // volatility here is portfolio std dev
    if (volatility === 0) return 0;
    return (portfolioReturn - riskFreeRate) / volatility;
}

/**
 * Calculates Sortino Ratio.
 */
export function calculateSortinoRatio(input: MarketsInput): number {
    const { portfolioReturn = 0, riskFreeRate = 0, downsideDeviation = 0 } = input;
    if (downsideDeviation === 0) return 0;
    return (portfolioReturn - riskFreeRate) / downsideDeviation;
}

/**
 * Calculates Treynor Ratio.
 */
export function calculateTreynorRatio(input: MarketsInput): number {
    const { portfolioReturn = 0, riskFreeRate = 0, beta = 0 } = input;
    if (beta === 0) return 0;
    return (portfolioReturn - riskFreeRate) / beta;
}

/**
 * Calculates Jensen's Alpha.
 */
export function calculateJensensAlpha(input: MarketsInput): number {
    const { portfolioReturn = 0, riskFreeRate = 0, beta = 0, expectedMarketReturn = 0 } = input;
    const expectedReturn = riskFreeRate + beta * (expectedMarketReturn - riskFreeRate);
    return portfolioReturn - expectedReturn;
}

/**
 * Calculates Information Ratio.
 */
export function calculateInformationRatio(input: MarketsInput): number {
    const { portfolioReturn = 0, benchmarkReturn = 0, trackingError = 0 } = input;
    if (trackingError === 0) return 0;
    return (portfolioReturn - benchmarkReturn) / trackingError;
}

/**
 * Calculates Beta (Covariance / Variance).
 */
export function calculateBeta(input: MarketsInput): number {
    const { portfolioReturns = [], benchmarkReturns = [] } = input;
    if (portfolioReturns.length !== benchmarkReturns.length || portfolioReturns.length < 2) return 0;
    
    const n = portfolioReturns.length;
    const meanP = portfolioReturns.reduce((a, b) => a + b, 0) / n;
    const meanB = benchmarkReturns.reduce((a, b) => a + b, 0) / n;
    
    let covar = 0;
    let varB = 0;
    
    for (let i = 0; i < n; i++) {
        covar += (portfolioReturns[i] - meanP) * (benchmarkReturns[i] - meanB);
        varB += Math.pow(benchmarkReturns[i] - meanB, 2);
    }
    
    if (varB === 0) return 0;
    return covar / varB;
}
