import fs from "fs/promises"
import path from "path"
import matter from "gray-matter"
import Image from "next/image"
import { ExternalLink } from "lucide-react"
import { PageHero } from "@/components/page-hero"
import { getAssetPath } from "@/lib/utils"

type FeatureItem = {
  image_path: string
  alt: string
  title: string
  excerpt?: string
  url: string
  btn_label?: string
}

const FILE_PATH = path.join(
  process.cwd(),
  "contents",
  "pages",
  "downloads.md"
)

function getDirectoryPath(rawUrl: string): string {
  try {
    return new URL(rawUrl).pathname
  } catch {
    return rawUrl
  }
}

export default async function DownloadsPage() {
  const raw = await fs.readFile(FILE_PATH, "utf8")
  const { data } = matter(raw)

  const title =
    typeof data.title === "string" ? data.title : "Downloads"

  const headerImage =
    typeof data.header?.overlay_image === "string"
      ? data.header.overlay_image
      : "/assets/images/download.jpeg"

  const features: FeatureItem[] = Array.isArray(data.feature_row)
    ? data.feature_row
    : []

  return (
    <>
      <PageHero
        title={title}
        description="Official software packages, CUPS filters, PPD archives, and Foomatic driver resources."
        image={headerImage}
      />

      <main className="min-h-screen bg-background text-foreground py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((item) => {
              const dirPath = getDirectoryPath(item.url)

              return (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col h-full rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-border/80 hover:bg-accent/50 card-glow"
                >
                  <div className="p-6 bg-muted border-b border-border flex items-center justify-center h-44">
                    <Image
                      src={getAssetPath(item.image_path)}
                      alt={item.alt}
                      width={140}
                      height={140}
                      className="max-h-28 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border/60 w-fit mb-3">
                      {dirPath}
                    </span>

                    <h3 className="text-lg font-semibold text-foreground mb-2 tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                      {item.title}
                    </h3>

                    {item.excerpt ? (
                      <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                        {item.excerpt}
                      </p>
                    ) : (
                      <div className="flex-1" />
                    )}

                    <div className="pt-4 border-t border-border/60 flex items-center justify-between text-sm font-medium text-blue-600 dark:text-blue-400">
                      <span>{item.btn_label ?? "Download"}</span>
                      <ExternalLink className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </main>
    </>
  )
}
