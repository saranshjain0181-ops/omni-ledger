import { CALCULATOR_DEFINITIONS, GraphNode, Category } from './calcDefinitions';

export type { GraphNode, Category };
export { CALCULATOR_DEFINITIONS };

export class CalcGraph {
  private nodes: Map<string, GraphNode> = new Map();

  constructor() {
    for (const node of CALCULATOR_DEFINITIONS) {
      this.registerNode(node);
    }
  }

  registerNode(node: GraphNode) {
    this.nodes.set(node.id, node);
  }

  getNode(id: string): GraphNode | undefined {
    return this.nodes.get(id);
  }

  getAllNodes(): GraphNode[] {
    return Array.from(this.nodes.values());
  }

  evaluateGraph(inputs: Record<string, number>): { results: Record<string, number>; durationMs: number } {
    const sortedNodeIds = this.topologicalSort();
    const results = { ...inputs };

    const start = performance.now();

    for (const nodeId of sortedNodeIds) {
      const node = this.nodes.get(nodeId);
      if (!node) continue;

      let canCompute = true;
      for (const dep of node.dependencies) {
        if (results[dep] === undefined) {
          canCompute = false;
          break;
        }
      }

      if (canCompute) {
        try {
          const val = node.formula(results);
          if (val !== undefined && !isNaN(val)) {
            results[nodeId] = val;
          }
        } catch (e) {
          console.error(`Error computing node ${nodeId}:`, e);
        }
      }
    }

    const durationMs = performance.now() - start;
    return { results, durationMs };
  }

  evaluateSingleNode(id: string, inputs: Record<string, number>): number {
    const node = this.nodes.get(id);
    if (!node) return 0;
    try {
      const mergedInputs = { ...node.defaultInputs, ...inputs };
      return node.formula(mergedInputs);
    } catch {
      return 0;
    }
  }

  private topologicalSort(): string[] {
    const visited = new Set<string>();
    const stack: string[] = [];
    const temp = new Set<string>();

    const visit = (nodeId: string) => {
      if (temp.has(nodeId)) {
        // Break cycle safely rather than throwing in production
        return;
      }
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

// Global DAG Singleton with all 330 nodes registered
export const globalCalcGraph = new CalcGraph();
