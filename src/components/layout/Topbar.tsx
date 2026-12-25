"use client";
import { useEffect, useState } from "react";
import { Search, Bell, Plus, Sun, Moon } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { Button } from "@/components/ui/Button";
import { CommandPalette } from "@/components/layout/CommandPalette";

export function Topbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { currentWorkspaceId, setWorkspace, theme, toggleTheme, locale, setLocale } = useAppStore();
  const workspaces = useLiveQuery(() => db.workspaces.toArray(), []) ?? [];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <header className="h-14 border-b border-white/10 bg-ink/80 backdrop-blur flex items-center gap-3 px-4">
      <select
        value={currentWorkspaceId ?? ""}
        onChange={(e) => setWorkspace(e.target.value || null)}
        className="bg-graphite border border-white/10 rounded-lg px-3 py-1.5 text-sm text-warmwhite"
        aria-label="Workspace">
        <option value="">— Ish maydoni tanlang —</option>
        {workspaces.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
      </select>

      <button onClick={() => setPaletteOpen(true)}
        className="flex-1 max-w-md flex items-center gap-2 bg-graphite border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white/50 hover:text-warmwhite">
        <Search size={14} />
        <span>Qidirish... (Ctrl+K)</span>
      </button>

      <select value={locale} onChange={(e) => setLocale(e.target.value as "uz" | "ru" | "en")}
        className="bg-graphite border border-white/10 rounded-lg px-2 py-1.5 text-xs" aria-label="Language">
        <option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option>
      </select>

      <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </Button>

      <Button variant="ghost" size="sm" aria-label="Notifications"><Bell size={16} /></Button>
      <Button variant="primary" size="sm"><Plus size={14} className="mr-1" /> Tezkor</Button>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  );
}
