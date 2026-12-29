import type { Options as ReactMarkdownOptions } from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import rehypeSlug from "rehype-slug"
import type { Options as RehypeSanitizeOptions } from "rehype-sanitize"
import type { Element, Parent, Root } from "hast"
import bash from "highlight.js/lib/languages/bash"
import { visit } from "unist-util-visit"

// Only HTTPS YouTube embed URLs are permitted for raw <iframe> elements in
// Markdown (used by OpenPrinting news posts such as Tech over Tea interviews).
// WHATWG URL parsing fails closed on malformed inputs, http downgrades,
// userinfo spoofing, lookalike hosts, and dangerous schemes.
const TRUSTED_IFRAME_HOSTS = new Set(["www.youtube.com", "www.youtube-nocookie.com"])
const TRUSTED_IFRAME_PATH_PREFIX = "/embed/"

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
 * Sanitization schema for OpenPrinting Markdown rendered via rehype-raw.
 *
 * Extends rehype-sanitize's GitHub-style defaultSchema with only the extra
 * HTML features intentionally used in the content corpus:
 * - <abbr title="..."> (used in documentation and news posts)
 * - rel on <a>
 * - aria-hidden on <i>
 * - allowlisted layout classes on <img> (md-hero-image, md-avatar-inline)
 *   and <h4> (md-heading-bold) replacing inline styles
 * - <iframe> restricted to trusted YouTube embeds via hardenMarkdownIframes
 *
 * Inline `style`, `<script>`, event handlers, and unsafe URL schemes are
 * deliberately excluded.
 */
export const markdownSanitizeSchema: RehypeSanitizeOptions = {
  ...defaultSchema,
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
    iframe: [
      "src",
      "width",
      "height",
      "title",
      "frameBorder",
      "allow",
      "allowFullScreen",
      "referrerPolicy",
      "loading",
      "sandbox",
    ],
  },
}

/**
 * Rehype plugin that runs immediately after rehype-sanitize to enforce the
 * trusted-origin allowlist on <iframe> elements and apply safe defaults.
 */
export function hardenMarkdownIframes() {
  return (tree: Root) => {
    const toRemove: Array<{ parent: Parent; index: number }> = []

    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "iframe" || !parent || typeof index !== "number") return

      const rawSrc = node.properties?.src
      const src = typeof rawSrc === "string" ? rawSrc : ""

      if (!src || !isTrustedMarkdownIframeSrc(src)) {
        toRemove.push({ parent: parent as Parent, index })
        return
      }

      node.properties = {
        ...node.properties,
        loading: "lazy",
        referrerPolicy: "strict-origin-when-cross-origin",
        sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups",
      }
    })

    // Remove in reverse order so earlier indices remain valid.
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const { parent, index } = toRemove[i]
      parent.children.splice(index, 1)
    }
  }
}

/**
 * Shared rehype plugin pipeline for MarkdownRenderer.
 *
 * Order is security-critical:
 * 1. rehypeRaw parses embedded HTML strings into HAST nodes.
 * 2. rehypeSanitize strips disallowed tags, attributes, and unsafe URL schemes.
 * 3. hardenMarkdownIframes enforces the trusted YouTube embed allowlist.
 * 4. rehypeHighlight and rehypeSlug run after sanitization so syntax-highlight
 *    classes and heading anchor IDs are preserved safely.
 */
export const markdownRehypePlugins: NonNullable<ReactMarkdownOptions["rehypePlugins"]> = [
  rehypeRaw,
  [rehypeSanitize, markdownSanitizeSchema],
  hardenMarkdownIframes,
  [rehypeHighlight, { languages: { bash }, detect: true, ignoreMissing: true }],
  rehypeSlug,
]
