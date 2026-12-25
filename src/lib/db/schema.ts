import Dexie, { type Table } from "dexie";
import type {
  Workspace, Project, Task, Workflow, AutomationRule, TeamMember,
  TaskComment, ActivityLog, WorkflowExecution, WorkflowTemplate,
} from "@/types";

export class FlowDeskDB extends Dexie {
  workspaces!: Table<Workspace, string>;
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  workflows!: Table<Workflow, string>;
  automationRules!: Table<AutomationRule, string>;
  teamMembers!: Table<TeamMember, string>;
  taskComments!: Table<TaskComment, string>;
  activityLogs!: Table<ActivityLog, string>;
  workflowExecutions!: Table<WorkflowExecution, string>;
  workflowTemplates!: Table<WorkflowTemplate, string>;

  constructor() {
    super("flowdesk_db");
    this.version(1).stores({
      workspaces: "id, name, archived",
      projects: "id, workspaceId, status, priority",
      tasks: "id, workspaceId, projectId, stageId, assigneeId, priority",
      workflows: "id, workspaceId",
      automationRules: "id, workspaceId, enabled",
      teamMembers: "id, workspaceId, role",
      taskComments: "id, taskId",
      activityLogs: "id, workspaceId, createdAt",
      workflowExecutions: "id, workflowId, workspaceId",
      workflowTemplates: "id, category",
    });
  }
}

export const db = new FlowDeskDB();
