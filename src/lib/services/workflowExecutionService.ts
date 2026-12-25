import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { Workflow, WorkflowExecutionStep, WorkflowExecution } from "@/types";

function evalCondition(field: string, operator: string, value: string, input: Record<string, string>): boolean {
  const actual = input[field] ?? "";
  switch (operator) {
    case "equals": return actual === value;
    case "not_equals": return actual !== value;
    case "contains": return actual.includes(value);
    case "gt": return Number(actual) > Number(value);
    case "lt": return Number(actual) < Number(value);
    default: return false;
  }
}

export const workflowExecutionService = {
  async simulate(workflow: Workflow, input: Record<string, string>): Promise<WorkflowExecution> {
    const steps: WorkflowExecutionStep[] = [];
    const start = workflow.nodes.find(n => n.type === "start");
    if (!start) throw new Error("Start tugun yo'q");

    const adj = new Map<string, { target: string; handle?: string }[]>();
    workflow.connections.forEach(c => {
      if (!adj.has(c.source)) adj.set(c.source, []);
      adj.get(c.source)!.push({ target: c.target, handle: c.sourceHandle });
    });

    let current: string | undefined = start.id;
    let safety = 0;
    while (current && safety++ < 100) {
      const node = workflow.nodes.find(n => n.id === current);
      if (!node) break;
      let detail = "";
      let nextHandle: string | undefined;
      if (node.type === "condition") {
        const f = String(node.data.config.field ?? "");
        const op = String(node.data.config.operator ?? "equals");
        const v = String(node.data.config.value ?? "");
        const pass = evalCondition(f, op, v, input);
        detail = `Shart "${f} ${op} ${v}" → ${pass ? "TRUE" : "FALSE"}`;
        nextHandle = pass ? "true" : "false";
      } else if (node.type === "task") {
        detail = `[Simulyatsiya] Vazifa yaratildi: ${node.data.config.title ?? node.data.label}`;
      } else if (node.type === "approval") {
        detail = `[Simulyatsiya] Tasdiq so'rovi yuborildi: ${node.data.config.reviewer ?? "reviewer"}`;
      } else if (node.type === "notification") {
        detail = `[Simulyatsiya] Xabar: ${node.data.config.message ?? ""}`;
      } else if (node.type === "delay") {
        detail = `[Simulyatsiya] Kutish: ${node.data.config.duration ?? 1} ${node.data.config.unit ?? "soat"}`;
      } else if (node.type === "end") {
        detail = node.data.label;
      }
      steps.push({ nodeId: node.id, nodeType: node.type, label: node.data.label, status: "executed", detail, timestamp: new Date().toISOString() });
      if (node.type === "end") break;

      const outgoing: { target: string; handle?: string }[] = adj.get(current) ?? [];
      if (node.type === "condition" && nextHandle) {
        current = outgoing.find(o => o.handle === nextHandle)?.target ?? outgoing[0]?.target;
      } else {
        current = outgoing[0]?.target;
      }
    }

    const exec: WorkflowExecution = {
      id: uid("exec"),
      workflowId: workflow.id,
      workspaceId: workflow.workspaceId,
      input,
      steps,
      result: "completed",
      createdAt: new Date().toISOString(),
    };
    await db.workflowExecutions.add(exec);
    return exec;
  },
  listByWorkflow: (workflowId: string) => db.workflowExecutions.where("workflowId").equals(workflowId).toArray(),
};
