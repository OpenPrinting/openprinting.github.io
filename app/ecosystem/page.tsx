import { EcosystemOverview } from "@/components/ecosystem/overview";
import { MaintainerGrid } from "@/components/ecosystem/maintainer-grid";
import { GsocYearProjects } from "@/components/ecosystem/gsoc-years";
import { ProjectsDirectory } from "@/components/ecosystem/projects-directory";
import { EcosystemFaq } from "@/components/ecosystem/faq";

export default function EcosystemPage() {
  return (
    <main className="min-h-screen bg-background text-foreground pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <EcosystemOverview />
        <MaintainerGrid />
        <GsocYearProjects />
        <ProjectsDirectory />
        <EcosystemFaq />
      </div>
    </main>
  );
}
