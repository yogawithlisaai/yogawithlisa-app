import type { ReactNode } from "react";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { TabBar } from "./tab-bar";

/**
 * Shell for the app's tab screens (home, classes, profile). On phones it reads as an app: no top
 * bar or footer, bottom tabs instead. From `sm` up it keeps the site nav and footer.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="hidden sm:block">
        <Nav />
      </div>
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-5 pb-10 pt-10 sm:px-6 sm:pb-20 sm:pt-32">
        {children}
      </main>
      <div className="hidden sm:block">
        <Footer />
      </div>
      <p className="flex justify-center gap-5 pb-28 text-xs sm:hidden" style={{ color: "var(--muted)" }}>
        <a href="https://yogawithlisarose.com" className="py-2">yoga with lisa rose</a>
        <Link href="/privacy" className="py-2">privacy</Link>
        <Link href="/terms" className="py-2">terms</Link>
      </p>
      <TabBar />
    </div>
  );
}
