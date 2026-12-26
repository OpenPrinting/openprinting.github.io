import { PROJECTS_DIRECTORY } from "@/data/projects-directory";

export interface KeyMaintainer {
  name: string;
  github: string;
  role: string;
}

export interface EcosystemFaqItem {
  question: string;
  answer: string;
}

export const KEY_MAINTAINERS: KeyMaintainer[] = [
  {
    name: "Till Kamppeter",
    github: "tillkamppeter",
    role: "OpenPrinting lead, maintainer, and GSoC mentor",
  },
  {
    name: "Michael Sweet",
    github: "michaelrsweet",
    role: "CUPS and PAPPL author, OpenPrinting maintainer",
  },
  {
    name: "Alexander Pevzner",
    github: "alexpevzner",
    role: "OpenPrinting contributor and maintainer (e.g., ipp-usb, sane-airscan)",
  },
  {
    name: "Ayush Singh",
    github: "SinghCod3r",
    role: "OpenPrinting maintainer and system-config-printer contributor",
  },
  {
    name: "Zdenek Dohnal",
    github: "zdohnal",
    role: "OpenPrinting maintainer and Fedora/RHEL printing maintainer",
  },
 
  {
    name: "Carlos Nihelton",
    github: "CarlosNihelton",
    role: "OpenPrinting contributor and WSL Printer App maintainer",
  },
];

export const ECOSYSTEM_FAQS: EcosystemFaqItem[] = [
  {
    question: "Why aren't all OpenPrinting projects under github.com/OpenPrinting?",
    answer:
      "Many GSoC projects, language bindings, and prototypes remain in the contributor's own GitHub account, or are developed directly inside partner upstreams like KDE, GNOME, Mozilla, LibreOffice, Zephyr, or COSMIC.",
  },
  {
    question: "Does GSoC participation mean a project is officially owned by OpenPrinting?",
    answer:
      "No. GSoC year tags record historical program participation. Repository ownership is tracked separately as Official, Contributor-owned, External upstream, or Shared.",
  },
  {
    question: 'What does "To verify" or TBD mean?',
    answer:
      "We never guess repository URLs or ownership. Entries marked To verify or TBD are waiting for maintainer or contributor confirmation of their canonical repository.",
  },
  {
    question: "How do I pick a project and start contributing?",
    answer:
      "Start by filtering the directory above by Difficulty (Beginner) and Tech Stack (C, Go, Rust, Python, or Web). Read the project's Documentation link if available, check its Good first issues on GitHub, and introduce yourself in the OpenPrinting Telegram chat or the printing-architecture mailing list before opening a PR.",
  },
  {
    question: "What is the difference between CUPS, cups-filters, PAPPL, and CPDB?",
    answer:
      "CUPS is the core IPP printing server and spooler. libcupsfilters and cups-filters convert documents (PDF, images, PostScript) into raster formats printers understand. PAPPL is the framework for building modern driverless Printer Applications (replacing legacy PPD drivers). CPDB (Common Print Dialog Backends) decouples desktop app print dialogs (GTK, Qt, Mozilla, LibreOffice) from the underlying printing system.",
  },
  {
    question: "Do I need a physical printer to contribute?",
    answer:
      "No. Most OpenPrinting development can be tested without hardware: PAPPL includes a built-in virtual/test printer, go-mfp-test simulates MFPs, fuzzing runs via OSS-Fuzz harnesses, and CPDB/website/documentation work only needs a standard Linux or local dev environment.",
  },
  {
    question: "How do I know which repository to open an issue or PR against?",
    answer:
      "Check the project's Ownership badge in the directory: open PRs on OpenPrinting/* for Official projects, on the contributor's repository for Contributor-owned tools, and on the partner upstream (KDE, GNOME, Mozilla, LibreOffice, COSMIC) for External upstream integrations.",
  },
  {
    question: "How can I add or update a project in this directory?",
    answer:
      "Open a pull request against OpenPrinting/openprinting.github.io updating data/projects-directory.ts. Verify the repository URL, ownership tier, tech stack, and maintainer details first, and leave any unconfirmed fields as TBD.",
  },
  {
    question: "How are missing projects discovered and verified?",
    answer:
      "New entries are gathered from GSoC project ideas and final reports, GitHub searches (OpenPrinting, CUPS, PAPPL, CPDB), external upstreams (KDE, GNOME, Mozilla, LibreOffice, Zephyr, COSMIC), and OpenPrinting mailing lists. Before marking an entry as verified, we confirm the project name, contributor/maintainer, canonical repository URL, ownership tier, and current status.",
  },
];

export function getDirectoryGsocYears(): number[] {
  const years = new Set<number>();
  for (const project of PROJECTS_DIRECTORY) {
    for (const year of project.gsocYears ?? []) {
      years.add(year);
    }
  }
  return Array.from(years).sort((a, b) => a - b);
}
