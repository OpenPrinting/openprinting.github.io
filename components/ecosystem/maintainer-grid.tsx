import { Users, ExternalLink } from "lucide-react";
import { KEY_MAINTAINERS } from "@/data/ecosystem";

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {KEY_MAINTAINERS.map((maintainer) => (
          <div
            key={maintainer.github}
            className="rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60 p-5 transition-colors hover:border-foreground/25 dark:hover:border-neutral-700"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <h3 className="font-semibold text-foreground flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#03A9F4]" />
                {maintainer.name}
              </h3>
              <a
                href={`https://github.com/${maintainer.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[#03A9F4] hover:underline"
              >
                @{maintainer.github}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {maintainer.role}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
