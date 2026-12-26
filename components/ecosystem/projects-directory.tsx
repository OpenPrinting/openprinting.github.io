"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, GitBranch, Users, AlertCircle, Search } from "lucide-react";
import {
  DIRECTORY_LAST_VERIFIED,
  PROJECTS_DIRECTORY,
  type DirectoryProject,
  type ProjectOwnership,
} from "@/data/projects-directory";

const OWNERSHIP_SECTIONS: {
  key: ProjectOwnership;
  title: string;
  subtitle: string;
  badgeLabel: string;
  badgeClass: string;
}[] = [
  {
    key: "official",
    title: "Official OpenPrinting Projects",
    subtitle:
      "Hosted under the official OpenPrinting GitHub organization and maintained as core ecosystem components.",
    badgeLabel: "Official",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "contributor-owned",
    title: "Contributor-Owned Projects",
    subtitle:
      "Maintained in individual contributor repositories—including GSoC work, prototypes, language bindings, and tools.",
    badgeLabel: "Contributor-owned",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    key: "external-upstream",
    title: "External Upstream Projects",
    subtitle:
      "OpenPrinting-related printing and CPDB integrations developed directly inside partner upstream projects (KDE, GNOME, Mozilla, LibreOffice, COSMIC).",
    badgeLabel: "External upstream",
    badgeClass:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    key: "shared",
    title: "Shared / Cross-Repository Work",
    subtitle:
      "Initiatives spanning both OpenPrinting and contributor or upstream repositories.",
    badgeLabel: "Shared",
    badgeClass:
      "border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300",
  },
];

function ProjectCard({
  project,
  badgeLabel,
  badgeClass,
}: {
  project: DirectoryProject;
  badgeLabel: string;
  badgeClass: string;
}) {
  const repo = project.repository;
  const repoHref = repo
    ? repo.startsWith("http://") || repo.startsWith("https://")
      ? repo
      : `https://github.com/${repo}`
    : null;
  const ghRepo =
    repo && !repo.includes("*") && !repo.startsWith("http") ? repo : null;
  const issuesHref =
    project.issuesUrl ??
    (ghRepo && project.verification === "verified"
      ? `https://github.com/${ghRepo}/issues`
      : null);
  const goodFirstHref =
    ghRepo && project.verification === "verified"
      ? `https://github.com/${ghRepo}/issues?q=is%3Aopen+label%3A%22good+first+issue%22`
      : null;

  return (
    <div className="rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-5 transition-colors hover:border-foreground/25 dark:hover:border-neutral-700">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
        <h3 className="text-lg font-semibold text-foreground">
          {project.docsSlug ? (
            <Link
              href={`/projects/${project.docsSlug}`}
              prefetch={false}
              className="text-[#03A9F4] hover:underline"
            >
              {project.name}
            </Link>
          ) : (
            project.name
          )}
        </h3>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
          >
            {badgeLabel}
          </span>
          {project.activity === "archived" && (
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              Archived
            </span>
          )}
          {project.verification === "needs-verification" && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              title="Repository URL or ownership details need verification"
            >
              <AlertCircle className="w-3 h-3" />
              To verify
            </span>
          )}
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
        {project.description}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        {repoHref ? (
          <a
            href={repoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#03A9F4] hover:underline"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>{project.repository}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Repository: TBD</span>
          </span>
        )}

        {issuesHref && (
          <a
            href={issuesHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#03A9F4] hover:underline"
          >
            Issues
          </a>
        )}
        {goodFirstHref && (
          <a
            href={goodFirstHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#03A9F4] hover:underline"
          >
            Good first issues
          </a>
        )}
        {project.contributeUrl && (
          <a
            href={project.contributeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#03A9F4] hover:underline"
          >
            Contribute guide
          </a>
        )}

        {project.maintainers && project.maintainers.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{project.maintainers.join(", ")}</span>
          </span>
        )}

        {project.mentors && project.mentors.length > 0 && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <span>Mentor: {project.mentors.join(", ")}</span>
          </span>
        )}

        {project.upstream && (
          <span className="rounded bg-muted px-2 py-0.5 font-medium">
            {project.upstream}
          </span>
        )}

        {project.docsSlug && (
          <Link
            href={`/projects/${project.docsSlug}`}
            prefetch={false}
            className="inline-flex items-center gap-1 text-[#03A9F4] font-medium hover:underline"
          >
            <span>Documentation →</span>
          </Link>
        )}

        {project.gsocYears &&
          project.gsocYears.map((year) => (
            <Link
              key={year}
              href={`/gsoc/${year}`}
              prefetch={false}
              className="rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 font-medium hover:underline"
            >
              GSoC {year}
            </Link>
          ))}
        {project.techStack && project.techStack.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 w-full mt-1">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectsDirectory() {
  const [query, setQuery] = useState("");
  const [ownershipFilter, setOwnershipFilter] = useState<ProjectOwnership | "all">("all");

  const q = query.trim().toLowerCase();
  const filteredProjects = PROJECTS_DIRECTORY.filter((p) => {
    if (ownershipFilter !== "all" && p.ownership !== ownershipFilter) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.repository?.toLowerCase().includes(q) ?? false) ||
      (p.techStack?.some((t) => t.toLowerCase().includes(q)) ?? false) ||
      (p.maintainers?.some((m) => m.toLowerCase().includes(q)) ?? false)
    );
  });

  return (
    <section id="directory" className="scroll-mt-24 mt-12 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-3">
          Project &amp; Contributor Directory
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          OpenPrinting work spans official{" "}
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
            OpenPrinting/*
          </code>{" "}
          repositories, contributor-maintained projects, and external upstream
          integrations. Historical GSoC participation is noted separately from
          current repository ownership.
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Last verified: {DIRECTORY_LAST_VERIFIED} · Maintained manually via
          pull requests to{" "}
          <code className="bg-muted px-1 py-0.5 rounded">
            data/projects-directory.ts
          </code>
          .
        </p>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by project, tech stack (C, Rust, Go, Python), or maintainer..."
            className="w-full rounded-lg border border-border bg-background dark:bg-neutral-900/70 pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#03A9F4]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-muted-foreground mr-1">Ownership:</span>
          {(["all", "official", "contributor-owned", "external-upstream", "shared"] as const).map(
            (tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setOwnershipFilter(tier)}
                className={`rounded-full px-2.5 py-1 font-medium border transition-colors ${
                  ownershipFilter === tier
                    ? "bg-[#03A9F4] text-white border-[#03A9F4]"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {tier === "all" ? "All" : tier}
              </button>
            )
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/60">
          <span>
            Showing {filteredProjects.length} of {PROJECTS_DIRECTORY.length} projects
          </span>
          {(query || ownershipFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOwnershipFilter("all");
              }}
              className="text-[#03A9F4] font-medium hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-8 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            No projects match your current search or filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOwnershipFilter("all");
            }}
            className="text-sm text-[#03A9F4] font-medium hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        OWNERSHIP_SECTIONS.map((section) => {
          const items = filteredProjects.filter(
            (p) => p.ownership === section.key
          );
          if (items.length === 0) return null;

          return (
            <div key={section.key} className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-foreground">
                  {section.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {section.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((project) => (
                  <ProjectCard
                    key={project.name}
                    project={project}
                    badgeLabel={section.badgeLabel}
                    badgeClass={section.badgeClass}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
