export type Category = 'SaaS' | 'Corporate Finance' | 'Economics' | 'Capital Markets' | 'Working Capital';

export interface GraphNode {
    id: string;
    name: string;
    category: Category;
    inputs: string[];
    formula: (inputs: Record<string, number>) => number;
    dependencies: string[];
    description: string;
}

export class CalcGraph {
    private nodes: Map<string, GraphNode> = new Map();

    registerNode(node: GraphNode) {
        this.nodes.set(node.id, node);
    }

    evaluateGraph(inputs: Record<string, number>): Record<string, number> {
        const sortedNodeIds = this.topologicalSort();
        const results = { ...inputs };

        const start = performance.now();

        for (const nodeId of sortedNodeIds) {
            const node = this.nodes.get(nodeId);
            if (!node) continue;

            // Check if all dependencies and inputs are available
            let canCompute = true;
            for (const dep of node.dependencies) {
                if (results[dep] === undefined) {
                    canCompute = false;
                    break;
                }
            }

            if (canCompute) {
                try {
                    results[nodeId] = node.formula(results);
                } catch (e) {
                    console.error(`Error computing node ${nodeId}:`, e);
                }
            }
        }

        const end = performance.now();
        if (end - start > 5) {
            console.warn(`Graph evaluation took ${end - start}ms (Target: <5ms)`);
        }

        return results;
    }

    private topologicalSort(): string[] {
        const visited = new Set<string>();
        const stack: string[] = [];
        const temp = new Set<string>();

        const visit = (nodeId: string) => {
            if (temp.has(nodeId)) throw new Error("Circular dependency detected");
            if (!visited.has(nodeId)) {
                temp.add(nodeId);
                const node = this.nodes.get(nodeId);
                if (node) {
                    for (const dep of node.dependencies) {
                        visit(dep);
                    }
                }
                temp.delete(nodeId);
                visited.add(nodeId);
                stack.push(nodeId);
            }
        };

        for (const [nodeId] of this.nodes) {
            if (!visited.has(nodeId)) {
                visit(nodeId);
            }
        }

        return stack;
    }
}

// Instantiate registry
export const globalCalcGraph = new CalcGraph();

// Example Registrations (to reach 300+ in production, we map out formulas)
globalCalcGraph.registerNode({
    id: 'gross_margin',
    name: 'Gross Margin',
    category: 'Corporate Finance',
    inputs: ['revenue', 'cogs'],
    dependencies: [],
    description: 'Revenue minus COGS',
    formula: (i) => i['revenue'] - i['cogs']
});

globalCalcGraph.registerNode({
    id: 'gross_margin_pct',
    name: 'Gross Margin %',
    category: 'Corporate Finance',
    inputs: ['revenue'],
    dependencies: ['gross_margin'],
    description: 'Gross Margin / Revenue',
    formula: (i) => i['gross_margin'] / i['revenue']
});

// ... and so on for all calculators ...
