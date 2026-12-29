// Post dates have no time ("2026-12-08"), so they parse as midnight UTC.
// Without timeZone, readers west of UTC would see the day before.
export function formatPostDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
