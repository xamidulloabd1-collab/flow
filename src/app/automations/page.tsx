"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { automationService } from "@/lib/services/automationService";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import { Zap } from "lucide-react";

export default function AutomationsPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const rules = useLiveQuery(() => wsId ? db.automationRules.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", trigger: "task_created", conditionField: "priority", conditionOperator: "equals", conditionValue: "urgent", actionType: "add_tag", actionValue: "hot" });

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;

  async function create() {
    if (!form.name.trim()) return;
    await automationService.create({ workspaceId: wsId!, ...form });
    setOpen(false); toast("Qoida yaratildi");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Avtomatizatsiyalar</h1>
        <Button onClick={() => setOpen(true)}><Zap size={14} className="mr-1" /> Yangi qoida</Button>
      </div>
      <p className="text-xs text-white/40">Qoidalar faqat ilova ochiq bo&apos;lganda ishlaydi. Simulyatsiya — lokal.</p>

      <div className="space-y-3">
        {rules.map(r => (
          <div key={r.id} className="bg-graphite border border-white/10 rounded-2xl p-4 flex items-center gap-4">
            <button onClick={() => automationService.update(r.id, { enabled: !r.enabled })}
              className={`w-10 h-6 rounded-full transition relative ${r.enabled ? "bg-mint" : "bg-white/20"}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${r.enabled ? "left-5" : "left-1"}`} />
            </button>
            <div className="flex-1">
              <div className="font-semibold text-warmwhite">{r.name}</div>
              <div className="text-xs text-white/60 mt-1">
                WHEN <span className="text-violet">{r.trigger}</span>
                {r.conditionField && <> IF <span className="text-orange">{r.conditionField} {r.conditionOperator} {r.conditionValue}</span></>}
                THEN <span className="text-mint">{r.actionType}({r.actionValue})</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => automationService.remove(r.id)}>O&apos;chirish</Button>
          </div>
        ))}
        {rules.length === 0 && <div className="text-white/40">Qoidalar yo&apos;q.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Yangi avtomatizatsiya">
        <div className="space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Qoida nomi"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <select value={form.trigger} onChange={e => setForm({ ...form, trigger: e.target.value })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="task_created">Task created</option><option value="task_completed">Task completed</option>
            <option value="task_moved">Task moved</option>
          </select>
          <select value={form.conditionField} onChange={e => setForm({ ...form, conditionField: e.target.value })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="priority">Priority</option><option value="stageId">Stage</option><option value="assigneeId">Assignee</option>
          </select>
          <input value={form.conditionValue} onChange={e => setForm({ ...form, conditionValue: e.target.value })} placeholder="Qiymat"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <select value={form.actionType} onChange={e => setForm({ ...form, actionType: e.target.value })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="add_tag">Add tag</option><option value="change_priority">Change priority</option><option value="move_stage">Move stage</option>
          </select>
          <input value={form.actionValue} onChange={e => setForm({ ...form, actionValue: e.target.value })} placeholder="Harakat qiymati"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
            <Button onClick={create}>Yaratish</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
