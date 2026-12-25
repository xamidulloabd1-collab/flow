import { db } from "@/lib/db/schema";

export const workloadService = {
  async compute(workspaceId: string) {
    const members = await db.teamMembers.where("workspaceId").equals(workspaceId).toArray();
    const tasks = await db.tasks.where("workspaceId").equals(workspaceId).toArray();
    const now = new Date();
    return members.map(m => {
      const mine = tasks.filter(t => t.assigneeId === m.id);
      const overdue = mine.filter(t => new Date(t.dueDate) < now && t.stageId !== "s_done");
      const active = mine.filter(t => t.stageId !== "s_done");
      const done = mine.filter(t => t.stageId === "s_done");
      const points = mine.reduce((acc, t) => acc + (t.priority === "urgent" ? 4 : t.priority === "high" ? 3 : t.priority === "normal" ? 2 : 1), 0);
      return { member: m, assigned: mine.length, active: active.length, overdue: overdue.length, completed: done.length, points };
    });
  },
};
