# Raw HTML Sanitization in `MarkdownRenderer`

## Context & Problem

[`components/markdown-renderer.tsx`](../components/markdown-renderer.tsx) previously enabled `rehypeRaw` without `rehype-sanitize`. Any raw HTML embedded in Markdown was converted straight into HAST/React elements without filtering tags, attributes, or URL schemes.

Although no active exploit existed in the content corpus, every Markdown-driven page on the site lacked a sanitization boundary, including:

- News & blog posts (`contents/post/*.md`) via [`app/[...slug]/page.tsx`](../app/%5B...slug%5D/page.tsx)
- Standalone pages (`contents/pages/*.md`), documentation (`contents/documentation/*.md`), and projects (`contents/projects/*.md`)
- GSoC / GSoD reports (`contents/gsoc/**/*.md`, `contents/gsod/**/*.md`) via [`app/gsoc/[year]/[project]/page.tsx`](../app/gsoc/%5Byear%5D/%5Bproject%5D/page.tsx)
- Sponsors intro via [`app/sponsors/page.tsx`](../app/sponsors/page.tsx)
- Pages rendered with a table of contents via [`components/content-with-toc.tsx`](../components/content-with-toc.tsx)

Sanitizing inside `MarkdownRenderer` establishes a single sanitization boundary for all of those routes.

---

## Key Files

| File | Purpose |
| --- | --- |
| [`lib/markdown-sanitize.ts`](../lib/markdown-sanitize.ts) | Defines `isTrustedMarkdownIframeSrc`, `markdownSanitizeSchema`, `hardenMarkdownIframes`, and the shared `markdownRehypePlugins` pipeline. |
| [`components/markdown-renderer.tsx`](../components/markdown-renderer.tsx) | Uses `markdownRehypePlugins` for all Markdown rendering. |
| [`app/globals.css`](../app/globals.css) | Defines scoped layout classes `.prose .md-hero-image`, `.prose .md-avatar-inline`, and `.prose .md-heading-bold`. |
| [`lib/__tests__/markdown-sanitize.test.ts`](../lib/__tests__/markdown-sanitize.test.ts) | 11 Vitest regression tests covering URL validation, XSS vectors, iframe hardening, legitimate HTML preservation, and the class allowlist. |
| [`types/css.d.ts`](../types/css.d.ts) | Ambient `declare module "*.css";` declaration for side-effect CSS imports (e.g. `highlight.js/styles/github-dark.css`). |

---

## Design Decisions

### 1. Corpus-driven schema (least privilege)
Before adding `rehype-sanitize`, all `.md` files in `contents/` were audited (excluding YAML frontmatter, fenced code blocks, and inline code):

- Most tags (`br`, `a`, `p`, `i`, `div`, `h1`–`h4`, `li`, `ul`, `ol`, `strong`, `em`, `sup`, `img`) are already in `rehype-sanitize`'s GitHub-style `defaultSchema`.
- `<abbr title="...">` (37 uses across 23 files) is added to `tagNames`.
- `rel` on `<a>` (140 uses) and `ariaHidden` on `<i>` (96 uses) are added to `attributes`.
- `<iframe>` (7 YouTube embeds in `contents/post/OpenPrinting-News-Tech-over-Tea-299-Brodie-interviews-Till-Kamppeter.md`) is added with strictly restricted attributes and validated by `hardenMarkdownIframes`.
- Inline `style=` (7 occurrences across 2 files) was replaced with allowlisted CSS classes rather than allowing `style`.

**Always blocked:**
- `<script>`, `<object>`, `<embed>`, `<svg>`, `<style>`, `<form>`, and unlisted tags.
- Inline event handlers (`onerror`, `onclick`, `onload`, `onmouseover`, etc.).
- Unsafe URL schemes (`javascript:`, `vbscript:`, `data:`, `file:`) via `defaultSchema.protocols`.
- Inline `style` attributes and arbitrary CSS classes.
- DOM clobbering on raw HTML `id` / `name` attributes (`clobberPrefix: "user-content-"` is preserved from `defaultSchema`).

### 2. Security-critical plugin order
```ts
export const markdownRehypePlugins: NonNullable<ReactMarkdownOptions["rehypePlugins"]> = [
  rehypeRaw,
  [rehypeSanitize, markdownSanitizeSchema],
  hardenMarkdownIframes,
  [rehypeHighlight, { languages: { bash }, detect: true, ignoreMissing: true }],
  rehypeSlug,
]
```

1. `rehypeRaw` parses raw HTML strings into HAST nodes.
2. `rehypeSanitize` removes disallowed tags, attributes, and unsafe URL schemes immediately after parsing.
3. `hardenMarkdownIframes` removes any untrusted `<iframe>` node and hardens surviving trusted embeds.
4. `rehypeHighlight` and `rehypeSlug` run **after** sanitization so syntax-highlighting classes (`hljs-*`) and heading anchor IDs are preserved safely.

