import type { ReactNode } from "react";
import { Nav } from "./nav";
import { Footer } from "./footer";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: "var(--paper)" }}>
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
