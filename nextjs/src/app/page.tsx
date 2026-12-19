import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** classes.yogawithlisarose.com has no marketing homepage of its own anymore — that lives at
 * yogawithlisarose.com. Signed-in members land on their dashboard; everyone else lands on the
 * library, which is fully browsable (and free classes watchable) without an account. */
export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/dashboard" : "/library");
}
