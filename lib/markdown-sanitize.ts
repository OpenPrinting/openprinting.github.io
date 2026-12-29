import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import rehypeSlug from "rehype-slug"
import bash from "highlight.js/lib/languages/bash"
import type { ComponentProps } from "react"
import type ReactMarkdown from "react-markdown"
import type { Schema } from "hast-util-sanitize"

const SAFE_STYLE_VALUE = /^(?!.*(?:expression\s*\(|javascript:|vbscript:)).*$/i
const YOUTUBE_EMBED_SRC = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/[A-Za-z0-9_-]+(?:[?#].*)?$/

/**
 * Sanitization schema for OpenPrinting Markdown content.
 *
 * Extends GitHub-style `defaultSchema` to strip dangerous HTML (`<script>`,
 * event handlers, `javascript:` URLs, arbitrary `<iframe>`s) while preserving
 * legitimate HTML used across OpenPrinting posts and docs (e.g. YouTube
 * embeds and styled author/article images).
 */
export const markdownSanitizeSchema: Schema = {
  ...defaultSchema,
  clobberPrefix: "",
  tagNames: [...(defaultSchema.tagNames ?? []), "abbr", "iframe"],
  attributes: {
    ...defaultSchema.attributes,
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

export const markdownRehypePlugins: NonNullable<ComponentProps<typeof ReactMarkdown>["rehypePlugins"]> = [
  rehypeRaw,
  [rehypeSanitize, markdownSanitizeSchema],
  [rehypeHighlight, { languages: { bash }, detect: true, ignoreMissing: true }],
  rehypeSlug,
]
