import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { Task, TaskComment } from "@/types";

export const taskService = {
  listByWorkspace: (workspaceId: string) => db.tasks.where("workspaceId").equals(workspaceId).toArray(),
  listByProject: (projectId: string) => db.tasks.where("projectId").equals(projectId).toArray(),
  get: (id: string) => db.tasks.get(id),
  async create(input: Partial<Task> & { workspaceId: string; projectId: string }): Promise<Task> {
    const now = new Date().toISOString();
    const t: Task = {
      id: uid("tsk"),
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      title: input.title ?? "Yangi vazifa",
      description: input.description ?? "",
      stageId: input.stageId ?? "s_backlog",
      assigneeId: input.assigneeId ?? null,
      creatorLabel: input.creatorLabel ?? "Demo",
      priority: input.priority ?? "normal",
      startDate: input.startDate ?? now,
      dueDate: input.dueDate ?? now,
      tags: input.tags ?? [],
      checklist: input.checklist ?? [],
      attachments: input.attachments ?? [],
      createdAt: now,
      updatedAt: now,
    };
    await db.tasks.add(t);
    await db.activityLogs.add({
      id: uid("act"), workspaceId: t.workspaceId, entityType: "task", entityId: t.id,
      message: `Vazifa yaratildi: ${t.title}`, createdAt: now,
    });
    return t;
  },
  async update(id: string, patch: Partial<Task>) {
    await db.tasks.update(id, { ...patch, updatedAt: new Date().toISOString() });
  },
  async moveStage(id: string, stageId: string) {
    await taskService.update(id, { stageId });
  },
  async remove(id: string) { await db.tasks.delete(id); },
  async duplicate(id: string) {
    const t = await db.tasks.get(id);
    if (!t) return;
    const now = new Date().toISOString();
    await db.tasks.add({ ...t, id: uid("tsk"), title: `${t.title} (copy)`, createdAt: now, updatedAt: now });
  },
  async addComment(taskId: string, authorId: string, text: string): Promise<TaskComment> {
    const c: TaskComment = { id: uid("cmt"), taskId, authorId, text, createdAt: new Date().toISOString() };
    await db.taskComments.add(c);
    return c;
  },
  listComments: (taskId: string) => db.taskComments.where("taskId").equals(taskId).toArray(),
};
