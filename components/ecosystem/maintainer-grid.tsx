"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ExternalLink, Globe, Link2 } from "lucide-react";
import { GitHubIcon, LinkedInIcon, MastodonIcon } from "@/components/icons";
import { siteConfig } from "@/config/site.config";
import type { AuthorLink } from "@/data/authors";
import { KEY_MAINTAINERS } from "@/data/contributor-directory";
import { getAuthorImageSrc } from "@/lib/utils";

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function isSafeExternalUrl(href?: string): href is string {
  if (typeof href !== "string") return false;
  return /^https?:\/\//i.test(href.trim());
}

function MaintainerAvatar({
  name,
  image,
}: {
  name: string;
  image?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const trimmedImage = image?.trim();
  const isPlaceholder =
    !trimmedImage ||
    trimmedImage === "NA" ||
    trimmedImage === siteConfig.brand.authorPlaceholderPath;

  if (isPlaceholder || hasError) {
    return (
      <div
        role="img"
        aria-label={name}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border dark:border-neutral-700 bg-sky-500/10 dark:bg-sky-500/15 text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8] select-none"
      >
        <span aria-hidden="true">{getInitials(name)}</span>
      </div>
    );
  }

  return (
    <Image
      src={getAuthorImageSrc(trimmedImage)}
      alt={name}
      width={44}
      height={44}
      onError={() => setHasError(true)}
      className="h-11 w-11 shrink-0 rounded-full object-cover border border-border dark:border-neutral-700"
    />
  );
}

function renderLinkIcon(kind: AuthorLink["kind"]): ReactNode {
  switch (kind) {
    case "linkedin":
      return <LinkedInIcon className="w-4 h-4" />;
    case "website":
      return <Globe className="w-4 h-4" aria-hidden="true" />;
    case "mastodon":
      return <MastodonIcon className="w-4 h-4" />;
    default:
      return <Link2 className="w-4 h-4" aria-hidden="true" />;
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
          const socialLinks = (maintainer.links ?? []).filter((link) =>
            isSafeExternalUrl(link.href)
          );
          const hasGithubUrl = isSafeExternalUrl(maintainer.githubUrl);

          return (
            <div
              key={maintainer.key}
              className="flex h-full min-w-0 flex-col rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-5 transition-colors hover:border-foreground/25 dark:hover:border-neutral-700"
            >
              <div className="flex items-center gap-3 mb-3">
                <MaintainerAvatar
                  name={maintainer.name}
                  image={maintainer.image}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-foreground leading-snug truncate">
                    {maintainer.name}
                  </h3>
                  {hasGithubUrl ? (
                    <a
                      href={maintainer.githubUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${maintainer.name} (@${maintainer.github}) on GitHub (opens in a new tab)`}
                      className="inline-flex max-w-full items-center gap-1 rounded-sm text-sm text-[#0284C7] dark:text-[#38BDF8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03A9F4] focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span className="truncate">@{maintainer.github}</span>
                      <ExternalLink
                        className="w-3 h-3 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span className="block truncate text-sm text-muted-foreground">
                      @{maintainer.github}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                {maintainer.role}
              </p>

              {(hasGithubUrl || socialLinks.length > 0) && (
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/60 dark:border-neutral-800/80">
                  {hasGithubUrl && (
                    <a
                      href={maintainer.githubUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${maintainer.name} on GitHub (opens in a new tab)`}
                      title="GitHub"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-600 dark:text-neutral-300 transition-colors hover:bg-neutral-200/80 hover:text-neutral-950 dark:hover:bg-neutral-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03A9F4] focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <GitHubIcon className="w-4 h-4" />
                    </a>
                  )}
                  {socialLinks.map((link) => (
                    <a
                      key={`${link.label}-${link.href}`}
                      href={link.href.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${maintainer.name} on ${link.label} (opens in a new tab)`}
                      title={link.label}
                      className={`inline-flex items-center justify-center rounded-md p-1.5 text-slate-600 dark:text-neutral-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03A9F4] focus-visible:ring-offset-2 focus-visible:ring-offset-card ${getLinkHoverClass(link.kind)}`}
                    >
                      {renderLinkIcon(link.kind)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
