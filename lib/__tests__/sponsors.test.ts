import fs from "fs"
import path from "path"
import yaml from "js-yaml"
import { describe, expect, it } from "vitest"

import {
  SponsorDataError,
  isActive,
  parseSponsors,
  parseTiers,
  pickWeighted,
  rankSponsors,
  selectFrontPage,
  toPublicSponsors,
} from "@/lib/sponsors"

const tiers = parseTiers(
  yaml.load(`
- { key: diamond, name: Diamond, annual: 100000, monthly: 10000, weight: 16 }
- { key: gold, name: Gold, annual: 10000, monthly: 1000, weight: 4 }
- { key: supporter, name: Supporter, group: Personal, annual: 100, monthly: 10, weight: 1, front_page: false }
`),
)

function parse(src: string) {
  return parseSponsors(yaml.load(src), tiers)
}

describe("parseTiers", () => {
  it("applies defaults", () => {
    expect(tiers[0]).toMatchObject({ group: "Sponsors", logoHeight: 48, frontPage: true })
    expect(tiers[2].frontPage).toBe(false)
    expect(tiers[0].frontPageAlways).toBe(false)
    const t = parseTiers([{ key: "d", name: "D", annual: 1, monthly: 1, front_page: "always" }])
    expect(t[0]).toMatchObject({ frontPage: true, frontPageAlways: true })
    expect(() => parseTiers([{ key: "d", name: "D", annual: 1, monthly: 1, front_page: "yes" }])).toThrow(/front_page/)
  })

  it("rejects duplicate keys and missing prices", () => {
    expect(() => parseTiers([{ key: "a", name: "A", annual: 1, monthly: 1 }, { key: "a", name: "B", annual: 1, monthly: 1 }])).toThrow(/duplicate/)
    expect(() => parseTiers([{ key: "a", name: "A", monthly: 1 }])).toThrow(/annual/)
  })
})

describe("parseSponsors", () => {
  it("accepts an explicit tier and YAML dates", () => {
    const { sponsors, warnings } = parse(`
- name: Acme
  tier: gold
  expires: 2027-03-31
`)
    expect(warnings).toEqual([])
    expect(sponsors[0]).toMatchObject({ tier: "gold", tierName: "Gold", tierRank: 1, expires: "2027-03-31", currency: "EUR", period: "annual" })
  })

  it("derives the tier from the amount", () => {
    const { sponsors } = parse(`
- { name: A, amount: 12000 }
- { name: B, amount: 1500, period: monthly }
- { name: C, amount: 150000, currency: usd }
`)
    expect(sponsors.map((s) => s.tier)).toEqual(["gold", "gold", "diamond"])
    expect(sponsors[2].currency).toBe("USD")
  })

  it("shows one-time donations for a year", () => {
    const { sponsors } = parse(`- { name: A, amount: 200, period: one-time, since: 2026-03-01 }`)
    expect(sponsors[0]).toMatchObject({ tier: "supporter", expires: "2027-02-28" })
  })

  it("warns when the amount is below the explicit tier", () => {
    const { warnings } = parse(`- { name: A, tier: diamond, amount: 5000 }`)
    expect(warnings).toHaveLength(1)
  })

  it("rejects bad data", () => {
    expect(() => parse(`- { name: A, tier: bronze }`)).toThrow(/unknown tier "bronze"/)
    expect(() => parse(`- { name: A }`)).toThrow(/needs a "tier" or an "amount"/)
    expect(() => parse(`- { name: A, amount: 50 }`)).toThrow(/below the lowest tier/)
    expect(() => parse(`- { name: A, tier: gold, expires: "2026-02-30" }`)).toThrow(SponsorDataError)
    expect(() => parse(`- { name: A, tier: gold, expires: "next year" }`)).toThrow(/YYYY-MM-DD/)
    expect(() => parse(`- { name: A, amount: 200, period: one-time }`)).toThrow(/since/)
    expect(() => parse(`- { tier: gold }`)).toThrow(/"name" is required/)
  })

  it("reads the logo shape, square by default", () => {
    const { sponsors } = parse(`
- { name: A, tier: gold, logo: /a.png }
- { name: B, tier: gold, logo: /b.png, logo_shape: banner }
`)
    expect(sponsors.map((s) => s.logoShape)).toEqual(["square", "banner"])
    expect(() => parse(`- { name: C, tier: gold, logo_shape: round }`)).toThrow(SponsorDataError)
  })

  it("treats an empty file as no sponsors", () => {
    expect(parse("").sponsors).toEqual([])
  })
})

