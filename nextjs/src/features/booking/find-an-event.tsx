import { EVENTS } from "@/data/events";

/**
 * The "Find an Event" panel on /book, directly under "Find a Class". Mirrors
 * that panel's box styling exactly so the two always match. Event data lives
 * in src/data/events.ts; this component only sorts, filters and renders it.
 */

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function FindAnEvent() {
  const today = todayISO();
  const visibleEvents = EVENTS
    .filter((event) => event.endDateISO >= today)
    .sort((a, b) => a.sortDateISO.localeCompare(b.sortDateISO));

  return (
    <div className="mx-auto my-8 max-w-[1120px]">
      <h3 className="mb-1 text-xl text-[var(--color-ink)]">Next Up</h3>

      <div className="rounded-3xl bg-[#f5eee4] px-5 pb-7 pt-7 shadow-[0_20px_45px_rgba(0,0,0,0.05)] md:px-8 md:pb-8 md:pt-10">
        <header className="mb-7">
          <h2 className="mb-2 font-serif text-[2rem] text-[var(--color-ink)]">Find an Event</h2>
          <p className="mb-4 max-w-[640px] text-[0.95rem] leading-[1.5] text-[var(--color-ink-soft)]">
            Join us around the world to build resilience. Times are in Pacific Time unless noted.
          </p>
        </header>

        <div className="mb-3 text-[0.8rem] uppercase tracking-[0.12em] text-[#555]">Upcoming Events</div>

        {visibleEvents.length === 0 ? (
          <p className="text-[0.95rem] text-[var(--color-ink-soft)]">
            No events scheduled yet. Check back soon!
          </p>
        ) : (
          <ul>
            {visibleEvents.map((event) => {
              const links = event.links.filter((link) => link.href.trim() !== "");
              return (
                <li key={event.id} className="mb-5 border-b border-[#eee] pb-5 last:mb-0 last:border-0 last:pb-0">
                  <p className="text-[0.95rem] text-[var(--color-ink)]">{event.title}</p>
                  <p className="mt-1 text-[0.85rem] text-[var(--color-ink-soft)]">{event.location}</p>
                  <p className="mt-1 text-[0.85rem] text-[var(--color-ink-soft)]">{event.dateLabel}</p>
                  {links.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {links.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener"
                          className="inline-block whitespace-nowrap rounded-full bg-[var(--color-ink)] px-5 py-2 text-[0.8rem] lowercase text-white transition-opacity hover:opacity-90 md:px-[1.6rem] md:py-[0.6rem] md:text-[0.9rem]"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
