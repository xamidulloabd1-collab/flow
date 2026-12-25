"use client";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { demoService } from "@/lib/services/demoService";
import { Button } from "@/components/ui/Button";

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const workspaces = useLiveQuery(() => db.workspaces.toArray(), []);
  const setWorkspace = useAppStore(s => s.setWorkspace);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => { if (workspaces !== undefined) setChecked(true); }, [workspaces]);

  if (!checked) return null;

  if ((workspaces ?? []).length === 0) {
    return (
      <div className="fixed inset-0 z-40 bg-ink flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-graphite border border-white/10 rounded-2xl p-8 text-center shadow-panel">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-violet to-orange flex items-center justify-center text-2xl font-bold mb-4">F</div>
          <h1 className="text-2xl font-bold text-warmwhite mb-2">FlowDesk&apos;ga xush kelibsiz</h1>
          <p className="text-white/60 text-sm mb-6">Boshlash uchun demo ma&apos;lumotlarni yuklang yoki bo&apos;sh ish maydoni yarating.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" disabled={busy}
              onClick={async () => { setBusy(true); const id = await demoService.generate(); setWorkspace(id); setBusy(false); }}>
              {busy ? "Yuklanmoqda..." : "Demo ma'lumot yuklash"}
            </Button>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
