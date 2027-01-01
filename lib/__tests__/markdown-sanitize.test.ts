import { describe, expect, it } from "vitest"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { isTrustedMarkdownIframeSrc, markdownRehypePlugins } from "../markdown-sanitize"

function renderMarkdown(content: string): string {
  return renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      { remarkPlugins: [remarkGfm], rehypePlugins: markdownRehypePlugins },
      content
    )
  )
}

describe("isTrustedMarkdownIframeSrc", () => {
  it("accepts HTTPS YouTube embed URLs", () => {
    expect(
      isTrustedMarkdownIframeSrc("https://www.youtube.com/embed/X8NoAXgGIP8?si=trfqYNAdAk9uItfx")
    ).toBe(true)
    expect(isTrustedMarkdownIframeSrc("https://www.youtube-nocookie.com/embed/X8NoAXgGIP8")).toBe(
      true
    )
  })

  it("rejects http downgrades and non-embed paths", () => {
    expect(isTrustedMarkdownIframeSrc("http://www.youtube.com/embed/X8NoAXgGIP8")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("https://www.youtube.com/watch?v=X8NoAXgGIP8")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("https://www.youtube.com/embed/")).toBe(false)
  })

  it("rejects untrusted, lookalike, and userinfo-spoofed hosts", () => {
    expect(isTrustedMarkdownIframeSrc("https://evil.example/embed/abc")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("https://www.youtube.com.evil.com/embed/abc")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("https://www.youtube.com@evil.com/embed/abc")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("https://youtube.com/embed/abc")).toBe(false)
  })

  it("rejects dangerous schemes and relative URLs", () => {
    expect(isTrustedMarkdownIframeSrc("javascript:alert(1)")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("data:text/html,<script>alert(1)</script>")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("//www.youtube.com/embed/abc")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("/embed/abc")).toBe(false)
    expect(isTrustedMarkdownIframeSrc("")).toBe(false)
  })
})

