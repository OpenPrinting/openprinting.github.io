const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/

function decodeIteratively(value: string, maxPasses = 16): string | null {
  let current = value
  for (let i = 0; i < maxPasses; i++) {
    let decoded: string
    try {
      decoded = decodeURIComponent(current)
    } catch {
      return null
    }
    if (decoded === current) {
      return current.includes("%") ? null : current
    }
    current = decoded
  }
  return null
}

/**
 * Returns true if `segment` is a safe single URL/path segment with no
 * traversal sequences (literal or percent-encoded), backslashes, or slashes.
 */
export function isSafePathSegment(segment: string): boolean {
  if (!segment || CONTROL_CHAR_RE.test(segment)) {
    return false
  }
  if (/[\\/?#]/.test(segment)) {
    return false
  }
  const decoded = decodeIteratively(segment)
  if (!decoded || CONTROL_CHAR_RE.test(decoded)) {
    return false
  }
  if (/[\\/?#]/.test(decoded)) {
    return false
  }
  if (decoded === "." || decoded === ".." || decoded.includes("..")) {
    return false
  }
  return true
}

/**
 * Validates that a legacy PPD path stays strictly inside `/ppd/` or `/ppds/`
 * without traversal segments, encoded dots/slashes, backslashes, or query/hash
 * injection.
 */
export function isValidPpdPath(path: string | null): path is string {
  if (!path || CONTROL_CHAR_RE.test(path)) {
    return false
  }
  if (/[\\?#]/.test(path) || path.includes("//")) {
    return false
  }

  let prefix: string
  if (path.startsWith("/ppds/")) {
    prefix = "/ppds/"
  } else if (path.startsWith("/ppd/")) {
    prefix = "/ppd/"
  } else {
    return false
  }

  const rest = path.slice(prefix.length)
  if (!rest) {
    return false
  }

  const segments = rest.split("/")
  return segments.every((segment) => isSafePathSegment(segment))
}
