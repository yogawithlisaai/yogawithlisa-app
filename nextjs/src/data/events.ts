/**
 * Upcoming in-person events shown in the "Find an Event" box on /book.
 *
 * To add an event: copy a block below into EVENTS and fill it in.
 * To remove just one link's button, set its href to "" (empty string)
 * instead of deleting the whole event; a button only renders when its
 * href is non-empty. Events are sorted soonest-first automatically by
 * sortDateISO, and an event hides itself with no edit needed once
 * endDateISO has passed, so past events can be left in place or deleted.
 */

export type EventLink = {
  label: string;
  href: string;
};

export type Event = {
  id: string;
  title: string;
  location: string;
  /** Shown exactly as written, e.g. "Sunday, January 3, 2027, 4:00 to 4:30 PM". */
  dateLabel: string;
  /** Earliest date of the event, "YYYY-MM-DD". Used only to sort the list. */
  sortDateISO: string;
  /** Last day of the event, "YYYY-MM-DD". The event hides itself once this date has passed. */
  endDateISO: string;
  links: EventLink[];
};

export const EVENTS: Event[] = [
  {
    id: "eat-for-your-brain",
    title: "Eat for Your Brain, a fireside chat with Lisa",
    location: "Alchemy Springs, San Francisco",
    dateLabel: "Sunday, January 3, 2027, 4:00 to 4:30 PM",
    sortDateISO: "2027-01-03",
    endDateISO: "2027-01-03",
    links: [
      { label: "rsvp", href: "https://luma.com/alchemy-0mre" },
      { label: "alchemy springs", href: "https://www.instagram.com/alchemysprings/" },
    ],
  },
  {
    id: "rise-and-root",
    title: "Rise and Root, a vinyasa retreat",
    location: "Shasta Lake, CA",
    dateLabel: "Thursday, March 18 to Sunday, March 21, 2027",
    sortDateISO: "2027-03-18",
    endDateISO: "2027-03-21",
    links: [{ label: "reserve your spot", href: "https://shasta.yogawithlisarose.com" }],
  },
  {
    id: "grinnell-pop-up",
    title: "Grinnell pop-up",
    location: "Main Lounge, Grinnell College, Grinnell, Iowa",
    dateLabel: "Friday, April 9, 2027, 5:15 PM CT",
    sortDateISO: "2027-04-09",
    endDateISO: "2027-04-09",
    links: [
      { label: "join", href: "https://www.grinnell.edu/about/leadership/offices-services/student-health/programs" },
      { label: "grinnell shaw", href: "https://www.instagram.com/grinnellcollegeshaw/" },
    ],
  },
  {
    id: "bali-aethera",
    title: "Bali: Yoga with Lisa Rose × Aethera",
    location: "Canggu, Bali",
    dateLabel: "Creator Week April 17 to 23, Yoga Week April 24 to 30, 2027",
    sortDateISO: "2027-04-17",
    endDateISO: "2027-04-30",
    links: [{ label: "explore the retreat", href: "https://bali.yogawithlisarose.com" }],
  },
];
