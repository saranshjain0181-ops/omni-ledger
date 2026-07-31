export interface ModelCost {
    id: string;
    provider: string; // OpenAI, Anthropic, Gemini, DeepSeek, Llama-3
    inputCostPer1k: number;
    outputCostPer1k: number;
    latencyMs: number;
}

export interface TaskRequirements {
    avgInputTokens: number;
    avgOutputTokens: number;
    taskVolume: number;
    humanHourlyRate: number;
    humanTasksPerHour: number;
    revenuePerTask: number;
}

export interface RoutingDecision {
    recommendedModel: string;
    aiCostPerTask: number;
    humanCostPerTask: number;
    crossoverVolume: number; // Volume at which AI cost > Human cost (usually AI is cheaper, but maybe bulk discounts or API limits apply, or human cost is fixed)
    marginAlert: boolean;
    grossMargin: number;
}

export class ModelSwitchRouter {
    private models: ModelCost[];

    constructor(models: ModelCost[]) {
        this.models = models;
    }

    calculateCosts(task: TaskRequirements, model: ModelCost) {
        const inputCost = (task.avgInputTokens / 1000) * model.inputCostPer1k;
        const outputCost = (task.avgOutputTokens / 1000) * model.outputCostPer1k;
        return inputCost + outputCost;
    }

    evaluate(task: TaskRequirements): RoutingDecision {
        let bestModel = this.models[0];
        let lowestCost = this.calculateCosts(task, bestModel);

        for (const model of this.models) {
            const cost = this.calculateCosts(task, model);
            if (cost < lowestCost) {
                lowestCost = cost;
                bestModel = model;
            }
        }

        const humanCostPerTask = task.humanHourlyRate / task.humanTasksPerHour;
        
        // Crossover point: if there is a fixed infrastructure cost, it would make sense.
        // For simplicity, we just find the volume where total AI cost would exceed total human cost,
        // which implies AI cost per task > Human cost per task (in which case crossover is 0).
        let crossoverVolume = Infinity;
        if (lowestCost > humanCostPerTask) {
            crossoverVolume = 0; // AI is already more expensive
        }

        // 20% gross margin threshold alert
        const costOfGoodsSold = lowestCost; // Assuming AI cost is COGS
        const grossMargin = (task.revenuePerTask - costOfGoodsSold) / task.revenuePerTask;
        const marginAlert = grossMargin < 0.20;

        return {
            recommendedModel: bestModel.id,
            aiCostPerTask: lowestCost,
            humanCostPerTask: humanCostPerTask,
            crossoverVolume: crossoverVolume,
            marginAlert: marginAlert,
            grossMargin: grossMargin
        };
    }
}
