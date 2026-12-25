import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { AutomationRule, Task } from "@/types";

export const automationService = {
  listByWorkspace: (workspaceId: string) => db.automationRules.where("workspaceId").equals(workspaceId).toArray(),
  async create(input: Partial<AutomationRule> & { workspaceId: string }): Promise<AutomationRule> {
    const rule: AutomationRule = {
      id: uid("rule"),
      workspaceId: input.workspaceId,
      name: input.name ?? "Yangi qoida",
      enabled: input.enabled ?? true,
      trigger: input.trigger ?? "task_created",
      conditionField: input.conditionField,
      conditionOperator: input.conditionOperator,
      conditionValue: input.conditionValue,
      actionType: input.actionType ?? "add_tag",
      actionValue: input.actionValue ?? "",
      createdAt: new Date().toISOString(),
    };
    await db.automationRules.add(rule);
    return rule;
  },
  async update(id: string, patch: Partial<AutomationRule>) { await db.automationRules.update(id, patch); },
  async remove(id: string) { await db.automationRules.delete(id); },

  async evaluateTrigger(workspaceId: string, trigger: string, task: Task) {
    const rules = (await db.automationRules.where("workspaceId").equals(workspaceId).toArray())
      .filter(r => r.enabled && r.trigger === trigger);
    for (const r of rules) {
      let match = true;
      if (r.conditionField && r.conditionOperator && r.conditionValue !== undefined) {
        const actual = String((task as unknown as Record<string, unknown>)[r.conditionField] ?? "");
        if (r.conditionOperator === "equals") match = actual === r.conditionValue;
        else if (r.conditionOperator === "contains") match = actual.includes(r.conditionValue);
      }
      if (match) await automationService.applyAction(r, task);
    }
  },

  async applyAction(rule: AutomationRule, task: Task) {
    const v = rule.actionValue;
    if (rule.actionType === "change_priority") {
      await db.tasks.update(task.id, { priority: v as Task["priority"], updatedAt: new Date().toISOString() });
    } else if (rule.actionType === "move_stage") {
      await db.tasks.update(task.id, { stageId: v, updatedAt: new Date().toISOString() });
    } else if (rule.actionType === "add_tag") {
      const tags = Array.from(new Set([...task.tags, v]));
      await db.tasks.update(task.id, { tags, updatedAt: new Date().toISOString() });
    } else if (rule.actionType === "assign") {
      await db.tasks.update(task.id, { assigneeId: v, updatedAt: new Date().toISOString() });
    }
    await db.activityLogs.add({
      id: uid("act"), workspaceId: task.workspaceId, entityType: "task", entityId: task.id,
      message: `Avtomatizatsiya: ${rule.name}`, createdAt: new Date().toISOString(),
    });
  },
};
