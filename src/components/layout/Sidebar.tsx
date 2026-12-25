"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderKanban, Network, CheckSquare, Users, Calendar, Zap, Library, BarChart3, Settings, Boxes } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/locales";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/dashboard", key: "nav.commandCenter", icon: LayoutDashboard },
  { href: "/workspaces", key: "nav.workspaces", icon: Boxes },
  { href: "/projects", key: "nav.projects", icon: FolderKanban },
  { href: "/workflow-studio", key: "nav.studio", icon: Network },
  { href: "/tasks", key: "nav.tasks", icon: CheckSquare },
  { href: "/team", key: "nav.team", icon: Users },
  { href: "/calendar", key: "nav.calendar", icon: Calendar },
  { href: "/automations", key: "nav.automations", icon: Zap },
  { href: "/templates", key: "nav.templates", icon: Library },
  { href: "/reports", key: "nav.reports", icon: BarChart3 },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const locale = useAppStore(s => s.locale);
  return (
    <aside className="w-60 bg-ink border-r border-white/10 flex flex-col">
      <div className="p-5 flex items-center gap-2 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet to-orange flex items-center justify-center font-bold">F</div>
        <div>
          <div className="text-warmwhite font-semibold leading-tight">FlowDesk</div>
          <div className="text-[10px] text-white/40">Turn work into flow</div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map(({ href, key, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href}
              className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition",
                active ? "bg-violet/20 text-violet" : "text-white/70 hover:text-warmwhite hover:bg-graphite/60")}>
              <Icon size={16} />
              <span>{t(locale, key)}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
