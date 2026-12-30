import Image from "next/image";
import type { ReactNode } from "react";
import { ExternalLink, Globe, Link2 } from "lucide-react";
import { GitHubIcon, LinkedInIcon, MastodonIcon } from "@/components/icons";
import type { AuthorLink } from "@/data/authors";
import { KEY_MAINTAINERS } from "@/data/contributor-directory";
import { getAuthorImageSrc } from "@/lib/utils";

function renderLinkIcon(kind: AuthorLink["kind"]): ReactNode {
  switch (kind) {
    case "linkedin":
      return <LinkedInIcon className="w-4 h-4" />;
    case "website":
      return <Globe className="w-4 h-4" />;
    case "mastodon":
      return <MastodonIcon className="w-4 h-4" />;
    default:
      return <Link2 className="w-4 h-4" />;
  }
}

function getLinkHoverClass(kind: AuthorLink["kind"]): string {
  switch (kind) {
    case "linkedin":
      return "hover:text-[#0A66C2] hover:bg-[#0A66C2]/10 dark:hover:text-[#5DA9F6] dark:hover:bg-[#0A66C2]/20";
    case "mastodon":
      return "hover:text-[#6364FF] hover:bg-[#6364FF]/10 dark:hover:text-[#8E8FFF] dark:hover:bg-[#6364FF]/20";
    case "website":
    default:
      return "hover:text-[#0284C7] hover:bg-sky-500/10 dark:hover:text-sky-400 dark:hover:bg-sky-500/20";
  }
}

export function MaintainerGrid() {
  return (
    <section id="maintainers" className="scroll-mt-24 mt-14 space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-1.5">
          Key Maintainers &amp; Mentors
        </h2>
        <p className="text-sm text-muted-foreground">
          Core maintainers and mentors across the OpenPrinting ecosystem.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {KEY_MAINTAINERS.map((maintainer) => {
          const socialLinks = (maintainer.links ?? []).filter(
            (link) => typeof link.href === "string" && link.href.trim() !== ""
          );

          return (
            <div
              key={maintainer.key}
              className="flex h-full min-w-0 flex-col rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-5 transition-colors hover:border-foreground/25 dark:hover:border-neutral-700"
            >
              <div className="flex items-center gap-3 mb-3">
                <Image
                  src={getAuthorImageSrc(maintainer.image)}
                  alt={maintainer.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover border border-border dark:border-neutral-700"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-foreground leading-snug truncate">
                    {maintainer.name}
                  </h3>
                  <a
                    href={maintainer.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 text-sm text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <span className="truncate">@{maintainer.github}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                {maintainer.role}
              </p>

              <div className="mt-auto flex items-center gap-1.5 pt-3 border-t border-border/60 dark:border-neutral-800/80">
                <a
                  href={maintainer.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${maintainer.name} on GitHub`}
                  title="GitHub"
                  className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-600 dark:text-neutral-300 transition-colors hover:bg-neutral-200/80 hover:text-neutral-950 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
                {socialLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${maintainer.name} on ${link.label}`}
                    title={link.label}
                    className={`inline-flex items-center justify-center rounded-md p-1.5 text-slate-600 dark:text-neutral-300 transition-colors ${getLinkHoverClass(link.kind)}`}
                  >
                    {renderLinkIcon(link.kind)}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
