import { siteConfig } from "@/config/site.config"
import { isSafePathSegment } from "@/lib/foomatic/path-safety"
import { driverHref, normalizeDriverId, normalizePrinterId, printerHref } from "@/lib/foomatic/routes"

export interface LegacyCgiResolution {
  href: string
  external: boolean
}

function recnumToPrinter(recnum: string): { make: string; id: string } | null {
  const id = normalizePrinterId(recnum.replace(/^printer:/, ""))
  if (!isSafePathSegment(id)) {
    return null
  }
  const make = id.split("-")[0]
  if (!isSafePathSegment(make)) {
    return null
  }
  return { make, id }
}

export function resolveLegacyCgi(
  endpoint: string,
  params: URLSearchParams
): LegacyCgiResolution {
  const internal = (href: string): LegacyCgiResolution => ({ href, external: false })
  const external = (href: string): LegacyCgiResolution => ({ href, external: true })

  switch (endpoint) {
    case "show_driver":
    case "execution": {
      const driver = params.get("driver")
      const normalized = driver ? normalizeDriverId(driver) : null
      return internal(
        normalized && isSafePathSegment(normalized)
          ? driverHref(encodeURIComponent(normalized))
          : "/foomatic/drivers"
      )
    }
    case "show_license": {
      const driver = params.get("driver")
      const normalized = driver ? normalizeDriverId(driver) : null
      return internal(
        normalized && isSafePathSegment(normalized)
          ? `${driverHref(encodeURIComponent(normalized))}#license`
          : "/foomatic/drivers"
      )
    }
    case "show_printer": {
      const recnum = params.get("recnum")
      if (!recnum) return internal("/foomatic/printers")
      const printer = recnumToPrinter(recnum)
      if (!printer) return internal("/foomatic/printers")
      return internal(printerHref(encodeURIComponent(printer.id), encodeURIComponent(printer.make)))
    }
    case "wikish_history": {
      const id = params.get("id")
      if (!id) return internal("/foomatic/printers")
      const printer = recnumToPrinter(id)
      if (!printer) return internal("/foomatic/printers")
      return internal(printerHref(encodeURIComponent(printer.id), encodeURIComponent(printer.make)))
    }
    case "printer_list": {
      const make = params.get("make")
      return internal(
        make
          ? `/foomatic/printers?manufacturer=${encodeURIComponent(make)}`
          : "/foomatic/printers"
      )
    }
    case "driver_list":
      return internal("/foomatic/drivers")
    case "download": {
      const filename = params.get("filename")
      const origin = siteConfig.destinations.legacyPrinters.replace(/\/printers\/?$/, "")
      if (!filename || !isSafePathSegment(filename)) {
        return external(`${origin}/download/`)
      }
      return external(new URL(`/download/files/${encodeURIComponent(filename)}`, origin).toString())
    }
    default:
      return internal("/foomatic/printers")
  }
}
