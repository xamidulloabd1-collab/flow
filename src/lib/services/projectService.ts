import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { Project, Stage } from "@/types";

export const DEFAULT_STAGES: Stage[] = [
  { id: "s_backlog", name: "Backlog", color: "#6B7280", order: 0, archived: false },
  { id: "s_ready", name: "Ready", color: "#3B82F6", order: 1, archived: false },
  { id: "s_progress", name: "In progress", color: "#7C5CFF", order: 2, archived: false },
  { id: "s_review", name: "Review", color: "#FF7A45", order: 3, archived: false },
  { id: "s_approved", name: "Approved", color: "#3DDC97", order: 4, archived: false },
  { id: "s_done", name: "Done", color: "#22C55E", order: 5, archived: false },
];

export const projectService = {
  listByWorkspace: (workspaceId: string) => db.projects.where("workspaceId").equals(workspaceId).toArray(),
  get: (id: string) => db.projects.get(id),
  async create(input: Partial<Project> & { workspaceId: string }): Promise<Project> {
    const now = new Date().toISOString();
    const p: Project = {
      id: uid("prj"),
      workspaceId: input.workspaceId,
      name: input.name ?? "Yangi loyiha",
      description: input.description ?? "",
      cover: input.cover ?? "#1A1D24",
      color: input.color ?? "#7C5CFF",
      startDate: input.startDate ?? now,
      dueDate: input.dueDate ?? now,
      priority: input.priority ?? "normal",
      ownerId: input.ownerId ?? "",
      memberIds: input.memberIds ?? [],
      workflowId: input.workflowId ?? "",
      stages: input.stages ?? DEFAULT_STAGES.map(s => ({ ...s })),
      status: input.status ?? "planning",
      createdAt: now,
    };
    await db.projects.add(p);
    return p;
  },
  async update(id: string, patch: Partial<Project>) {
    await db.projects.update(id, patch);
  },
  async remove(id: string) {
    await db.transaction("rw", [db.projects, db.tasks], async () => {
      await db.tasks.where("projectId").equals(id).delete();
      await db.projects.delete(id);
    });
  },
  async addStage(projectId: string, stage: Stage) {
    const p = await db.projects.get(projectId);
    if (!p) return;
    await db.projects.update(projectId, { stages: [...p.stages, stage] });
  },
  async archiveStage(projectId: string, stageId: string, moveToStageId?: string) {
    const p = await db.projects.get(projectId);
    if (!p) return;
    const tasks = await db.tasks.where("projectId").equals(projectId).toArray();
    const inStage = tasks.filter(t => t.stageId === stageId);
    if (inStage.length > 0 && !moveToStageId) {
      throw new Error("Bu bosqichda vazifalar bor. Avval ularni ko'chiring yoki arxivlang.");
    }
    if (moveToStageId) {
      await db.tasks.bulkPut(inStage.map(t => ({ ...t, stageId: moveToStageId, updatedAt: new Date().toISOString() })));
    }
    const stages = p.stages.map(s => s.id === stageId ? { ...s, archived: true } : s);
    await db.projects.update(projectId, { stages });
  },
};
