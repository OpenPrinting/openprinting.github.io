import type { ComponentProps } from "react"
import type ReactMarkdown from "react-markdown"
import type { Element, Parent, Root } from "hast"
import type { Schema } from "hast-util-sanitize"
import bash from "highlight.js/lib/languages/bash"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import rehypeSlug from "rehype-slug"
import { visit } from "unist-util-visit"

const SAFE_STYLE_VALUE = /^(?!.*(?:expression\s*\(|javascript:|vbscript:)).*$/i
const YOUTUBE_EMBED_SRC = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/[A-Za-z0-9_-]+(?:[?#].*)?$/

/**
 * Sanitization schema for OpenPrinting Markdown content.
 *
 * Extends GitHub-style `defaultSchema` to strip dangerous HTML (`<script>`,
 * `<style>`, event handlers, `javascript:` URLs, arbitrary `<iframe>`s) while
 * preserving legitimate HTML used across OpenPrinting posts and docs (e.g.
 * `<abbr>`, YouTube embeds, link `rel`, and styled author/article images).
 */
export const markdownSanitizeSchema: Schema = {
  ...defaultSchema,
  clobberPrefix: "",
  strip: [...(defaultSchema.strip ?? []), "style"],
  tagNames: [...(defaultSchema.tagNames ?? []), "abbr", "iframe"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "rel"],
    h4: [...(defaultSchema.attributes?.h4 ?? []), ["style", SAFE_STYLE_VALUE]],
    img: [...(defaultSchema.attributes?.img ?? []), ["style", SAFE_STYLE_VALUE]],
    iframe: [
      ["src", YOUTUBE_EMBED_SRC],
      "width",
      "height",
      "title",
      "frameBorder",
      "frameborder",
      "allow",
      "referrerPolicy",
      "referrerpolicy",
      "allowFullScreen",
      "allowfullscreen",
    ],
  },
}

/**
 * Drops `<iframe>` elements whose `src` was stripped by `rehypeSanitize` so
 * rejected embeds do not leave behind an empty frame.
 */
function dropEmptyIframes() {
  return (tree: Root) => {
    const toRemove: Array<{ parent: Parent; index: number }> = []

    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "iframe" || !parent || typeof index !== "number") return
      const src = node.properties?.src
      if (typeof src !== "string" || !src) {
        toRemove.push({ parent: parent as Parent, index })
      }
    })

    for (let i = toRemove.length - 1; i >= 0; i--) {
      toRemove[i].parent.children.splice(toRemove[i].index, 1)
    }
  }
}

export const markdownRehypePlugins: NonNullable<ComponentProps<typeof ReactMarkdown>["rehypePlugins"]> = [
  rehypeRaw,
  [rehypeSanitize, markdownSanitizeSchema],
  dropEmptyIframes,
  [rehypeHighlight, { languages: { bash }, detect: true, ignoreMissing: true }],
  rehypeSlug,
]
