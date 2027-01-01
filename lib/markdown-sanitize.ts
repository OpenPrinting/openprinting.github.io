import type { Options as ReactMarkdownOptions } from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import rehypeSlug from "rehype-slug"
import type { Options as RehypeSanitizeOptions } from "rehype-sanitize"
import type { Element, Parent, Root } from "hast"
import bash from "highlight.js/lib/languages/bash"
import { visit } from "unist-util-visit"

const TRUSTED_IFRAME_HOSTS = new Set(["www.youtube.com", "www.youtube-nocookie.com"])
const TRUSTED_IFRAME_PATH_PREFIX = "/embed/"
const ALLOWED_IFRAME_PERMISSIONS = new Set([
  "accelerometer",
  "autoplay",
  "clipboard-write",
  "encrypted-media",
  "gyroscope",
  "picture-in-picture",
  "web-share",
])

const CLOBBER_PREFIX = "user-content-"
const ANCHOR_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "a", "div"])
const ANCHOR_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_().:-]*$/
const BLOCKED_IDS = new Set([
  "__proto__",
  "prototype",
  "constructor",
  "window",
  "document",
  "location",
  "top",
  "self",
  "parent",
])

export function isTrustedMarkdownIframeSrc(src: string): boolean {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return false
  }

  return (
    url.protocol === "https:" &&
    TRUSTED_IFRAME_HOSTS.has(url.hostname) &&
    url.pathname.startsWith(TRUSTED_IFRAME_PATH_PREFIX) &&
    url.pathname.length > TRUSTED_IFRAME_PATH_PREFIX.length &&
    url.username === "" &&
    url.password === ""
  )
}

/**
 * Sanitization schema for OpenPrinting Markdown content.
 *
 * Extends GitHub-style `defaultSchema` to strip dangerous HTML (`<script>`,
 * `<style>`, event handlers, `javascript:` URLs, arbitrary `<iframe>`s) while
 * preserving legitimate HTML used across OpenPrinting posts and docs (e.g.
 * `<abbr>`, YouTube embeds, link `rel`, and allowlisted layout classes).
 */
export const markdownSanitizeSchema: RehypeSanitizeOptions = {
  ...defaultSchema,
  strip: [...new Set([...(defaultSchema.strip ?? []), "style"])],
  tagNames: [...(defaultSchema.tagNames ?? []), "abbr", "iframe"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "rel"],
    i: [...(defaultSchema.attributes?.i ?? []), "ariaHidden"],
    h4: [...(defaultSchema.attributes?.h4 ?? []), ["className", "md-heading-bold"]],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      ["className", "md-hero-image", "md-avatar-inline"],
    ],
    iframe: ["src", "width", "height", "title", "frameBorder", "allow", "allowFullScreen"],
  },
}

// Keep in-page links, TableOfContents, and deep links working after rehype-sanitize
// prefixes raw HTML `id`s with `user-content-`.
export function restoreAnchorIds() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (!ANCHOR_TAGS.has(node.tagName)) return
      const id = node.properties?.id
      if (typeof id !== "string" || !id.startsWith(CLOBBER_PREFIX)) return

      const originalId = id.slice(CLOBBER_PREFIX.length)
      if (ANCHOR_ID_RE.test(originalId) && !BLOCKED_IDS.has(originalId.toLowerCase())) {
        node.properties.id = originalId
      }
    })
  }
}

export function hardenMarkdownIframes() {
  return (tree: Root) => {
    const toRemove: Array<{ parent: Parent; index: number }> = []

    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "iframe" || !parent || typeof index !== "number") return

      const src = typeof node.properties?.src === "string" ? node.properties.src : ""
      if (!src || !isTrustedMarkdownIframeSrc(src)) {
        toRemove.push({ parent: parent as Parent, index })
        return
      }

      const allow =
        typeof node.properties?.allow === "string"
          ? node.properties.allow
              .split(";")
              .map((directive) => directive.trim())
              .filter((directive) =>
                ALLOWED_IFRAME_PERMISSIONS.has(directive.split(/\s+/)[0]?.toLowerCase() ?? "")
              )
              .join("; ")
          : ""

      const props: Element["properties"] = {
        ...node.properties,
        loading: "lazy",
        referrerPolicy: "strict-origin-when-cross-origin",
        sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups",
      }
      if (allow) props.allow = allow
      else delete props.allow

      node.properties = props
    })

    for (let i = toRemove.length - 1; i >= 0; i--) {
      toRemove[i].parent.children.splice(toRemove[i].index, 1)
    }
  }
}

export const markdownRehypePlugins: NonNullable<ReactMarkdownOptions["rehypePlugins"]> = [
  rehypeRaw,
  [rehypeSanitize, markdownSanitizeSchema],
  restoreAnchorIds,
  hardenMarkdownIframes,
  [rehypeHighlight, { languages: { bash }, detect: true, ignoreMissing: true }],
  rehypeSlug,
]
