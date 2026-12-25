import { describe, it, expect } from "vitest";
import { workflowValidationService } from "@/lib/services/workflowValidationService";
import type { Workflow } from "@/types";

const baseWf: Workflow = {
  id: "wf1", workspaceId: "ws1", name: "Test", description: "",
  nodes: [
    { id: "s", type: "start", position: { x: 0, y: 0 }, data: { label: "Start", config: {} } },
    { id: "e", type: "end", position: { x: 0, y: 0 }, data: { label: "End", config: {} } },
  ],
  connections: [{ id: "c1", source: "s", target: "e" }],
  createdAt: "", updatedAt: "",
};

describe("workflowValidationService", () => {
  it("valid workflow passes", () => {
    expect(workflowValidationService.validate(baseWf)).toEqual([]);
  });
  it("detects missing start", () => {
    const wf = { ...baseWf, nodes: baseWf.nodes.filter(n => n.id !== "s") };
    expect(workflowValidationService.validate(wf).some(e => e.code === "NO_START")).toBe(true);
  });
  it("detects missing end", () => {
    const wf = { ...baseWf, nodes: baseWf.nodes.filter(n => n.id !== "e") };
    expect(workflowValidationService.validate(wf).some(e => e.code === "NO_END")).toBe(true);
  });
  it("detects unreachable node", () => {
    const wf = { ...baseWf, nodes: [...baseWf.nodes, { id: "u", type: "task" as const, position: { x: 0, y: 0 }, data: { label: "Unreach", config: {} } }] };
    expect(workflowValidationService.validate(wf).some(e => e.code === "UNREACHABLE")).toBe(true);
  });
});
