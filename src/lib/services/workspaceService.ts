import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { Workspace } from "@/types";

export const workspaceService = {
  list: () => db.workspaces.toArray(),
  get: (id: string) => db.workspaces.get(id),
  async create(input: Partial<Workspace>): Promise<Workspace> {
    const ws: Workspace = {
      id: uid("ws"),
      name: input.name ?? "Yangi ish maydoni",
      description: input.description ?? "",
      icon: input.icon ?? "📁",
      color: input.color ?? "#7C5CFF",
      ownerLabel: input.ownerLabel ?? "Owner",
      createdAt: new Date().toISOString(),
      archived: false,
    };
    await db.workspaces.add(ws);
    return ws;
  },
  async update(id: string, patch: Partial<Workspace>) {
    await db.workspaces.update(id, patch);
  },
  async archive(id: string) { await db.workspaces.update(id, { archived: true }); },
  async remove(id: string) {
    await db.transaction("rw", [db.workspaces, db.projects, db.tasks, db.workflows, db.teamMembers, db.automationRules], async () => {
      await db.projects.where("workspaceId").equals(id).delete();
      await db.tasks.where("workspaceId").equals(id).delete();
      await db.workflows.where("workspaceId").equals(id).delete();
      await db.teamMembers.where("workspaceId").equals(id).delete();
      await db.automationRules.where("workspaceId").equals(id).delete();
      await db.workspaces.delete(id);
    });
  },
};
