import { db } from "@/lib/db/schema";

export const importExportService = {
  exportTasksCSV(tasks: { title: string; priority: string; stageId: string; dueDate: string }[]) {
    const headers = ["title", "priority", "stageId", "dueDate"];
    const rows = tasks.map(t => headers.map(h => `"${String((t as unknown as Record<string, string>)[h]).replace(/"/g, '""')}"`).join(","));
    return [headers.join(","), ...rows].join("\n");
  },
  async exportWorkspaceJSON(workspaceId: string) {
    return {
      workspace: await db.workspaces.get(workspaceId),
      projects: await db.projects.where("workspaceId").equals(workspaceId).toArray(),
      tasks: await db.tasks.where("workspaceId").equals(workspaceId).toArray(),
      workflows: await db.workflows.where("workspaceId").equals(workspaceId).toArray(),
      members: await db.teamMembers.where("workspaceId").equals(workspaceId).toArray(),
      rules: await db.automationRules.where("workspaceId").equals(workspaceId).toArray(),
    };
  },
};
