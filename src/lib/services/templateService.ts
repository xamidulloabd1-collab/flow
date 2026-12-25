import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { WorkflowTemplate } from "@/types";

export const templateService = {
  list: () => db.workflowTemplates.toArray(),
  get: (id: string) => db.workflowTemplates.get(id),
  async create(input: Partial<WorkflowTemplate>): Promise<WorkflowTemplate> {
    const tpl: WorkflowTemplate = {
      id: uid("tpl"),
      name: input.name ?? "Yangi shablon",
      description: input.description ?? "",
      category: input.category ?? "General",
      nodes: input.nodes ?? [],
      connections: input.connections ?? [],
    };
    await db.workflowTemplates.add(tpl);
    return tpl;
  },
  async remove(id: string) { await db.workflowTemplates.delete(id); },
};
