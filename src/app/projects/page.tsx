"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { projectService, DEFAULT_STAGES } from "@/lib/services/projectService";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import { uid } from "@/lib/utils/id";
import { Plus, Settings } from "lucide-react";

const statusLabels: Record<string, string> = {
  planning: "Rejalashtirish", active: "Faol", on_hold: "Kutishda", completed: "Tugallangan", archived: "Arxivlangan",
};

export default function ProjectsPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const projects = useLiveQuery(() => wsId ? db.projects.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const tasks = useLiveQuery(() => wsId ? db.tasks.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [stageEditId, setStageEditId] = useState<string | null>(null);
  const [newStageName, setNewStageName] = useState("");

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;

  async function create() {
    if (!name.trim()) return;
    await projectService.create({ workspaceId: wsId!, name, stages: DEFAULT_STAGES.map(s => ({ ...s })) });
    setName(""); setOpen(false); toast("Loyiha yaratildi");
  }

  function progress(p: typeof projects[number]) {
    const pt = tasks.filter(t => t.projectId === p.id);
    if (!pt.length) return 0;
    return Math.round((pt.filter(t => t.stageId === "s_done").length / pt.length) * 100);
  }

  async function addStage(projectId: string) {
    if (!newStageName.trim()) return;
    const p = await projectService.get(projectId);
    if (!p) return;
    await projectService.update(projectId, { stages: [...p.stages, { id: uid("s"), name: newStageName, color: "#7C5CFF", order: p.stages.length, archived: false }] });
    setNewStageName(""); toast("Bosqich qo'shildi");
  }

  async function archiveStage(projectId: string, stageId: string) {
    try {
      await projectService.archiveStage(projectId, stageId);
      toast("Bosqich arxivlandi");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Xatolik";
      toast(msg);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Loyihalar</h1>
        <Button onClick={() => setOpen(true)}><Plus size={14} className="mr-1" /> Yangi loyiha</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(p => (
          <div key={p.id} className="bg-graphite border border-white/10 rounded-2xl overflow-hidden">
            <div className="h-2" style={{ background: p.color }} />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-warmwhite">{p.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded bg-violet/20 text-violet">{statusLabels[p.status]}</span>
              </div>
              <p className="text-sm text-white/50 mt-1 line-clamp-2">{p.description || "Tavsif yo'q"}</p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>Taraqqiyot</span><span>{progress(p)}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-violet to-orange" style={{ width: `${progress(p)}%` }} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1">
                {p.stages.filter(s => !s.archived).map(s => (
                  <div key={s.id} className="text-[10px] px-2 py-0.5 rounded flex items-center gap-1"
                    style={{ background: s.color + "22", color: s.color }}>
                    {s.name}
                    <button onClick={() => archiveStage(p.id, s.id)} className="opacity-60 hover:opacity-100">×</button>
                  </div>
                ))}
              </div>
              <button onClick={() => setStageEditId(stageEditId === p.id ? null : p.id)}
                className="mt-3 text-xs text-white/50 hover:text-violet flex items-center gap-1">
                <Settings size={12} /> Bosqichlarni boshqarish
              </button>
              {stageEditId === p.id && (
                <div className="mt-2 flex gap-1">
                  <input value={newStageName} onChange={e => setNewStageName(e.target.value)} placeholder="Yangi bosqich"
                    className="flex-1 bg-ink border border-white/10 rounded px-2 py-1 text-xs" />
                  <Button size="sm" onClick={() => addStage(p.id)}>+</Button>
                </div>
              )}
            </div>
          </div>
        ))}
        {projects.length === 0 && <div className="text-white/40 col-span-full">Loyihalar yo&apos;q. Yangi loyiha yarating.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Yangi loyiha">
        <div className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Loyiha nomi"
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
