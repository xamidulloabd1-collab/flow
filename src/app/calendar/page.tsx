"use client";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { taskService } from "@/lib/services/taskService";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CalendarPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const tasks = useLiveQuery(() => wsId ? db.tasks.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const [month, setMonth] = useState(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month));
    const end = endOfWeek(endOfMonth(month));
    return eachDayOfInterval({ start, end });
  }, [month]);

  async function dragTask(e: React.DragEvent, date: Date) {
    const id = e.dataTransfer.getData("taskId");
    if (!id) return;
    await taskService.update(id, { dueDate: date.toISOString() });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Kalendar</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setMonth(subMonths(month, 1))} className="p-2 bg-graphite rounded-lg"><ChevronLeft size={16} /></button>
          <span className="text-warmwhite font-semibold min-w-[140px] text-center">{format(month, "MMMM yyyy")}</span>
          <button onClick={() => setMonth(addMonths(month, 1))} className="p-2 bg-graphite rounded-lg"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
          <div key={d} className="text-xs text-white/40 text-center py-2">{d}</div>
        ))}
        {days.map(day => {
          const dayTasks = tasks.filter(t => isSameDay(new Date(t.dueDate), day));
          const inMonth = isSameMonth(day, month);
          return (
            <div key={day.toISOString()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => dragTask(e, day)}
              className={`bg-graphite/40 border border-white/10 rounded-lg min-h-[90px] p-2 ${!inMonth ? "opacity-40" : ""}`}>
              <div className="text-xs text-white/60">{format(day, "d")}</div>
              <div className="space-y-1 mt-1">
                {dayTasks.slice(0, 3).map(t => (
                  <div key={t.id} draggable onDragStart={e => e.dataTransfer.setData("taskId", t.id)}
                    className="text-[10px] bg-violet/30 text-violet rounded px-1.5 py-0.5 truncate cursor-grab">
                    {t.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-white/40">Vazifalarni drag & drop qilib sanasini o&apos;zgartirishingiz mumkin.</p>
    </div>
  );
}
