/** "YYYY-MM-DD" in the visitor's own time zone. Use in the browser. */
export function localToday(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Today's date where Lisa teaches. Use on the server for schedules and events. */
export function pacificToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
}

/**
 * The visitor's local date as sent by their browser. The server runs on UTC, which is already
 * tomorrow in California by late afternoon. Falls back to UTC if the value isn't within a day.
 */
export function resolveToday(value: unknown): string {
  const utc = new Date().toISOString().slice(0, 10);
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return utc;
  const gap = Math.abs(Date.parse(`${value}T00:00:00Z`) - Date.parse(`${utc}T00:00:00Z`));
  return gap <= 86_400_000 ? value : utc;
}
