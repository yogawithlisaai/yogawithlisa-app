import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { Community } from "@/features/community/community";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Community | Rise by Yoga with Lisa Rose" };

export default async function CommunityPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fcommunity");
  const firstName = ((user.user_metadata?.name as string | undefined) ?? "").trim().split(" ")[0];
  return (
    <AppShell>
      <Community userId={user.id} suggestedName={firstName} />
    </AppShell>
  );
}
