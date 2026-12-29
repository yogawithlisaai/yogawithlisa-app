import { redirect } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { Practice } from "@/features/mindshift/practice";
import { isActiveMember } from "@/lib/membership";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My practice | Rise" };

export default async function PracticePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fpractice");
  return (
    <AppShell>
      <Practice isMember={await isActiveMember(supabase, user.id)} />
    </AppShell>
  );
}
