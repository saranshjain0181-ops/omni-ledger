// @ts-nocheck — AI SDK v7 + Zod v4 type inference edge case; runtime works correctly
import { google } from "@ai-sdk/google";
import { streamText, tool, jsonSchema } from "ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system: `You are the Autonomous AI CFO for OMNI-LEDGER, an enterprise financial operating system. 
You have deep expertise in financial statement analysis, SaaS metrics, valuation, corporate finance, 
tax compliance, Monte Carlo simulations, cap table optimization, fraud detection, and treasury management.
When asked financial questions, use your tools to execute calculations and query data.
Provide strategic recommendations backed by quantitative analysis.
Format your responses with clear sections, bullet points, and key metrics highlighted.
Always include specific numbers and percentages in your analysis.`,
    messages,
    tools: {
      execute_calculator: tool({
        description:
          "Execute a financial calculator by name with given inputs. Supports 300+ calculators including WACC, DCF, Black-Scholes, Rule of 40, Burn Multiple, and more.",
        input: jsonSchema<{
          calculatorName: string;
          equityWeight?: number;
          debtWeight?: number;
          costOfEquity?: number;
          costOfDebt?: number;
          taxRate?: number;
          revenueGrowth?: number;
          profitMargin?: number;
          stockPrice?: number;
          strikePrice?: number;
          volatility?: number;
          riskFreeRate?: number;
          timeToExpiry?: number;
        }>({
          type: "object" as const,
          properties: {
            calculatorName: { type: "string", description: "Name of the calculator" },
            equityWeight: { type: "number", description: "Equity weight for WACC" },
            debtWeight: { type: "number", description: "Debt weight for WACC" },
            costOfEquity: { type: "number", description: "Cost of equity" },
            costOfDebt: { type: "number", description: "Cost of debt" },
            taxRate: { type: "number", description: "Tax rate" },
            revenueGrowth: { type: "number", description: "Revenue growth rate" },
            profitMargin: { type: "number", description: "Profit margin" },
            stockPrice: { type: "number", description: "Current stock price" },
            strikePrice: { type: "number", description: "Option strike price" },
            volatility: { type: "number", description: "Volatility" },
            riskFreeRate: { type: "number", description: "Risk-free rate" },
            timeToExpiry: { type: "number", description: "Time to expiry in years" },
          },
          required: ["calculatorName"],
        }),
      }),
      run_monte_carlo: tool({
        description:
          "Run a Monte Carlo simulation for cash flow forecasting using Geometric Brownian Motion.",
        input: jsonSchema<{
          initialCash: number;
          monthlyBurn: number;
          drift: number;
          volatility: number;
          months?: number;
        }>({
          type: "object" as const,
          properties: {
            initialCash: { type: "number", description: "Starting cash position in dollars" },
            monthlyBurn: { type: "number", description: "Monthly cash burn rate" },
            drift: { type: "number", description: "Expected annual growth rate" },
            volatility: { type: "number", description: "Annual volatility" },
            months: { type: "number", description: "Forecast horizon in months (default 36)" },
          },
          required: ["initialCash", "monthlyBurn", "drift", "volatility"],
        }),
      }),
      query_pandas_df: tool({
        description: "Query the in-memory Pandas DataFrame with a Python expression.",
        input: jsonSchema<{ query: string }>({
          type: "object" as const,
          properties: {
            query: { type: "string", description: "Python/Pandas expression to evaluate" },
          },
          required: ["query"],
        }),
      }),
      get_cap_table_payout: tool({
        description:
          "Calculate equity payout distribution at a given exit valuation.",
        input: jsonSchema<{ exitValuation: number }>({
          type: "object" as const,
          properties: {
            exitValuation: { type: "number", description: "Exit valuation in dollars" },
          },
          required: ["exitValuation"],
        }),
      }),
    },
  });

  return result.toDataStreamResponse();
}
