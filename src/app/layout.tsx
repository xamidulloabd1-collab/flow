import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { Toaster } from "@/components/layout/Toaster";
import { OnboardingGate } from "@/components/layout/OnboardingGate";

export const metadata: Metadata = { title: "FlowDesk — Turn complex work into clear workflows" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className="dark">
      <body className="bg-ink text-warmwhite antialiased">
        <OnboardingGate>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Topbar />
              <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>
          </div>
        </OnboardingGate>
        <Toaster />
      </body>
    </html>
  );
}
