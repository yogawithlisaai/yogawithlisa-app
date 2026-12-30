import { EVENTS } from "@/data/events";
import { CLASS_SCHEDULE } from "@/data/schedule";

/** Events that live in the Retreats tab rather than the live schedule. */
export const RETREAT_IDS = ["rise-and-root", "bali-aethera"];

export type UpcomingSession = { id: string; title: string; when: string; location: string; dateISO: string; href?: string };

/** Everything Lisa is teaching in person, soonest first. Past dates drop off by themselves. */
export function upcomingSessions(todayISO: string): UpcomingSession[] {
  const classes = CLASS_SCHEDULE.filter((c) => c.dateISO >= todayISO).map((c) => ({
    id: c.id,
    title: c.className,
    when: `${c.date}, ${c.time}`,
    location: c.location,
    dateISO: c.dateISO,
    href: c.cta.type === "link" ? c.cta.href : undefined,
  }));
  const events = EVENTS.filter((e) => !RETREAT_IDS.includes(e.id) && e.endDateISO >= todayISO).map((e) => ({
    id: e.id,
    title: e.title,
    when: e.dateLabel,
    location: e.location,
    dateISO: e.sortDateISO,
    href: e.links.find((l) => l.href)?.href,
  }));
  return [...classes, ...events].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
}
