"use client";
import { useAppStore } from "@/store/appStore";
import { demoService } from "@/lib/services/demoService";
import { Button } from "@/components/ui/Button";
import { toast } from "@/store/toastStore";

export default function SettingsPage() {
  const { theme, toggleTheme, locale, setLocale } = useAppStore();

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold">Sozlamalar</h1>

      <div className="bg-graphite border border-white/10 rounded-2xl p-5 space-y-4">
        <div>
          <div className="font-semibold text-warmwhite">Mavzu</div>
          <div className="text-xs text-white/50 mb-2">Joriy: {theme}</div>
          <Button variant="outline" onClick={toggleTheme}>Mavzuni almashtirish</Button>
        </div>
        <div>
          <div className="font-semibold text-warmwhite">Til</div>
          <select value={locale} onChange={e => setLocale(e.target.value as "uz" | "ru" | "en")}
            className="mt-2 bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm">
            <option value="uz">O&apos;zbek</option><option value="ru">Русский</option><option value="en">English</option>
          </select>
        </div>
      </div>

      <div className="bg-graphite border border-white/10 rounded-2xl p-5 space-y-3">
        <div className="font-semibold text-warmwhite">Demo ma&apos;lumotlar</div>
        <p className="text-xs text-white/50">Demo ma&apos;lumotlar avtomatik ravishda &quot;Demo Workspace&quot; nomi bilan belgilanadi.</p>
        <div className="flex gap-2">
          <Button onClick={async () => { await demoService.generate(); toast("Yangi demo yaratildi"); }}>Demo yaratish</Button>
          <Button variant="danger" onClick={async () => { if (confirm("Barcha ma'lumotlar o'chiriladi. Davom etamizmi?")) { await demoService.reset(); location.reload(); } }}>Hammasini tozalash</Button>
        </div>
      </div>

      <p className="text-xs text-white/40">
        FlowDesk — frontend-only mahsulot. Ma&apos;lumotlar faqat sizning brauzeringizda IndexedDB orqali saqlanadi.
        Hech qanday tashqi API, bulutli sinxronizatsiya yoki autentifikatsiya ishlatilmaydi.
      </p>
    </div>
  );
}