### 3. Trusted YouTube `<iframe>` allowlist & hardening
`isTrustedMarkdownIframeSrc()` uses WHATWG `new URL(src)` (matching the pattern in [`lib/foomatic/sanitize.ts`](../lib/foomatic/sanitize.ts)):

- Protocol must be `https:`.
- Hostname must be `www.youtube.com` or `www.youtube-nocookie.com`.
- Pathname must start with `/embed/` and contain a non-empty video ID.
- `username` and `password` must be empty (prevents `https://www.youtube.com@evil.com/embed/...` spoofing).
- Fails closed on malformed, relative, protocol-relative, or obfuscated inputs.

Any `<iframe>` failing this check is **removed completely** from the HAST tree (not left as an empty element). Surviving trusted embeds receive:

- `loading="lazy"`
- `referrerPolicy="strict-origin-when-cross-origin"`
- `sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"`

### 4. Scoped CSS classes instead of inline `style`
To keep inline `style` completely disallowed (avoiding fragile CSS regex blocklists), the 7 inline `style` attributes in the content corpus were replaced with narrow, explicitly allowlisted classes in [`app/globals.css`](../app/globals.css):

- `img`: `md-hero-image`, `md-avatar-inline` (used in `contents/post/OpenPrinting-News-The-New-OpenPrinting-Website.md`)
- `h4`: `md-heading-bold` (used in `contents/documentation/02-designing-printer-drivers.md`)

`hast-util-sanitize`'s tuple syntax (`["className", "md-hero-image", "md-avatar-inline"]`) ensures only those exact class tokens survive sanitization.

### 5. TypeScript & Vitest compatibility
- **`unified` v10/v11 mismatch:** The repo lists `unified` v10 directly while `react-markdown` v9 bundles `unified` v11 internally. Typing `markdownRehypePlugins` with `NonNullable<ReactMarkdownOptions["rehypePlugins"]>` avoids `VFile` mismatch errors without casts.
- **Vitest without JSX config:** `tsconfig.json` uses `"jsx": "preserve"` for Next.js, and there is no `vitest.config.ts` JSX plugin. Exporting `markdownRehypePlugins` from `lib/markdown-sanitize.ts` lets [`lib/__tests__/markdown-sanitize.test.ts`](../lib/__tests__/markdown-sanitize.test.ts) test the exact `ReactMarkdown` + `remarkGfm` + `markdownRehypePlugins` pipeline in a plain `.ts` file via `createElement` + `renderToStaticMarkup`.
- **CSS side-effect imports:** [`types/css.d.ts`](../types/css.d.ts) provides `declare module "*.css";` so newer TypeScript language servers with `noUncheckedSideEffectImports` do not flag `highlight.js/styles/github-dark.css` without editing `next-env.d.ts`.

---

## Maintenance Guide

### Adding a new raw HTML tag or attribute
1. Check whether it is already in `defaultSchema` (`node_modules/hast-util-sanitize/lib/schema.js`).
2. Add it to `markdownSanitizeSchema` in [`lib/markdown-sanitize.ts`](../lib/markdown-sanitize.ts) only if it is genuinely required and safe.
3. Never add `"style"`, `"script"`, `on*` event attributes, or a wildcard `"className"` on `"*"`.
4. Add regression coverage in [`lib/__tests__/markdown-sanitize.test.ts`](../lib/__tests__/markdown-sanitize.test.ts).

### Styling raw HTML inside Markdown
- Prefer plain Markdown and Tailwind typography defaults first.
- If a specific layout tweak is needed, add a narrow `.prose .md-...` class in [`app/globals.css`](../app/globals.css) and allowlist only that exact class token on the target tag in `markdownSanitizeSchema`.

### Allowing another `<iframe>` embed host
- Add the exact HTTPS hostname to `TRUSTED_IFRAME_HOSTS` (and verify its embed path check) in [`lib/markdown-sanitize.ts`](../lib/markdown-sanitize.ts).
- Add positive and negative bypass tests (HTTP downgrade, lookalike host, userinfo spoofing, non-embed path, `javascript:`/`data:`).

### Verification commands
```bash
yarn test
yarn tsc --noEmit
yarn lint
yarn build
```

### Pages to spot-check in dev server
- `/OpenPrinting-News-The-New-OpenPrinting-Website` — hero image (`.md-hero-image`) and circular author avatars (`.md-avatar-inline`)
- `/OpenPrinting-News-Tech-over-Tea-299-Brodie-interviews-Till-Kamppeter` — sandboxed YouTube `<iframe>` embeds
- `/documentation/02-designing-printer-drivers` — bold `<h4>` (`.md-heading-bold`) and `<abbr>` tooltips
