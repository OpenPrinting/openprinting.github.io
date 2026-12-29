import { expect, it, vi } from "vitest";
import { formatPostDate } from "@/lib/format-date";

it("shows the day written in the post to readers west of UTC", () => {
  vi.stubEnv("TZ", "America/New_York");
  expect(formatPostDate("2026-12-08")).toBe("December 8, 2026");
  expect(formatPostDate(new Date("2026-01-01"))).toBe("January 1, 2026");
  vi.unstubAllEnvs();
});
