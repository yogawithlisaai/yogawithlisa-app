import { redirect } from "next/navigation";

/** MindShift now lives inside Rise: the chat on Home, and streaks and history on /practice. */
export default function MindShiftPage() {
  redirect("/practice");
}
