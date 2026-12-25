"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { templateService } from "@/lib/services/templateService";
import { workflowService } from "@/lib/services/workflowService";
import { useAppStore } from "@/store/appStore";
import { Button } from "@/components/ui/Button";
import { toast } from "@/store/toastStore";
import { uid } from "@/lib/utils/id";

export default function TemplatesPage() {
  const templates = useLiveQuery(() => db.workflowTemplates.toArray(), []) ?? [];
  const wsId = useAppStore(s => s.currentWorkspaceId);

  async function importToWorkspace(tplId: string) {
    if (!wsId) { toast("Avval ish maydoni tanlang"); return; }
    const tpl = await templateService.get(tplId);
    if (!tpl) return;
    await workflowService.create({
      workspaceId: wsId, name: tpl.name, description: tpl.description,
      nodes: tpl.nodes.map(n => ({ ...n, id: uid("n") })),
      connections: tpl.connections.map(c => ({ ...c, id: uid("c") })),
    });
    toast("Shablon workflow'ga import qilindi");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Shablonlar</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map(tpl => (
          <div key={tpl.id} className="bg-graphite border border-white/10 rounded-2xl p-5">
            <div className="text-xs text-violet uppercase tracking-wider">{tpl.category}</div>
            <h3 className="font-semibold text-warmwhite mt-1">{tpl.name}</h3>
            <p className="text-sm text-white/50 mt-1">{tpl.description}</p>
            <div className="text-xs text-white/40 mt-3">{tpl.nodes.length} tugun · {tpl.connections.length} ulanish</div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" onClick={() => importToWorkspace(tpl.id)}>Import qilish</Button>
              <Button size="sm" variant="ghost" onClick={() => templateService.remove(tpl.id)}>O&apos;chirish</Button>
            </div>
          </div>
        ))}
        {templates.length === 0 && <div className="text-white/40 col-span-full">Shablonlar yo&apos;q.</div>}
      </div>
    </div>
  );
}
