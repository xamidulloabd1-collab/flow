import { db } from "@/lib/db/schema";

export const analyticsService = {
  async compute(workspaceId: string) {
    const tasks = await db.tasks.where("workspaceId").equals(workspaceId).toArray();
    const projects = await db.projects.where("workspaceId").equals(workspaceId).toArray();
    const now = new Date();
    const total = tasks.length;
    const done = tasks.filter(t => t.stageId === "s_done").length;
    const overdue = tasks.filter(t => new Date(t.dueDate) < now && t.stageId !== "s_done").length;
    const byPriority = ["low", "normal", "high", "urgent"].map(p => ({
      priority: p, count: tasks.filter(t => t.priority === p).length,
    }));
    const byStage: Record<string, number> = {};
    tasks.forEach(t => { byStage[t.stageId] = (byStage[t.stageId] ?? 0) + 1; });
    const projectProgress = projects.map(p => {
      const pt = tasks.filter(t => t.projectId === p.id);
      const pd = pt.filter(t => t.stageId === "s_done").length;
      return { project: p.name, progress: pt.length ? Math.round((pd / pt.length) * 100) : 0, total: pt.length };
    });
    return { total, done, overdue, completionRate: total ? Math.round((done / total) * 100) : 0, byPriority, byStage, projectProgress };
  },
};
