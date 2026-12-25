"use client";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { analyticsService } from "@/lib/services/analyticsService";
import { importExportService } from "@/lib/services/importExportService";
import { Button } from "@/components/ui/Button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Download } from "lucide-react";
import { toast } from "@/store/toastStore";
import type { Task } from "@/types";

const EMPTY_TASKS: Task[] = [];

export default function ReportsPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const tasks = useLiveQuery(() => wsId ? db.tasks.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? EMPTY_TASKS;
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof analyticsService.compute>> | null>(null);

  useEffect(() => { if (wsId) analyticsService.compute(wsId).then(setAnalytics); }, [wsId, tasks]);

  function exportCSV() {
    const csv = importExportService.exportTasksCSV(tasks);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "flowdesk-tasks.csv"; a.click();
    URL.revokeObjectURL(url);
    toast("CSV yuklab olindi");
  }

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;
  if (!analytics) return <div className="text-white/60">Yuklanmoqda...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Hisobotlar</h1>
        <Button onClick={exportCSV}><Download size={14} className="mr-1" /> CSV eksport</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-graphite border border-white/10 rounded-2xl p-4"><div className="text-xs text-white/50">Jami</div><div className="text-2xl font-bold">{analytics.total}</div></div>
        <div className="bg-graphite border border-white/10 rounded-2xl p-4"><div className="text-xs text-white/50">Bajarilgan</div><div className="text-2xl font-bold text-mint">{analytics.done}</div></div>
        <div className="bg-graphite border border-white/10 rounded-2xl p-4"><div className="text-xs text-white/50">Kechikkan</div><div className="text-2xl font-bold text-signal">{analytics.overdue}</div></div>
        <div className="bg-graphite border border-white/10 rounded-2xl p-4"><div className="text-xs text-white/50">Tugatish %</div><div className="text-2xl font-bold text-violet">{analytics.completionRate}%</div></div>
      </div>

      <div className="bg-graphite border border-white/10 rounded-2xl p-5">
        <h2 className="font-semibold mb-4">Ustuvorlik taqsimoti</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={analytics.byPriority}>
            <XAxis dataKey="priority" stroke="#F5F3EE66" />
            <YAxis stroke="#F5F3EE66" />
            <Tooltip contentStyle={{ background: "#1A1D24", border: "1px solid #ffffff22", borderRadius: 8 }} />
            <Bar dataKey="count" fill="#FF7A45" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-white/40">
        Barcha ko&apos;rsatkichlar lokal IndexedDB&apos;dagi vazifalar asosida hisoblanadi. Completion rate = done / total. Overdue = muddati o&apos;tgan va Done bo&apos;lmagan vazifalar.
      </p>
    </div>
  );
}
