import Link from "next/link";
import { siteConfig } from "@/config/site.config";

export function EcosystemOverview() {
  return (
    <div className="mb-10 space-y-4">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
          OpenPrinting Ecosystem &amp; Contributor Directory
        </h1>
        <p className="text-base text-muted-foreground max-w-2xl">
          Repositories, maintainers, and upstream printing integrations across OpenPrinting.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <a
          href="https://t.me/+RizBbjXz4uU2ZWM1"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#03A9F4] hover:underline"
        >
          Telegram Chat
        </a>
        <Link href="/contribute" prefetch={false} className="text-[#03A9F4] hover:underline">
          Contribute
        </Link>
        <Link href="/about-us" prefetch={false} className="text-[#03A9F4] hover:underline">
          About Us
        </Link>
        <a
          href={siteConfig.destinations.github}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#03A9F4] hover:underline"
        >
          GitHub
        </a>
      </div>
    </div>
  );
}