describe("isActive", () => {
  it("includes the expiry day itself", () => {
    expect(isActive({ expires: "2026-11-27" }, "2026-11-27")).toBe(true)
    expect(isActive({ expires: "2026-11-26" }, "2026-11-27")).toBe(false)
    expect(isActive({}, "2099-01-01")).toBe(true)
  })
})

describe("rankSponsors", () => {
  it("orders by tier, then annualized amount, then name", () => {
    const { sponsors } = parse(`
- { name: Zed, tier: gold }
- { name: Small, amount: 11000 }
- { name: Monthly, amount: 1200, period: monthly }
- { name: Alpha, tier: gold }
- { name: Big, tier: diamond }
`)
    expect(rankSponsors(sponsors).map((s) => s.name)).toEqual(["Big", "Monthly", "Small", "Alpha", "Zed"])
  })
})

describe("selectFrontPage", () => {
  it("shows every always-tier sponsor and fills the rest with lower tiers", () => {
    const many = parse(`
- { name: D1, tier: diamond }
- { name: D2, tier: diamond }
- { name: D3, tier: diamond }
- { name: D4, tier: diamond }
- { name: D5, tier: diamond }
- { name: G1, tier: gold }
`).sponsors
    expect(selectFrontPage(toPublicSponsors(many), ["diamond"], 4).map((s) => s.name)).toEqual(["D1", "D2", "D3", "D4", "D5"])
    const few = parse(`
- { name: G1, tier: gold }
- { name: G2, tier: gold }
- { name: G3, tier: gold }
- { name: G4, tier: gold }
- { name: D1, tier: diamond }
`).sponsors
    expect(selectFrontPage(toPublicSponsors(few), ["diamond"], 4).map((s) => s.name)).toEqual(["D1", "G1", "G2", "G3"])
  })
})

describe("toPublicSponsors", () => {
  it("keeps the ranking but drops amount, currency, period and since", () => {
    const { sponsors } = parse(`
- { name: Small, tier: gold, amount: 11000, currency: usd, since: 2026-01-01 }
- { name: Big, tier: gold, amount: 2000, period: monthly }
`)
    const shown = toPublicSponsors(sponsors)
    expect(shown.map((s) => [s.name, s.order])).toEqual([["Big", 0], ["Small", 1]])
    for (const s of shown) {
      for (const key of ["amount", "currency", "period", "since"]) expect(s).not.toHaveProperty(key)
    }
    expect(JSON.stringify(shown)).not.toMatch(/11000|2000|usd|monthly|2026-01-01/)
  })
})

describe("pickWeighted", () => {
  const { sponsors } = parse(`
- { name: D, tier: diamond }
- { name: G, tier: gold }
- { name: S, tier: supporter }
`)

  it("maps the random number onto the cumulative weights", () => {
    // weights 16, 4, 1 -> total 21
    expect(pickWeighted(sponsors, tiers, () => 0)?.name).toBe("D")
    expect(pickWeighted(sponsors, tiers, () => 15.9 / 21)?.name).toBe("D")
    expect(pickWeighted(sponsors, tiers, () => 16.1 / 21)?.name).toBe("G")
    expect(pickWeighted(sponsors, tiers, () => 0.9999)?.name).toBe("S")
  })

  it("skips zero-weight tiers and handles no candidates", () => {
    expect(pickWeighted(sponsors, [{ key: "gold", weight: 1 }], () => 0)?.name).toBe("G")
    expect(pickWeighted([], tiers)).toBeUndefined()
  })
})

describe("data/sponsors/*.yaml", () => {
  it("parses the checked-in files", () => {
    const dir = path.join(process.cwd(), "data", "sponsors")
    const realTiers = parseTiers(yaml.load(fs.readFileSync(path.join(dir, "tiers.yaml"), "utf8")))
    const { sponsors } = parseSponsors(yaml.load(fs.readFileSync(path.join(dir, "sponsors.yaml"), "utf8")), realTiers)
    for (const s of sponsors) {
      if (s.logo && !/^(https?:)?\/\//.test(s.logo)) {
        expect(fs.existsSync(path.join(process.cwd(), "public", s.logo)), s.logo).toBe(true)
      }
    }
  })
})
