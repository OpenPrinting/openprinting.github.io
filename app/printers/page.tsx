"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Printer,
} from "lucide-react"
import { siteConfig } from "@/config/site.config"

const basePath = siteConfig.urls.basePath

interface PrinterEntry {
  model: string
  airprt: string
  ippeve: string
}

function getMake(model: string) {
  return model.trim().split(/\s+/)[0] || ""
}

function getPurposeText(printer: PrinterEntry) {
  const hasAirPrint = printer.airprt === "1"
  const hasIppEve = printer.ippeve === "1"
  if (hasAirPrint && hasIppEve) {
    return "Supports both AirPrint™ and IPP Everywhere™, allowing driverless printing out of the box over your local network or USB via standard IPP and DNS-SD discovery—no vendor-specific PPD or driver package required."
  }
  if (hasIppEve) {
    return "Certified for IPP Everywhere™, enabling driverless printing on Linux (CUPS), macOS, and other platforms using standard Internet Printing Protocol capabilities without installing proprietary drivers."
  }
  return "Supports AirPrint™ driverless printing, allowing CUPS, macOS, iOS, and modern Linux distributions to discover and print to this device automatically without vendor-specific drivers."
}

const PAGE_SIZE = 25

export default function PrintersPage() {
  const [printers, setPrinters] = useState<PrinterEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [selectedMake, setSelectedMake] = useState("")
  const [page, setPage] = useState(1)
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterEntry | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch(`${basePath}/assets/json/driverless.json`)
      .then((r) => r.json())
      .then((data: PrinterEntry[]) => {
        setPrinters(data.filter((p) => p.model !== "_dummy_"))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedPrinter) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedPrinter(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedPrinter])

  const makes = useMemo(() => {
    const set = new Set(printers.map((p) => getMake(p.model)).filter(Boolean))
    return Array.from(set).sort()
  }, [printers])

  const filtered = useMemo(() => {
    return printers.filter((p) => {
      const matchesQuery = !query.trim() || p.model.toLowerCase().includes(query.toLowerCase())
      const matchesMake = !selectedMake || getMake(p.model) === selectedMake
      return matchesQuery && matchesMake
    })
  }, [printers, query, selectedMake])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value)
    setPage(1)
  }

  function handleMakeChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setSelectedMake(e.target.value)
    setPage(1)
  }

  function handleOpenDetails(printer: PrinterEntry) {
    setCopied(false)
    setSelectedPrinter(printer)
  }

  async function handleCopyModel(model: string) {
    try {
      await navigator.clipboard.writeText(model)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  }

  const pageNumbers = useMemo(() => {
    const delta = 2
    const range: (number | "...")[] = []
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i)
      } else if (range[range.length - 1] !== "...") {
        range.push("...")
      }
    }
    return range
  }, [totalPages, currentPage])

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border/60 pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="absolute inset-0 bg-white/40 dark:bg-black/80" aria-hidden />
        <div className="hero-glow hidden dark:block" aria-hidden />
        <div className="hero-glow-blue opacity-60 dark:opacity-100" aria-hidden />
        <div className="grid-pattern absolute inset-0" aria-hidden />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-black/[0.12] dark:border-white/[0.1] bg-black/[0.04] dark:bg-white/[0.04] text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                AirPrint™ &amp; IPP Everywhere™
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
                <span className="text-neutral-950 dark:hidden">Find a </span>
                <span className="hidden text-gradient dark:inline">Find a </span>
                <span className="text-gradient-blue">Driverless Printer</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base md:text-lg leading-relaxed text-neutral-700 dark:text-neutral-400">
                Browse printers that work out of the box with AirPrint™ and IPP Everywhere™.
              </p>
            </div>

            <div className="hidden md:flex shrink-0 items-center justify-center rounded-2xl border border-black/[0.08] bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-white/[0.1] dark:bg-white/[0.04]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${basePath}/ipp-everywhere.png`}
                alt="IPP Everywhere"
                className="h-24 w-auto object-contain dark:invert dark:hue-rotate-180"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-muted-foreground mb-8 max-w-3xl">
            This page shows printers that will work without any additional software because they
            support the{" "}
            <a href="https://support.apple.com/en-us/HT201311" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              AirPrint™
            </a>{" "}
            and/or{" "}
            <a href="https://www.pwg.org/ipp/everywhere.html" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              IPP Everywhere™
            </a>{" "}
            standards for driverless printing. These printers also often support{" "}
            <a href="https://mopria.org/certified-products" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Mopria®
            </a>{" "}
            as used on Android OS and Microsoft Windows®, and{" "}
            <a href="https://www.wi-fi.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Wi-Fi Direct Print Services
            </a>{" "}
            for printing directly via Wi-Fi.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={handleSearch}
                placeholder="Search by model name…"
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              value={selectedMake}
              onChange={handleMakeChange}
              className="py-2 pl-3 pr-8 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="" className="bg-card text-foreground">All Makes</option>
              {makes.map((make) => (
                <option key={make} value={make} className="bg-card text-foreground">{make}</option>
              ))}
            </select>
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {loading ? "Loading…" : `${filtered.length.toLocaleString()} result${filtered.length !== 1 ? "s" : ""}`}
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left">
                <tr>
                  <th className="px-3 sm:px-4 py-3 font-medium text-muted-foreground">Model</th>
                  <th className="px-3 sm:px-4 py-3 font-medium text-muted-foreground">Standards</th>
                  <th className="px-3 sm:px-4 py-3 font-medium text-muted-foreground text-right w-20">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-10 text-center text-muted-foreground">
                      Loading printer list…
                    </td>
                  </tr>
                ) : pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-10 text-center text-muted-foreground">
                      No printers found matching your filters.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((printer, i) => (
                    <tr
                      key={`${printer.model}-${i}`}
                      onClick={() => handleOpenDetails(printer)}
                      className="hover:bg-muted/40 transition-colors cursor-pointer group"
                    >
                      <td className="px-3 sm:px-4 py-3 font-medium">{printer.model}</td>
                      <td className="px-3 sm:px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {printer.airprt === "1" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-sky-500/10 text-sky-700 border border-sky-500/20 dark:bg-sky-400/10 dark:text-sky-300 dark:border-sky-400/20">
                              AirPrint™
                            </span>
                          )}
                          {printer.ippeve === "1" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-blue-500/10 text-blue-700 border border-blue-500/20 dark:bg-blue-400/10 dark:text-blue-300 dark:border-blue-400/20">
                              IPP Everywhere™
                            </span>
                          )}
                          {printer.airprt !== "1" && printer.ippeve !== "1" && (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleOpenDetails(printer)
                          }}
                          className="inline-flex items-center justify-center p-1.5 rounded-md border border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-blue-500/40 hover:bg-blue-500/10 transition-colors"
                          aria-label={`View details for ${printer.model}`}
                          title="View details & documentation"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 mt-6 flex-wrap">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-md border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {pageNumbers.map((n, i) =>
                n === "..." ? (
                  <span key={`ellipsis-${i}`} className="px-2 py-1 text-muted-foreground select-none">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`min-w-[2.25rem] px-3 py-1.5 rounded-md border text-sm transition-colors ${
                      n === currentPage
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {n}
                  </button>
                )
              )}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-md border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <p className="text-center text-xs text-muted-foreground mt-3">
              Showing {((currentPage - 1) * PAGE_SIZE) + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length.toLocaleString()} printers
            </p>
          )}
        </div>
      </div>

      {selectedPrinter && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSelectedPrinter(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="printer-modal-title"
        >
          <div
            className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-border bg-card text-card-foreground shadow-xl p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Printer className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {getMake(selectedPrinter.model)}
                  </p>
                  <h2 id="printer-modal-title" className="text-lg font-semibold leading-snug break-words">
                    {selectedPrinter.model}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPrinter(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {selectedPrinter.airprt === "1" && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-sky-500/10 text-sky-700 border border-sky-500/20 dark:bg-sky-400/10 dark:text-sky-300 dark:border-sky-400/20">
                  AirPrint™
                </span>
              )}
              {selectedPrinter.ippeve === "1" && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-700 border border-blue-500/20 dark:bg-blue-400/10 dark:text-blue-300 dark:border-blue-400/20">
                  IPP Everywhere™
                </span>
              )}
              <button
                type="button"
                onClick={() => handleCopyModel(selectedPrinter.model)}
                className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy model"}
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-border/80 bg-muted/40 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Purpose &amp; Compatibility
              </h3>
              <p className="text-sm leading-relaxed text-foreground/90">
                {getPurposeText(selectedPrinter)}
              </p>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Documentation &amp; Guides
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/driverless"
                  prefetch={false}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
                >
                  <span>Driverless Printing Guide</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
                <Link
                  href="/documentation"
                  prefetch={false}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
                >
                  <span>Printer App Docs</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
                <Link
                  href="/foomatic/printers"
                  prefetch={false}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
                >
                  <span>Foomatic Lookup</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
                {selectedPrinter.ippeve === "1" ? (
                  <a
                    href="https://www.pwg.org/ipp/everywhere.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
                  >
                    <span>IPP Everywhere™ Spec</span>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                  </a>
                ) : (
                  <a
                    href="https://support.apple.com/en-us/HT201311"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
                  >
                    <span>Apple AirPrint™ Info</span>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
