export interface EcosystemFaqItem {
  question: string;
  answer: string;
}

export const ECOSYSTEM_FAQS: EcosystemFaqItem[] = [
  {
    question: "Why aren't all projects under github.com/OpenPrinting?",
    answer:
      "Some GSoC projects and tools live in contributor accounts, while desktop integrations are developed directly inside upstream projects like KDE, GNOME, Mozilla, LibreOffice, and COSMIC.",
  },
  {
    question: "What is the difference between CUPS, cups-filters, PAPPL, and CPDB?",
    answer:
      "CUPS is the core IPP printing server. cups-filters converts documents into raster formats. PAPPL is the framework for driverless Printer Applications, and CPDB connects app print dialogs (GTK, Qt, Mozilla, LibreOffice) to printing backends.",
  },
  {
    question: "Do I need a physical printer to contribute?",
    answer:
      "No. PAPPL includes a virtual test printer, go-mfp-test simulates MFPs, and CPDB/website changes only need a standard dev environment.",
  },
  {
    question: "How do I start contributing or add a project?",
    answer:
      "Pick a project above, check its open issues, and say hello in the OpenPrinting Telegram chat or mailing list. To update this directory, open a PR modifying data/projects-directory.ts.",
  },
];
