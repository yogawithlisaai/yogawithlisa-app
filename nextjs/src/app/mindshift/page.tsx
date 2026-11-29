"use client";

import { PageShell } from "@/components/page-shell";
import { MembershipSection } from "@/components/membership-section";
import { MindShiftDashboard } from "@/features/mindshift/mindshift-dashboard";
import { MindShiftPlaceholder } from "@/features/mindshift/mindshift-placeholder";
import { useMembership } from "@/lib/use-membership";
import { cormorant } from "@/features/mindshift/fonts";
import styles from "@/features/mindshift/mindshift-brand.module.css";

export default function MindShiftPage() {
  const { isMember, isPending } = useMembership();

  return (
    <PageShell>
      <section className={`${styles.scope} ${cormorant.variable} px-5 pb-16 pt-32 sm:px-6 sm:pt-36`}>
        <div className="mx-auto max-w-[1120px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--clay-ink)" }}>
            A little space in a loud world
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl">MindShift AI</h1>
          <p className="mt-4 max-w-xl" style={{ color: "var(--muted)" }}>
            Explore a gentle rhythm of practice. Keep what feels useful, leave the rest.
          </p>

          <div className="mt-12">
            {isPending ? null : isMember ? <MindShiftDashboard /> : <MindShiftPlaceholder />}
          </div>
        </div>
      </section>
      {!isPending && !isMember && <MembershipSection />}
    </PageShell>
  );
}
