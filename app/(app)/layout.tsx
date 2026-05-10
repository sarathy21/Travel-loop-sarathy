import type { ReactNode } from "react";
import { TopNavbar } from "@/components/layout/TopNavbar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/40">
      <TopNavbar />
      {children}
    </div>
  );
}
