/** Lisa's in-person class schedule. Shown on /book, on Home ("up next") and in Classes under Live. */

export type ScheduledClass = {
  id: string;
  date: string;
  dateISO: string;
  time: string;
  className: string;
  location: string;
  cta: { type: "modal" } | { type: "link"; href: string } | { type: "text"; label: string };
};

const SPORTS_BASEMENT_URL =
  "https://shop.sportsbasement.com/blogs/community-spaces/community-room-1?srsltid=AfmBOop6RwgBJOVRhL-YJSWCV4j3HMgC6K4FyqqtrUtuEIL3VxScBP44";

// Updated 2026-11-23. Sports Basement dates skip Nov 5 (traveling), Nov 26
// (Thanksgiving), Dec 24 and Dec 31 (holidays).
export const CLASS_SCHEDULE: ScheduledClass[] = [
  { id: "sb-dec3", date: "Thursday, December 3rd", dateISO: "2026-12-03", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },
  { id: "sb-dec10", date: "Thursday, December 10th", dateISO: "2026-12-10", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },
  { id: "sb-dec17", date: "Thursday, December 17th", dateISO: "2026-12-17", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },

  { id: "sb-jan7", date: "Thursday, January 7th", dateISO: "2027-01-07", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },
  { id: "sb-jan14", date: "Thursday, January 14th", dateISO: "2027-01-14", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },
  { id: "sb-jan21", date: "Thursday, January 21st", dateISO: "2027-01-21", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },
  { id: "sb-jan28", date: "Thursday, January 28th", dateISO: "2027-01-28", time: "5:00 PM PT", className: "Vinyasa Flow", location: "Sports Basement Berkeley", cta: { type: "link", href: SPORTS_BASEMENT_URL } },

  // Wellness talk, not a yoga class — no liability-waiver signup modal applies.
  { id: "alchemy-dec6", date: "Sunday, December 6th", dateISO: "2026-12-06", time: "4:00 PM PT", className: "Gut-Brain Axis Wellness Talk", location: "Alchemy Springs, 939 Post St, San Francisco, CA 94109", cta: { type: "link", href: "https://luma.com/alchemy-x8ex" } },
];
