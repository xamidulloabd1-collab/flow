import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  currentWorkspaceId: string | null;
  theme: "dark" | "light";
  locale: "uz" | "ru" | "en";
  setWorkspace: (id: string | null) => void;
  toggleTheme: () => void;
  setLocale: (l: AppState["locale"]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentWorkspaceId: null,
      theme: "dark",
      locale: "uz",
      setWorkspace: (id) => set({ currentWorkspaceId: id }),
      toggleTheme: () => set({ theme: get().theme === "dark" ? "light" : "dark" }),
      setLocale: (locale) => set({ locale }),
    }),
    { name: "flowdesk_app" }
  )
);
