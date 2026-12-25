"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { taskService } from "@/lib/services/taskService";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import { Plus } from "lucide-react";

const prioColor: Record<string, string> = {
  low: "bg-mint/20 text-mint", normal: "bg-blue-500/20 text-blue-400",
  high: "bg-orange/20 text-orange", urgent: "bg-signal/20 text-signal",
};

export default function TasksPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const projects = useLiveQuery(() => wsId ? db.projects.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const tasks = useLiveQuery(() => wsId ? db.tasks.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const members = useLiveQuery(() => wsId ? db.teamMembers.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [form, setForm] = useState({ title: "", projectId: "", priority: "normal" as "low" | "normal" | "high" | "urgent", assigneeId: "" });

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;

  const project = projects.find(p => p.id === form.projectId) ?? projects[0];

  async function create() {
    if (!form.title.trim() || !project) return;
    await taskService.create({
      workspaceId: wsId!, projectId: project.id, title: form.title,
      priority: form.priority, assigneeId: form.assigneeId || null,
      stageId: project.stages[0]?.id ?? "s_backlog",
    });
    toast("Vazifa yaratildi"); setForm({ ...form, title: "" }); setOpen(false);
  }

  async function move(taskId: string, stageId: string) {
    await taskService.moveStage(taskId, stageId);
  }

  const allStages = Array.from(new Set(tasks.map(t => t.stageId)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Vazifalar</h1>
        <div className="flex gap-2">
          <div className="flex bg-graphite rounded-lg p-1 border border-white/10">
            <button onClick={() => setView("kanban")} className={`px-3 py-1 text-xs rounded ${view === "kanban" ? "bg-violet text-white" : "text-white/60"}`}>Kanban</button>
            <button onClick={() => setView("list")} className={`px-3 py-1 text-xs rounded ${view === "list" ? "bg-violet text-white" : "text-white/60"}`}>List</button>
          </div>
          <Button onClick={() => setOpen(true)}><Plus size={14} className="mr-1" /> Vazifa</Button>
        </div>
      </div>

      {view === "kanban" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {allStages.map(sid => {
            const stage = projects.flatMap(p => p.stages).find(s => s.id === sid);
            const stageTasks = tasks.filter(t => t.stageId === sid);
            return (
              <div key={sid} className="bg-graphite/50 border border-white/10 rounded-2xl p-3 min-h-[120px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold" style={{ color: stage?.color ?? "#fff" }}>{stage?.name ?? sid}</span>
                  <span className="text-[10px] text-white/40">{stageTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {stageTasks.map(t => (
                    <div key={t.id} className="bg-graphite border border-white/10 rounded-lg p-2 text-xs">
                      <div className="font-medium text-warmwhite line-clamp-2">{t.title}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${prioColor[t.priority]}`}>{t.priority}</span>
                        <select onChange={e => move(t.id, e.target.value)} value={t.stageId}
                          className="bg-transparent text-[10px] text-white/50 outline-none">
                          {projects.flatMap(p => p.stages).filter(s => !s.archived).map(s => (
                            <option key={s.id} value={s.id} className="bg-ink">{s.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-graphite border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/60 text-xs uppercase">
              <tr><th className="text-left p-3">Vazifa</th><th className="text-left p-3">Loyiha</th><th className="text-left p-3">Bosqich</th><th className="text-left p-3">Ustuvorlik</th><th className="text-left p-3">Mas&apos;ul</th></tr>
            </thead>
            <tbody>
              {tasks.map(t => (
                <tr key={t.id} className="border-t border-white/5">
                  <td className="p-3 text-warmwhite">{t.title}</td>
                  <td className="p-3 text-white/60">{projects.find(p => p.id === t.projectId)?.name ?? "—"}</td>
                  <td className="p-3 text-white/60">{projects.flatMap(p => p.stages).find(s => s.id === t.stageId)?.name ?? t.stageId}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs ${prioColor[t.priority]}`}>{t.priority}</span></td>
                  <td className="p-3 text-white/60">{members.find(m => m.id === t.assigneeId)?.name ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Yangi vazifa">
        <div className="space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Sarlavha"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <select value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="">Loyiha tanlang</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as typeof form.priority })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option>
          </select>
          <select value={form.assigneeId} onChange={e => setForm({ ...form, assigneeId: e.target.value })}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="">Mas&apos;ul tanlanmagan</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
            <Button onClick={create}>Yaratish</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