describe("MarkdownRenderer sanitization", () => {
  it("strips <script> tags and their content", () => {
    const html = renderMarkdown("Hello <script>alert(1)</script> world")
    expect(html).not.toContain("<script")
    expect(html).not.toContain("alert(1)")
    expect(html).toContain("Hello")
    expect(html).toContain("world")
  })

  it("strips inline event handler attributes", () => {
    const html = renderMarkdown(
      '<img src="/ok.png" alt="ok" onerror="alert(1)" /><a href="https://openprinting.org" onclick="alert(2)">link</a><div onmouseover="alert(3)">box</div>'
    )
    expect(html).not.toMatch(/onerror\s*=/i)
    expect(html).not.toMatch(/onclick\s*=/i)
    expect(html).not.toMatch(/onmouseover\s*=/i)
    expect(html).toContain('src="/ok.png"')
    expect(html).toContain('href="https://openprinting.org"')
  })

  it("rejects unsafe URL schemes on links and images", () => {
    const html = renderMarkdown(
      '[bad md](javascript:alert(1)) <a href="JAVASCRIPT:alert(2)">bad html</a> <a href="vbscript:msgbox(1)">vb</a> <img src="data:text/html,<script>alert(3)</script>" alt="x" />'
    )
    expect(html).not.toMatch(/javascript:/i)
    expect(html).not.toMatch(/vbscript:/i)
    expect(html).not.toMatch(/data:text\/html/i)
  })

  it("removes dangerous embedded elements and inline styles", () => {
    const html = renderMarkdown(
      '<object data="evil.swf"></object><embed src="evil.swf" /><svg onload="alert(1)"><script>alert(2)</script></svg><style>body{display:none}</style><p style="position:fixed;inset:0">text</p>'
    )
    expect(html).not.toContain("<object")
    expect(html).not.toContain("<embed")
    expect(html).not.toContain("<svg")
    expect(html).not.toContain("<style")
    expect(html).not.toContain("display:none")
    expect(html).not.toMatch(/style\s*=/i)
    expect(html).toContain("<p>text</p>")
  })

  it("removes untrusted iframes while keeping and hardening trusted YouTube embeds", () => {
    const html = renderMarkdown(
      [
        '<iframe src="https://evil.example/embed/pwn" title="bad"></iframe>',
        '<iframe src="http://www.youtube.com/embed/X8NoAXgGIP8" title="http"></iframe>',
        '<iframe src="javascript:alert(1)" title="js"></iframe>',
        '<iframe width="560" height="315" src="https://www.youtube.com/embed/X8NoAXgGIP8?si=test" title="YouTube video player" allowfullscreen></iframe>',
      ].join("\n\n")
    )

    expect(html).not.toContain("evil.example")
    expect(html).not.toContain('title="http"')
    expect(html).not.toContain('title="js"')
    expect(html).toContain('src="https://www.youtube.com/embed/X8NoAXgGIP8?si=test"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"')
  })

  it("preserves legitimate OpenPrinting Markdown and HTML content", () => {
    const html = renderMarkdown(
      [
        "## Introduction",
        "",
        '<p align="center"><img src="/assets/images/scanner.png" alt="Scanner" width="56" height="56" /></p>',
        "",
        'Uses <abbr title="Domain Name System">DNS</abbr> and <a href="https://openprinting.github.io" rel="noopener noreferrer">OpenPrinting</a><br />Line 2',
        "",
        "- [x] Task done",
        "",
        "```bash",
        'echo "hello"',
        "```",
      ].join("\n")
    )

    expect(html).toContain('id="introduction"')
    expect(html).toContain('align="center"')
    expect(html).toContain('src="/assets/images/scanner.png"')
    expect(html).toContain('<abbr title="Domain Name System">DNS</abbr>')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain("<br/>")
    expect(html).toContain('type="checkbox"')
    expect(html).toContain("hljs")
  })

  it("allows only explicitly allowlisted layout classes and strips arbitrary classes", () => {
    const html = renderMarkdown(
      [
        '<img src="/hero.jpg" alt="Hero" class="md-hero-image fixed inset-0" />',
        '<img src="/avatar.jpg" alt="Avatar" class="md-avatar-inline" />',
        '<h4 class="md-heading-bold evil-class">Heading</h4>',
        '<p class="fixed inset-0">Paragraph</p>',
      ].join("\n\n")
    )

    expect(html).toContain('class="md-hero-image"')
    expect(html).toContain('class="md-avatar-inline"')
    expect(html).toContain('class="md-heading-bold"')
    expect(html).not.toContain("fixed")
    expect(html).not.toContain("inset-0")
    expect(html).not.toContain("evil-class")
  })

  it("preserves safe raw HTML anchor IDs while keeping clobbering and non-anchor IDs prefixed", () => {
    const html = renderMarkdown(
      [
        '<h2 id="introduction">Introduction</h2>',
        '<h3 id="system_cb()">System Callback</h3>',
        '<h4 id="filtercallback" class="md-heading-bold">Define filter callback function</h4>',
        '### Bugs<a id="bugs"></a>',
        '<div id="support"></div>',
        '<h2 id="location">Clobber Attempt</h2>',
        '<div id="__proto__">Proto Attempt</div>',
        '<p id="custom-p">Paragraph</p>',
      ].join("\n\n")
    )

    expect(html).toContain('id="introduction"')
    expect(html).toContain('id="system_cb()"')
    expect(html).toContain('id="filtercallback"')
    expect(html).toContain('id="bugs"')
    expect(html).toContain('id="support"')

    expect(html).toContain('id="user-content-location"')
    expect(html).toContain('id="user-content-__proto__"')
    expect(html).toContain('id="user-content-custom-p"')
  })

  it("restricts allowed iframe permissions to the explicit YouTube allowlist", () => {
    const html = renderMarkdown(
      '<iframe width="560" height="315" src="https://www.youtube.com/embed/X8NoAXgGIP8" title="YouTube video player" allow="accelerometer; autoplay; camera; microphone; geolocation; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>'
    )

    expect(html).toContain(
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"'
    )
    expect(html).not.toContain("camera")
    expect(html).not.toContain("microphone")
    expect(html).not.toContain("geolocation")
  })
})
