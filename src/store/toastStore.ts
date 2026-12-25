import { create } from "zustand";
import { uid } from "@/lib/utils/id";

interface Toast { id: string; message: string; }
interface State { toasts: Toast[]; push: (m: string) => void; remove: (id: string) => void; }

export const useToastStore = create<State>((set) => ({
  toasts: [],
  push: (message) => {
    const id = uid("t");
    set(s => ({ toasts: [...s.toasts, { id, message }] }));
    setTimeout(() => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })), 3000);
  },
  remove: (id) => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })),
}));
export const toast = (m: string) => useToastStore.getState().push(m);
