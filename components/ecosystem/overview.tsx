import Link from "next/link";

export function EcosystemOverview() {
  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
          OpenPrinting Ecosystem &amp; Contributor Directory
        </h1>
        <p className="text-base text-muted-foreground max-w-3xl leading-relaxed">
          A directory of OpenPrinting repositories, contributor-maintained
          projects, and printing-related work in partner upstream projects.
        </p>
      </div>

      <section
        id="overview"
        className="scroll-mt-24 rounded-xl border border-border bg-card p-6 mb-10 space-y-4"
      >
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1.5">
            Why this directory exists
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            OpenPrinting is the Linux Foundation workgroup behind CUPS,{" "}
            <Link href="/driverless" className="text-[#03A9F4] hover:underline">
              driverless IPP Everywhere
            </Link>
            ,{" "}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">
              ipp-usb
            </code>
            , PAPPL Printer Applications, and Common Print Dialog Backends
            (CPDB). Searching only{" "}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">
              github.com/OpenPrinting/*
            </code>{" "}
            misses contributor-owned GSoC repositories and upstream printing
            work in KDE, GNOME, Mozilla, LibreOffice, Zephyr, and COSMIC.
          </p>
        </div>

        <div className="pt-3 border-t border-border">
          <h3 className="text-sm font-semibold text-foreground mb-1">
            How entries are tracked
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Repository ownership is tracked separately from historical GSoC
            participation, and unconfirmed repositories are marked{" "}
            <strong>TBD</strong> rather than guessed. For general onboarding,
            see{" "}
            <Link href="/about-us" className="text-[#03A9F4] hover:underline">
              About Us
            </Link>
            ,{" "}
            <Link href="/contribute" className="text-[#03A9F4] hover:underline">
              Contribute
            </Link>
            , or the{" "}
            <a
              href="https://t.me/+RizBbjXz4uU2ZWM1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#03A9F4] hover:underline"
            >
              Telegram chat
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
