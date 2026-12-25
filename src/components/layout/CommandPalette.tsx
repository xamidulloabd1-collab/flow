"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { Search } from "lucide-react";
import type { Project, Task, Workflow } from "@/types";

const EMPTY_TASKS: Task[] = [];
const EMPTY_PROJECTS: Project[] = [];
const EMPTY_WORKFLOWS: Workflow[] = [];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? EMPTY_TASKS;
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? EMPTY_PROJECTS;
  const workflows = useLiveQuery(() => db.workflows.toArray(), []) ?? EMPTY_WORKFLOWS;

  useEffect(() => { if (!open) setQ(""); }, [open]);

  const results = useMemo(() => {
    const s = q.toLowerCase();
    if (!s) return [];
    const r: { type: string; label: string; onClick: () => void }[] = [];
    tasks.filter(t => t.title.toLowerCase().includes(s)).slice(0, 5).forEach(t => r.push({
      type: "Vazifa", label: t.title, onClick: () => { router.push("/tasks"); onClose(); },
    }));
    projects.filter(p => p.name.toLowerCase().includes(s)).slice(0, 5).forEach(p => r.push({
      type: "Loyiha", label: p.name, onClick: () => { router.push("/projects"); onClose(); },
    }));
    workflows.filter(w => w.name.toLowerCase().includes(s)).slice(0, 5).forEach(w => r.push({
      type: "Workflow", label: w.name, onClick: () => { router.push("/workflow-studio"); onClose(); },
    }));
    return r;
  }, [q, tasks, projects, workflows, router, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl bg-graphite border border-white/10 rounded-2xl shadow-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 p-3 border-b border-white/10">
          <Search size={16} className="text-white/50" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Loyiha, vazifa, workflow qidirish..."
            className="flex-1 bg-transparent outline-none text-warmwhite text-sm" />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && q && <div className="text-white/50 text-sm p-3">Natija topilmadi.</div>}
          {results.map((r, i) => (
            <button key={i} onClick={r.onClick}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 flex items-center justify-between">
              <span className="text-warmwhite text-sm">{r.label}</span>
              <span className="text-xs text-violet">{r.type}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
