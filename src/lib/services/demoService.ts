import { db } from "@/lib/db/schema";
import { workspaceService } from "./workspaceService";
import { projectService, DEFAULT_STAGES } from "./projectService";
import { taskService } from "./taskService";
import { teamService } from "./teamService";
import { workflowService } from "./workflowService";
import { automationService } from "./automationService";
import { templateService } from "./templateService";

export const demoService = {
  async generate() {
    const ws = await workspaceService.create({ name: "Demo Workspace", description: "Avtomatik demo ma'lumotlar", icon: "🚀" });

    const [alice, bob, carol] = await Promise.all([
      teamService.create({ workspaceId: ws.id, name: "Alice Karimova", role: "owner", email: "alice@demo.local", department: "Management", skills: ["strategy"] }),
      teamService.create({ workspaceId: ws.id, name: "Bob Toshpulatov", role: "member", email: "bob@demo.local", department: "Engineering", skills: ["react"] }),
      teamService.create({ workspaceId: ws.id, name: "Carol Yusupova", role: "member", email: "carol@demo.local", department: "Design", skills: ["figma"] }),
    ]);

    const proj1 = await projectService.create({ workspaceId: ws.id, name: "Marketing Launch", description: "Demo loyiha", priority: "high", status: "active", ownerId: alice.id, memberIds: [alice.id, bob.id], stages: DEFAULT_STAGES.map(s => ({ ...s })) });
    const proj2 = await projectService.create({ workspaceId: ws.id, name: "Website Redesign", description: "Demo loyiha 2", priority: "normal", status: "active", ownerId: bob.id, memberIds: [bob.id, carol.id], stages: DEFAULT_STAGES.map(s => ({ ...s })) });

    const now = new Date();
    await taskService.create({ workspaceId: ws.id, projectId: proj1.id, title: "Landing page copy", assigneeId: alice.id, priority: "high", stageId: "s_progress", dueDate: new Date(now.getTime() + 86400000).toISOString() });
    await taskService.create({ workspaceId: ws.id, projectId: proj1.id, title: "Social campaign", assigneeId: bob.id, priority: "normal", stageId: "s_ready", dueDate: new Date(now.getTime() - 86400000).toISOString() });
    await taskService.create({ workspaceId: ws.id, projectId: proj2.id, title: "Homepage mockup", assigneeId: carol.id, priority: "urgent", stageId: "s_progress", dueDate: new Date(now.getTime() + 2 * 86400000).toISOString() });
    await taskService.create({ workspaceId: ws.id, projectId: proj2.id, title: "Header component", assigneeId: bob.id, priority: "normal", stageId: "s_done", dueDate: now.toISOString() });

    const wf = await workflowService.create({
      workspaceId: ws.id, name: "Leave Approval Demo",
      nodes: [
        { id: "n_start", type: "start", position: { x: 60, y: 120 }, data: { label: "Start", config: { workflowName: "Leave Approval", trigger: "Form submitted" } } },
        { id: "n_task", type: "task", position: { x: 260, y: 120 }, data: { label: "Create HR task", config: { title: "Review leave request", assignee: alice.id, priority: "normal", dueOffset: 2 } } },
        { id: "n_cond", type: "condition", position: { x: 480, y: 120 }, data: { label: "Days > 5 ?", config: { field: "days", operator: "gt", value: "5" } } },
        { id: "n_appr", type: "approval", position: { x: 700, y: 40 }, data: { label: "Manager Approval", config: { title: "Approve long leave", reviewer: alice.name, conditions: "days > 5" } } },
        { id: "n_notif", type: "notification", position: { x: 700, y: 220 }, data: { label: "Notify HR", config: { message: "Short leave auto-approved", recipient: "hr@demo.local", type: "email" } } },
        { id: "n_end", type: "end", position: { x: 940, y: 130 }, data: { label: "End", config: { message: "Process complete" } } },
      ],
      connections: [
        { id: "c1", source: "n_start", target: "n_task" },
        { id: "c2", source: "n_task", target: "n_cond" },
        { id: "c3", source: "n_cond", target: "n_appr", sourceHandle: "true" },
        { id: "c4", source: "n_cond", target: "n_notif", sourceHandle: "false" },
        { id: "c5", source: "n_appr", target: "n_end" },
        { id: "c6", source: "n_notif", target: "n_end" },
      ],
    });

    await automationService.create({
      workspaceId: ws.id, name: "Urgent task gets tag", enabled: true,
      trigger: "task_created", conditionField: "priority", conditionOperator: "equals",
      conditionValue: "urgent", actionType: "add_tag", actionValue: "hot",
    });

    await templateService.create({
      name: "Marketing Campaign",
      description: "Kampaniya uchun tayyor workflow",
      category: "Marketing",
      nodes: wf.nodes, connections: wf.connections,
    });

    return ws.id;
  },
  async reset() {
    await db.delete();
    await db.open();
  },
};
