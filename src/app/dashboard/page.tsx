"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { analyticsService } from "@/lib/services/analyticsService";
import { workloadService } from "@/lib/services/workloadService";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function DashboardPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof analyticsService.compute>> | null>(null);
  const [workload, setWorkload] = useState<Awaited<ReturnType<typeof workloadService.compute>>>([]);
  const activity = useLiveQuery(() => wsId ? db.activityLogs.where("workspaceId").equals(wsId).reverse().sortBy("createdAt") : [], [wsId]) ?? [];

  useEffect(() => {
    if (!wsId) return;
    analyticsService.compute(wsId).then(setAnalytics);
    workloadService.compute(wsId).then(setWorkload);
  }, [wsId]);

  if (!wsId) return <div className="text-white/60">Avval ish maydoni tanlang.</div>;
  if (!analytics) return <div className="text-white/60">Yuklanmoqda...</div>;

  const stats = [
    { label: "Jami vazifalar", value: analytics.total, color: "text-violet" },
    { label: "Bajarilgan", value: analytics.done, color: "text-mint" },
    { label: "Kechikkan", value: analytics.overdue, color: "text-signal" },
    { label: "Tugatish %", value: analytics.completionRate + "%", color: "text-orange" },
  ];

  const pieColors = ["#7C5CFF", "#FF7A45", "#3DDC97", "#FF3D71", "#3B82F6", "#22C55E"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Boshqaruv markazi</h1>
        <span className="text-xs text-white/40">Barcha ko&apos;rsatkichlar lokal ma&apos;lumotlardan hisoblanadi</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-graphite border border-white/10 rounded-2xl p-5">
            <div className="text-white/50 text-xs uppercase tracking-wider">{s.label}</div>
            <div className={`text-3xl font-bold mt-2 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-graphite border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Loyihalar taraqqiyoti</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={analytics.projectProgress}>
              <XAxis dataKey="project" stroke="#F5F3EE66" fontSize={11} />
              <YAxis stroke="#F5F3EE66" fontSize={11} />
              <Tooltip contentStyle={{ background: "#1A1D24", border: "1px solid #ffffff22", borderRadius: 8 }} />
              <Bar dataKey="progress" fill="#7C5CFF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-graphite border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Ustuvorlik bo&apos;yicha</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={analytics.byPriority} dataKey="count" nameKey="priority" outerRadius={90}>
                {analytics.byPriority.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1A1D24", border: "1px solid #ffffff22", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-graphite border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Jamoa yuklamasi</h2>
          <div className="space-y-3">
            {workload.map(w => (
              <div key={w.member.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-violet/30 flex items-center justify-center text-sm">{w.member.name[0]}</div>
                <div className="flex-1">
                  <div className="text-sm text-warmwhite">{w.member.name}</div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-1">
                    <div className="h-full bg-gradient-to-r from-violet to-orange" style={{ width: `${Math.min(w.points * 10, 100)}%` }} />
                  </div>
                </div>
                <div className="text-xs text-white/50">{w.points} pt</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-graphite border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Oxirgi faoliyat</h2>
          <ul className="space-y-2 text-sm">
            {activity.slice(0, 8).map(a => (
              <li key={a.id} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet mt-1.5" />
                <div className="text-white/70">{a.message}</div>
              </li>
            ))}
            {activity.length === 0 && <li className="text-white/40">Faoliyat yo&apos;q.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
