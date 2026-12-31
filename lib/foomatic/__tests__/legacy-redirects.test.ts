import { describe, expect, it } from "vitest"
import { resolveLegacyCgi } from "@/lib/foomatic/legacy-cgi"
import { resolveLegacyPpdMatic } from "@/lib/foomatic/legacy-php"
import { isSafePathSegment, isValidPpdPath } from "@/lib/foomatic/path-safety"

describe("path-safety", () => {
  it("accepts normal printer, driver, and file segments", () => {
    expect(isSafePathSegment("HP-LaserJet_1020")).toBe(true)
    expect(isSafePathSegment("hplip")).toBe(true)
    expect(isSafePathSegment("foomatic-filters-4.0.tar.gz")).toBe(true)
  })

  it("rejects literal, encoded, and backslash traversal segments", () => {
    for (const bad of [
      "",
      ".",
      "..",
      "../etc/passwd",
      "..\\etc\\passwd",
      "%2e%2e",
      "%2E%2e",
      "%252e%252e",
      "%2525252e%2525252e",
      "..;/",
      "%c0%ae%c0%ae",
      "foo%2fbar",
      "foo%5cbar",
      "foo/bar",
      "foo\\bar",
      "foo?x=1",
      "foo#hash",
      "foo\u0000bar",
      "%ZZ",
    ]) {
      expect(isSafePathSegment(bad)).toBe(false)
    }
  })

  it("validates PPD paths strictly within /ppd/ or /ppds/", () => {
    expect(isValidPpdPath("/ppds/HP-LaserJet_1020-hplip.ppd")).toBe(true)
    expect(isValidPpdPath("/ppd/sample.ppd")).toBe(true)

    for (const bad of [
      null,
      "",
      "/other/foo.ppd",
      "/ppds/",
      "/ppds/../secret.ppd",
      "/ppds/%2e%2e/secret.ppd",
      "/ppds/%252e%252e/secret.ppd",
      "/ppds/%2525252e%2525252e/secret.ppd",
      "/ppds/..\\secret.ppd",
      "/ppds/%5csecret.ppd",
      "/ppds//secret.ppd",
      "/ppds/foo.ppd?x=1",
      "/ppds/foo.ppd#frag",
    ]) {
      expect(isValidPpdPath(bad)).toBe(false)
    }
  })
})

describe("resolveLegacyCgi", () => {
  it("resolves legitimate legacy CGI endpoints", () => {
    expect(resolveLegacyCgi("show_driver", new URLSearchParams({ driver: "hplip" }))).toEqual({
      href: "/foomatic/driver/hplip",
      external: false,
    })
    expect(
      resolveLegacyCgi("show_printer", new URLSearchParams({ recnum: "printer:HP-LaserJet_1020" }))
    ).toEqual({
      href: "/foomatic/printer/HP/HP-LaserJet_1020",
      external: false,
    })
    expect(
      resolveLegacyCgi("download", new URLSearchParams({ filename: "foomatic-db.tar.gz" }))
    ).toMatchObject({
      external: true,
      href: expect.stringMatching(/\/download\/files\/foomatic-db\.tar\.gz$/),
    })
  })

  it("rejects traversal and backslash payloads in download, driver, and printer params", () => {
    for (const payload of ["../../etc/passwd", "%2e%2e%2fsecret", "..\\..\\win.ini", "%252e%252e"]) {
      const dl = resolveLegacyCgi("download", new URLSearchParams({ filename: payload }))
      expect(dl.external).toBe(true)
      expect(dl.href).toMatch(/\/download\/$/)

      const drv = resolveLegacyCgi("show_driver", new URLSearchParams({ driver: payload }))
      expect(drv).toEqual({ href: "/foomatic/drivers", external: false })

      const prn = resolveLegacyCgi("show_printer", new URLSearchParams({ recnum: payload }))
      expect(prn).toEqual({ href: "/foomatic/printers", external: false })
    }
  })
})

describe("resolveLegacyPpdMatic", () => {
  it("resolves valid PPD preview and asset paths", () => {
    expect(
      resolveLegacyPpdMatic({ printer: "HP-LaserJet_1020", driver: "hplip", show: "1" })
    ).toEqual({
      internalHref: "/foomatic/ppd-o-matic?driver=hplip&printer=HP-LaserJet_1020&show=1",
      fallbackHref: "/foomatic/printers",
    })
    expect(resolveLegacyPpdMatic({ printer: "HP-LaserJet_1020", driver: "hplip" })).toEqual({
      assetPath: "/ppds/HP-LaserJet_1020-hplip.ppd",
      fallbackHref: "/foomatic/printers",
    })
  })

  it("falls back when printer or driver contains traversal sequences", () => {
    for (const bad of ["../etc/passwd", "%2e%2e", "..\\foo", "a/b", "%252e%252e"]) {
      expect(resolveLegacyPpdMatic({ printer: bad, driver: "hplip" })).toEqual({
        fallbackHref: "/foomatic/printers",
      })
      expect(resolveLegacyPpdMatic({ printer: "HP-LaserJet_1020", driver: bad, show: "1" })).toEqual({
        fallbackHref: "/foomatic/printers",
      })
    }
  })
})
