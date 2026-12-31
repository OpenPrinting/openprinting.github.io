import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { describe, expect, it } from "vitest"
import { markdownRehypePlugins } from "@/lib/markdown-sanitize"

function renderMarkdown(content: string): string {
  return renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: markdownRehypePlugins,
      },
      content
    )
  )
}

describe("Markdown sanitization", () => {
  it("strips script and style tags and inline event handlers", () => {
    const html = renderMarkdown(
      [
        "Hello **world**",
        "",
        '<script>alert("xss")</script>',
        "<style>body{display:none}</style>",
        '<img src="/logo.png" alt="logo" onerror="alert(1)" />',
        '<div onclick="alert(2)">Click me</div>',
      ].join("\n")
    )

    expect(html).toContain("<strong>world</strong>")
    expect(html).not.toContain("<script")
    expect(html).not.toContain("<style")
    expect(html).not.toContain("display:none")
    expect(html).not.toContain("alert(")
    expect(html).not.toContain("onerror")
    expect(html).not.toContain("onclick")
    expect(html).toContain("Click me")
  })

  it("rejects unsafe javascript: and vbscript: URLs in links and images", () => {
    const html = renderMarkdown(
      [
        "[bad link](javascript:alert(1))",
        '<a href="javascript:alert(2)">raw bad link</a>',
        '<a href="vbscript:msgbox(1)">vbscript link</a>',
        '<img src="javascript:alert(3)" alt="bad img" />',
      ].join("\n\n")
    )

    expect(html).not.toContain("javascript:")
    expect(html).not.toContain("vbscript:")
    expect(html).toContain("bad link")
    expect(html).toContain("raw bad link")
  })

  it("removes non-YouTube iframes completely while preserving YouTube embeds", () => {
    const html = renderMarkdown(
      [
        '<iframe src="https://evil.example/phish" width="560" height="315"></iframe>',
        '<iframe width="560" height="315" src="https://www.youtube.com/embed/X8NoAXgGIP8?si=trfqYNAdAk9uItfx" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>',
      ].join("\n\n")
    )

    expect(html).not.toContain("https://evil.example/phish")
    expect(html.match(/<iframe/g)?.length).toBe(1)
    expect(html).toContain('src="https://www.youtube.com/embed/X8NoAXgGIP8?si=trfqYNAdAk9uItfx"')
    expect(html).toContain('title="YouTube video player"')
  })

  it("preserves legitimate OpenPrinting HTML elements and attributes", () => {
    const html = renderMarkdown(
      [
        "# Heading",
        "",
        '<h4 id="filtercallback" style="font-weight:bold">Define filter callback function</h4>',
        "",
        '<abbr title="Internet Printing Protocol" onclick="alert(1)">IPP</abbr>',
        "",
        '<a href="https://example.com" rel="nofollow">External</a>',
        "",
        '<img src="/authors/rudra-singh.jpg" alt="Rudra Pratap Singh" width="56" height="56" style="border-radius:9999px" />',
        "",
        "```bash",
        'echo "hello"',
        "```",
      ].join("\n")
    )

    expect(html).toContain('id="heading"')
    expect(html).toContain('id="filtercallback"')
    expect(html).toContain('<abbr title="Internet Printing Protocol">IPP</abbr>')
    expect(html).toContain('rel="nofollow"')
    expect(html).not.toContain("onclick")
    expect(html).toContain('src="/authors/rudra-singh.jpg"')
    expect(html).toContain('alt="Rudra Pratap Singh"')
    expect(html).toContain("language-bash")
  })
})
