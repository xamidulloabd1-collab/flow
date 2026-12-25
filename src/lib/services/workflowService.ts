import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { Workflow } from "@/types";

export const workflowService = {
  listByWorkspace: (workspaceId: string) => db.workflows.where("workspaceId").equals(workspaceId).toArray(),
  get: (id: string) => db.workflows.get(id),
  async create(input: Partial<Workflow> & { workspaceId: string }): Promise<Workflow> {
    const now = new Date().toISOString();
    const wf: Workflow = {
      id: uid("wf"),
      workspaceId: input.workspaceId,
      name: input.name ?? "Yangi workflow",
      description: input.description ?? "",
      nodes: input.nodes ?? [],
      connections: input.connections ?? [],
      createdAt: now,
      updatedAt: now,
    };
    await db.workflows.add(wf);
    return wf;
  },
  async update(id: string, patch: Partial<Workflow>) {
    await db.workflows.update(id, { ...patch, updatedAt: new Date().toISOString() });
  },
  async remove(id: string) { await db.workflows.delete(id); },
};
