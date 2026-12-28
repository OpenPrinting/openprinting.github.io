import fs from "fs/promises";
import path from "path";
import { siteConfig } from "../../config/site.config.ts";
import { extractPosts } from "./extract-posts.ts";
import { extractContent, type RawStaticContent } from "./extract-content.ts";
import { normalizeMarkdown } from "./normalize-markdown.ts";
import { type SearchDocument, type StaticSearchIndex } from "../../lib/search/types.ts";

const OUTPUT_DIR = path.join(process.cwd(), "public", "search");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "static-index.json");

function safeString(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\\/g, "") : "";
}

function getImageSrc(src: string): string {
  if (/^(https?:)?\/\//.test(src)) {
    return src;
  }

  const normalizedSrc = src.startsWith("../")
    ? src.replace(/^\.\.\//, "/")
    : src;

  return `${siteConfig.urls.basePath}${
    normalizedSrc.startsWith("/") ? normalizedSrc : `/${normalizedSrc}`
  }`;
}

async function buildIndex() {
  console.log("Building static search index...");

  const rawPosts = await extractPosts();
  const rawContent: RawStaticContent[] = await extractContent();

  const postDocuments: SearchDocument[] = rawPosts.map((post) => {
    const title =
      safeString(post.frontmatter.title) || "Untitled Article";

    const excerpt = safeString(post.frontmatter.excerpt);

    const { headings, text, snippet } = normalizeMarkdown(post.content);

    return {
      id: `post:${post.slug}`,
      source: "static",
      type: "post",

      title,
      url: `/${post.slug}`,

      headings,
      tags: [],
      teaserImage: post.teaserImage
        ? getImageSrc(post.teaserImage)
        : undefined,
      snippet: excerpt || snippet,
      content: text,
    };
  });

  const contentDocuments: SearchDocument[] = rawContent.map((post) => {
    const title = safeString(post.frontmatter.title) || "Untitled Article";
    const excerpt = safeString(post.frontmatter.excerpt);

    const { headings, text, snippet } = normalizeMarkdown(post.content);

    const url = post.url;

    return {
      id: `${post.type}:${post.slug}`,
      source: "static",
      type: post.type,

      title,
      url,

      headings,
      tags: [],

      snippet: excerpt || snippet,
      content: text,
    };
  });

  const ecosystemDocument: SearchDocument = {
    id: "page:ecosystem",
    source: "static",
    type: "page",
    title: "OpenPrinting Ecosystem & Contributor Directory",
    url: "/ecosystem",
    headings: [
      "Why this directory exists",
      "Key Maintainers & Mentors",
      "GSoC Projects by Year",
      "Project & Contributor Directory",
      "Frequently Asked Questions",
    ],
    tags: [],
    snippet:
      "Find maintainers, mentors, admins, GSoC projects, and OpenPrinting repositories to start contributing.",
    content:
      "want to contribute how to start newbie guide newcomer guide how to contribute contributor directory openprinting at a glance find maintainers mentors admin openprinting ecosystem gsoc projects official contributor-owned external upstream cups pappl cpdb",
  };

  const documents: SearchDocument[] = [
    ...postDocuments,
    ...contentDocuments,
    ecosystemDocument,
  ];

  const index: StaticSearchIndex = {
    version: "1.0",
    documents,
    metadata: {
      documentCount: documents.length,
      contentTypes: ["post", "documentation", "project", "page"],
    },
  };

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.writeFile(
    OUTPUT_FILE,
    JSON.stringify(index, null, 2),
    "utf8"
  );

  console.log(`Search index generated with ${documents.length} documents`);
}

buildIndex().catch((err) => {
  console.error("Failed to build search index:", err);
  process.exit(1);
});
