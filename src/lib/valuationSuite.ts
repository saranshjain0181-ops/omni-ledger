import { calculateDCF, calculateDuPont5Step } from './calculators/corporate';

export interface DCFInput {
    cashFlows: number[];
    wacc: number;
    terminalGrowthRate: number;
}

export interface LBOInput {
    purchasePrice: number;
    equityContribution: number;
    seniorDebt: number;
    seniorRate: number;
    mezzanineDebt: number;
    mezzRate: number;
    pikDebt: number;
    pikRate: number;
    years: number;
    ebitda: number[];
    exitMultiple: number;
}

export interface DuPontInput {
    netIncome: number;
    ebt: number;
    ebit: number;
    sales: number;
    totalAssets: number;
    totalEquity: number;
}

export class ValuationSuite {
    
    static calculateMultiStageDCF(input: DCFInput): number {
        return calculateDCF({
            cashFlows: input.cashFlows,
            discountRate: input.wacc,
            terminalGrowthRate: input.terminalGrowthRate
        });
    }

    static decomposeDuPont(input: DuPontInput) {
        const { netIncome, ebt, ebit, sales, totalAssets, totalEquity } = input;
        
        const taxEfficiency = netIncome / ebt;
        const interestBurden = ebt / ebit;
        const operatingMargin = ebit / sales;
        const assetTurnover = sales / totalAssets;
        const financialLeverage = totalAssets / totalEquity;
        
        const roe = taxEfficiency * interestBurden * operatingMargin * assetTurnover * financialLeverage;
        
        return {
            taxEfficiency,
            interestBurden,
            operatingMargin,
            assetTurnover,
            financialLeverage,
            roe
        };
    }

    static runLBOModel(input: LBOInput) {
        let senior = input.seniorDebt;
        let mezz = input.mezzanineDebt;
        let pik = input.pikDebt;
        let equity = input.equityContribution;
        
        const schedules = [];
        
        for (let i = 0; i < input.years; i++) {
            const currentEbitda = input.ebitda[i] || input.ebitda[input.ebitda.length - 1];
            
            const seniorInterest = senior * input.seniorRate;
            const mezzInterest = mezz * input.mezzRate;
            const pikInterest = pik * input.pikRate;
            
            // PIK interest adds to principal
            pik += pikInterest;
            
            // Assume free cash flow after interest pays down senior debt first (simplified)
            // Need taxes, capex, wc... assuming EBITDA - Interest = FCF for simplified model
            let fcf = currentEbitda - seniorInterest - mezzInterest; // PIK doesn't consume cash
            
            if (fcf > 0) {
                const seniorPaydown = Math.min(senior, fcf);
                senior -= seniorPaydown;
                fcf -= seniorPaydown;
                
                const mezzPaydown = Math.min(mezz, fcf);
                mezz -= mezzPaydown;
            }
            
            schedules.push({
                year: i + 1,
                ebitda: currentEbitda,
                seniorDebt: senior,
                mezzanineDebt: mezz,
                pikDebt: pik
            });
        }
        
        const finalEbitda = input.ebitda[input.years - 1] || input.ebitda[input.ebitda.length - 1];
        const enterpriseValue = finalEbitda * input.exitMultiple;
        const remainingDebt = senior + mezz + pik;
        const exitEquity = enterpriseValue - remainingDebt;
        
        const irr = Math.pow(exitEquity / equity, 1 / input.years) - 1;
        
        return {
            schedules,
            exitEnterpriseValue: enterpriseValue,
            remainingDebt,
            exitEquity,
            irr
        };
    }

    static generateSensitivityTable(
        baseInput: any,
        xParam: string,
        xValues: number[],
        yParam: string,
        yValues: number[],
        calcFunction: (input: any) => number
    ): { x: number, y: number, result: number }[] {
        const results = [];
        for (const y of yValues) {
            for (const x of xValues) {
                const input = { ...baseInput, [xParam]: x, [yParam]: y };
                results.push({
                    x,
                    y,
                    result: calcFunction(input)
                });
            }
        }
        return results;
    }
}
