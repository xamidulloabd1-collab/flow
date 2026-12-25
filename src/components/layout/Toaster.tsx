"use client";
import { useToastStore } from "@/store/toastStore";
import { AnimatePresence, motion } from "framer-motion";

export function Toaster() {
  const { toasts } = useToastStore();
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-graphite border border-white/10 rounded-lg px-4 py-2 text-sm text-warmwhite shadow-panel">
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
