export type Priority = "low" | "normal" | "high" | "urgent";
export type ProjectStatus = "planning" | "active" | "on_hold" | "completed" | "archived";
export type MemberRole = "owner" | "admin" | "manager" | "member" | "viewer";

export interface Workspace {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  ownerLabel: string;
  createdAt: string;
  archived: boolean;
}

export interface Stage {
  id: string;
  name: string;
  color: string;
  order: number;
  archived: boolean;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  cover: string;
  color: string;
  startDate: string;
  dueDate: string;
  priority: Priority;
  ownerId: string;
  memberIds: string[];
  workflowId: string;
  stages: Stage[];
  status: ProjectStatus;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  workspaceId: string;
  projectId: string;
  title: string;
  description: string;
  stageId: string;
  assigneeId: string | null;
  creatorLabel: string;
  priority: Priority;
  startDate: string;
  dueDate: string;
  tags: string[];
  checklist: ChecklistItem[];
  attachments: { name: string; size: number }[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export type WorkflowNodeType =
  | "start" | "task" | "approval" | "condition" | "delay" | "notification" | "end";

export interface WorkflowNodeData {
  label: string;
  config: Record<string, string | number | boolean>;
}

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface WorkflowConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
}

export interface Workflow {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: string;
  updatedAt: string;
}

export interface AutomationRule {
  id: string;
  workspaceId: string;
  name: string;
  enabled: boolean;
  trigger: string;
  conditionField?: string;
  conditionOperator?: string;
  conditionValue?: string;
  actionType: string;
  actionValue: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  workspaceId: string;
  name: string;
  role: MemberRole;
  avatar: string;
  email: string;
  department: string;
  skills: string[];
  active: boolean;
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  message: string;
  createdAt: string;
}

export interface WorkflowExecutionStep {
  nodeId: string;
  nodeType: WorkflowNodeType;
  label: string;
  status: "executed" | "skipped" | "failed";
  detail: string;
  timestamp: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  workspaceId: string;
  input: Record<string, string>;
  steps: WorkflowExecutionStep[];
  result: string;
  createdAt: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
}
