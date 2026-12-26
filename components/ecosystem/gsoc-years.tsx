"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { getDirectoryGsocYears } from "@/data/ecosystem";
import { PROJECTS_DIRECTORY } from "@/data/projects-directory";

export function GsocYearProjects() {
  const gsocYears = [...getDirectoryGsocYears()].sort((a, b) => b - a);
  const [selectedYear, setSelectedYear] = useState<number | null>(
    gsocYears[0] ?? null
  );

  if (gsocYears.length === 0 || selectedYear === null) {
    return null;
  }

  const projectsForYear = PROJECTS_DIRECTORY.filter((p) =>
    p.gsocYears?.includes(selectedYear)
  );

  return (
    <section id="gsoc" className="scroll-mt-24 mt-14 mb-14 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-1.5 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#03A9F4]" />
            <span>GSoC Projects by Year</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Google Summer of Code projects linked to the OpenPrinting ecosystem.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {gsocYears.map((year) => {
            const isSelected = year === selectedYear;
            return (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors border ${
                  isSelected
                    ? "bg-[#03A9F4] text-white border-[#03A9F4]"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <h3 className="text-lg font-semibold text-foreground">
              GSoC {selectedYear}
            </h3>
            <span className="text-sm text-muted-foreground">
              {projectsForYear.length}{" "}
              {projectsForYear.length === 1 ? "project" : "projects"}
            </span>
          </div>
          <Link
            href={`/gsoc/${selectedYear}`}
            prefetch={false}
            className="text-xs font-medium text-[#03A9F4] hover:underline"
          >
            Full {selectedYear} page →
          </Link>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
          {projectsForYear.map((project) => (
            <li key={project.name} className="text-muted-foreground">
              <span className="font-medium text-foreground">
                {project.name}
              </span>
              {project.maintainers && project.maintainers.length > 0 && (
                <span className="text-sky-600 dark:text-sky-400">
                  {" "}
                  — {project.maintainers.join(", ")}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
