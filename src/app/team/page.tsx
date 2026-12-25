"use client";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { teamService } from "@/lib/services/teamService";
import { workloadService } from "@/lib/services/workloadService";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import { useEffect } from "react";
import type { TeamMember } from "@/types";

const EMPTY_MEMBERS: TeamMember[] = [];

export default function TeamPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const members = useLiveQuery(() => wsId ? db.teamMembers.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? EMPTY_MEMBERS;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("member");
  const [workload, setWorkload] = useState<Awaited<ReturnType<typeof workloadService.compute>>>([]);

  useEffect(() => { if (wsId) workloadService.compute(wsId).then(setWorkload); }, [wsId, members]);

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;

  async function create() {
    if (!name.trim()) return;
    await teamService.create({ workspaceId: wsId!, name, role: role as "owner" | "admin" | "manager" | "member" | "viewer" });
    setName(""); setOpen(false); toast("A'zo qo'shildi");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Jamoa</h1>
        <Button onClick={() => setOpen(true)}>+ A&apos;zo</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map(m => {
          const w = workload.find(x => x.member.id === m.id);
          return (
            <div key={m.id} className="bg-graphite border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet/30 flex items-center justify-center text-lg">{m.avatar}</div>
                <div>
                  <div className="font-semibold text-warmwhite">{m.name}</div>
                  <div className="text-xs text-white/50">{m.role} · {m.department}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
                <div className="bg-white/5 rounded-lg p-2"><div className="text-warmwhite font-semibold">{w?.active ?? 0}</div><div className="text-white/40">Faol</div></div>
                <div className="bg-white/5 rounded-lg p-2"><div className="text-signal font-semibold">{w?.overdue ?? 0}</div><div className="text-white/40">Kechikkan</div></div>
                <div className="bg-white/5 rounded-lg p-2"><div className="text-mint font-semibold">{w?.completed ?? 0}</div><div className="text-white/40">Tugagan</div></div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Yangi a&apos;zo">
        <div className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Ism"
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm" />
          <select value={role} onChange={e => setRole(e.target.value)}
            className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="owner">Owner</option><option value="admin">Admin</option>
            <option value="manager">Manager</option><option value="member">Member</option><option value="viewer">Viewer</option>
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
            <Button onClick={create}>Qo&apos;shish</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
