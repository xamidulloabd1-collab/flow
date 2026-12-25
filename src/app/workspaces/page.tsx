"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { workspaceService } from "@/lib/services/workspaceService";
import { useAppStore } from "@/store/appStore";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import { Trash2, Edit, Check } from "lucide-react";

export default function WorkspacesPage() {
  const ws = useLiveQuery(() => db.workspaces.toArray(), []) ?? [];
  const { currentWorkspaceId, setWorkspace } = useAppStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  async function handleCreate() {
    if (!name.trim()) return;
    if (editing) {
      await workspaceService.update(editing, { name });
      toast("Ish maydoni yangilandi");
    } else {
      const w = await workspaceService.create({ name });
      toast("Ish maydoni yaratildi");
      if (!currentWorkspaceId) setWorkspace(w.id);
    }
    setName(""); setEditing(null); setOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Barcha loyiha va vazifalar bilan o'chiriladi. Davom etamizmi?")) return;
    await workspaceService.remove(id);
    if (currentWorkspaceId === id) setWorkspace(null);
    toast("Ish maydoni o'chirildi");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Ish maydonlari</h1>
        <Button onClick={() => { setEditing(null); setName(""); setOpen(true); }}>+ Yangi maydon</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ws.map(w => (
          <div key={w.id} className={`bg-graphite border rounded-2xl p-5 transition ${currentWorkspaceId === w.id ? "border-violet" : "border-white/10"}`}>
            <div className="flex items-start justify-between">
              <div className="text-3xl">{w.icon}</div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => { setEditing(w.id); setName(w.name); setOpen(true); }}><Edit size={14} /></Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(w.id)}><Trash2 size={14} /></Button>
              </div>
            </div>
            <h3 className="font-semibold mt-3 text-warmwhite">{w.name}</h3>
            <p className="text-sm text-white/50 mt-1">{w.description || "Tavsif yo'q"}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-white/40">{new Date(w.createdAt).toLocaleDateString()}</span>
              {currentWorkspaceId === w.id ? (
                <span className="text-xs text-violet flex items-center gap-1"><Check size={12} /> Faol</span>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setWorkspace(w.id)}>Tanlash</Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Tahrirlash" : "Yangi ish maydoni"}>
        <div className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nomi"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
            <Button onClick={handleCreate}>Saqlash</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
