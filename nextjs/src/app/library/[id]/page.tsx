import { notFound } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { ClassDetail } from "@/features/classes/class-detail";
import { findClassById } from "@/lib/classes";
import { createClient } from "@/lib/supabase/server";

export default async function ClassPage({ params }: { params: { id: string } }) {
  const found = await findClassById(createClient(), params.id);
  if (!found) notFound();
  // The video reference stays on the server; the player asks for access when it's pressed.
  const { videoSource: _videoSource, videoRef: _videoRef, ...v } = found;
  return (
    <AppShell>
      <ClassDetail v={v} />
    </AppShell>
  );
}
