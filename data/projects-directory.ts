export type ProjectOwnership =
  | "official"
  | "contributor-owned"
  | "external-upstream"
  | "shared";

export type ProjectActivity = "active" | "archived" | "unknown";

export type VerificationStatus = "verified" | "needs-verification";

export interface DirectoryProject {
  name: string;
  description: string;
  ownership: ProjectOwnership;
  activity: ProjectActivity;
  verification: VerificationStatus;
  repository?: string;
  issuesUrl?: string;
  contributeUrl?: string;
  upstream?: string;
  maintainers?: string[];
  mentors?: string[];
  gsocYears?: number[];
  docsSlug?: string;
  techStack?: string[];
}

export const DIRECTORY_LAST_VERIFIED = "2026-12-25";

export const PROJECTS_DIRECTORY: DirectoryProject[] = [
  // Official OpenPrinting Projects
  {
    name: "CUPS",
    description:
      "The standards-based, open source printing system for Linux and Unix-like operating systems.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups",
    maintainers: ["OpenPrinting maintainers"],
    docsSlug: "00-cups",
    techStack: ["C", "IPP"],
  },
  {
    name: "cups-filters",
    description:
      "Filters, backends, and driverless printing components for CUPS.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups-filters",
    maintainers: ["OpenPrinting maintainers"],
    docsSlug: "01-cups-filters",
    techStack: ["C", "C++"],
  },
  {
    name: "PAPPL & Printer Applications",
    description:
      "Framework for developing IPP Everywhere / driverless Printer Applications.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/pappl",
    maintainers: ["OpenPrinting maintainers"],
    techStack: ["C", "IPP"],
  },
  {
    name: "CPDB (Common Print Dialog Backends)",
    description:
      "Backend infrastructure decoupling application print dialogs from printing systems.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cpdb-libs",
    maintainers: ["OpenPrinting maintainers"],
    docsSlug: "04-print-dialog",
    techStack: ["C", "D-Bus"],
  },
  {
    name: "system-config-printer",
    description:
      "GTK-based printer configuration and printer discovery tool.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/system-config-printer",
    maintainers: ["OpenPrinting contributors"],
    techStack: ["Python", "GTK"],
  },
  {
    name: "legacy-drivers",
    description:
      "Legacy printer-driver support and related compatibility components.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/legacy-drivers",
    maintainers: ["OpenPrinting contributors"],
    techStack: ["C", "PPD"],
  },
  {
    name: "go-mfp",
    description:
      "Go-based multifunction printer (MFP) and scanner-related tooling.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/go-mfp",
    maintainers: ["Mohammad Arman"],
    techStack: ["Go", "IPP"],
  },
  {
    name: "Braille Printer Application",
    description:
      "Printer Application providing driverless support for Braille embossers.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/braille-printer-app",
    maintainers: ["Arun Patwa"],
    mentors: ["Till Kamppeter"],
    gsocYears: [2024],
    techStack: ["C", "PAPPL"],
  },

  {
    name: "cups-rs",
    description: "Rust bindings for libcups.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups-rs",
    upstream: "CUPS / Rust",
    maintainers: ["Mintu Gogoi"],
    gsocYears: [2025],
    techStack: ["Rust", "C FFI"],
  },
  {
    name: "cpdb-rs (Rust CPDB Bindings)",
    description:
      "Rust language bindings for Common Print Dialog Backends (CPDB).",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cpdb-rs",
    upstream: "CPDB / Rust",
    maintainers: ["Titiksha Bansal"],
    gsocYears: [2025],
    techStack: ["Rust", "D-Bus"],
  },
  {
    name: "libpdfrip",
    description: "PDFio-based PDF rendering library.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/libpdfrip",
    upstream: "GTK / PDF",
    maintainers: ["Yash Raj Singh"],
    gsocYears: [2025],
    techStack: ["C", "PDFio"],
  },
  {
    name: "OpenPrinting-Image-Evaluation",
    description:
      "Image output evaluation for testing of print/scan job processing.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/OpenPrinting-Image-Evaluation",
    maintainers: ["Sanskar Yaduka"],
    gsocYears: [2025],
    techStack: ["Python", "OpenCV"],
  },
  {
    name: "pycups",
    description: "Python bindings for CUPS (python-cups upstream repo).",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/pycups",
    upstream: "CUPS / Python",
    maintainers: ["Soumyadeep Ghosh"],
    gsocYears: [2025],
    techStack: ["Python", "C"],
  },
  {
    name: "go-mfp-test",
    description:
      "Full-stack print testing framework using printer simulation and image comparison.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/go-mfp-test",
    maintainers: ["OpenPrinting maintainers"],
    techStack: ["Go", "Testing"],
  },
  {
    name: "cups-local & cups-sharing (CUPS 3.0)",
    description:
      "Local server (cups-local) and sharing server (cups-sharing) for CUPS 3.0.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups-local",
    maintainers: ["OpenPrinting maintainers"],
    techStack: ["C", "CUPS 3.0"],
  },
  {
    name: "libcups",
    description: "OpenPrinting CUPS 3.x Library Sources.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/libcups",
    techStack: ["C", "IPP"],
  },
  {
    name: "libcupsfilters",
    description: "Core filter library for converting documents to printer-ready formats.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/libcupsfilters",
    techStack: ["C", "C++"],
  },
  {
    name: "libppd",
    description: "PPD and classic CUPS driver support library.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/libppd",
    techStack: ["C", "PPD"],
  },
  {
    name: "cups-browsed",
    description: "Daemon for browsing and auto-configuring network printers.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups-browsed",
    techStack: ["C", "DNS-SD"],
  },
  {
    name: "ipp-usb",
    description: "HTTP reverse proxy backed by IPP-over-USB connection to device.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/ipp-usb",
    docsSlug: "03-ipp-usb",
    techStack: ["Go", "USB"],
  },
  {
    name: "goipp",
    description: "Pure Go implementation of the IPP core protocol (RFC 8010).",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/goipp",
    techStack: ["Go", "IPP"],
  },
  {
    name: "go-avahi",
    description: "Golang (cgo) binding for Avahi mDNS/DNS-SD discovery.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/go-avahi",
    techStack: ["Go", "cgo"],
  },
  {
    name: "fuzzing",
    description: "Work on fuzzing OpenPrinting projects for security and stability.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/fuzzing",
    techStack: ["C", "OSS-Fuzz"],
  },
  {
    name: "gutenprint-printer-app",
    description: "Gutenprint Printer Application.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/gutenprint-printer-app",
    techStack: ["C", "PAPPL"],
  },
  {
    name: "ghostscript-printer-app",
    description: "Ghostscript Printer Application.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/ghostscript-printer-app",
    techStack: ["C", "PAPPL"],
  },
  {
    name: "hplip-printer-app",
    description: "HPLIP Printer Application.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/hplip-printer-app",
    techStack: ["C", "PAPPL"],
  },
  {
    name: "ps-printer-app",
    description: "PostScript Printer Application.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/ps-printer-app",
    techStack: ["C", "PAPPL"],
  },
  {
    name: "pappl-retrofit",
    description: "PPD/Classic CUPS driver retro-fit Printer Application library.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/pappl-retrofit",
    techStack: ["C", "PAPPL"],
  },
  {
    name: "cpdb-backend-cups",
    description: "CUPS backend for the Common Print Dialog Backends (CPDB).",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cpdb-backend-cups",
    techStack: ["C", "D-Bus"],
  },
  {
    name: "cpdb-backend-file",
    description: "PDF file backend for the Common Print Dialog Backends (CPDB).",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cpdb-backend-file",
    techStack: ["C", "D-Bus"],
  },
  {
    name: "cpdb-backend-gcp",
    description: "Google Cloud Print backend for CPDB.",
    ownership: "official",
    activity: "archived",
    verification: "verified",
    repository: "OpenPrinting/cpdb-backend-gcp",
    techStack: ["C"],
  },
  {
    name: "foomatic-db & foomatic-db-engine",
    description: "OpenPrinting printer support database, XML data, and engine.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/foomatic-db-engine",
    docsSlug: "02-foomatic",
    techStack: ["Perl", "XML", "C"],
  },
  {
    name: "foomatic-db-webapp",
    description: "Web application for the OpenPrinting printer support database.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/foomatic-db-webapp",
    techStack: ["Python", "Web"],
  },
  {
    name: "cups-snap & snap-automation",
    description: "Complete CUPS printing stack in a snap and snap automation tools.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/cups-snap",
    techStack: ["Snap", "Shell"],
  },
  {
    name: "sane-ipp",
    description: "SANE IPP scanning support.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/sane-ipp",
    techStack: ["C", "IPP"],
  },
  {
    name: "sample-files",
    description: "Sample files for testing printing and document processing.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/sample-files",
    techStack: ["PDF", "Testing"],
  },
  {
    name: "splix & foo2zjs",
    description: "Drivers for SPL (Samsung/Xerox) and ZjStream printers.",
    ownership: "official",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/splix",
    techStack: ["C", "C++"],
  },
  // Contributor-Owned Projects
  {
    name: "Native Gutenprint Printer Application",
    description:
      "Native PAPPL-based Printer Application for Gutenprint photo and high-quality printers.",
    ownership: "contributor-owned",
    activity: "active",
    verification: "verified",
    repository: "Ankit3002/native-gutenprint-app",
    upstream: "Gutenprint / PAPPL",
    maintainers: ["Ankit Pal Singh"],
    mentors: ["Till Kamppeter"],
    gsocYears: [2024],
  },
  {
    name: "OSS-Fuzz / Fuzzing Work",
    description:
      "Fuzzing infrastructure and test harnesses for OpenPrinting components.",
    ownership: "contributor-owned",
    activity: "active",
    verification: "verified",
    repository: "pushinl/light-fuzz-gen",
    upstream: "OSS-Fuzz",
    maintainers: ["Zixuan Liu"],
    gsocYears: [2025],
  },
  {
    name: "CUPS/PAPPL on Zephyr",
    description:
      "Embedded printing support bringing CUPS and PAPPL to the Zephyr RTOS.",
    ownership: "contributor-owned",
    activity: "unknown",
    verification: "needs-verification",
    upstream: "Zephyr",
    maintainers: ["Hubert Guan"],
    gsocYears: [2025],
  },
  {
    name: "OpenPrinting Website Work",
    description:
      "Next.js redesign, search, and documentation improvements for the OpenPrinting website.",
    ownership: "contributor-owned",
    activity: "active",
    verification: "verified",
    repository: "OpenPrinting/openprinting.github.io",
    maintainers: ["Rudra Pratap Singh"],
    gsocYears: [2025],
  },

  // External Upstream Projects
  {
    name: "KDE Print Manager / CUPS 3.x",
    description:
      "CUPS 3.x integration and print manager improvements in KDE.",
    ownership: "external-upstream",
    activity: "active",
    verification: "needs-verification",
    issuesUrl: "https://bugs.kde.org",
    contributeUrl: "https://community.kde.org/Get_Involved",
    upstream: "KDE",
    maintainers: ["Tarun Srivastava"],
    gsocYears: [2025, 2026],
  },
  {
    name: "GNOME Control Center Printing",
    description:
      "Desktop printing integration and settings improvements in GNOME.",
    ownership: "external-upstream",
    activity: "active",
    verification: "needs-verification",
    issuesUrl: "https://gitlab.gnome.org/GNOME/gnome-control-center/-/issues",
    contributeUrl: "https://welcome.gnome.org/",
    upstream: "GNOME",
    maintainers: ["Kaushik Veeraraghavan"],
    gsocYears: [2025],
  },
  {
    name: "CPDB for Mozilla",
    description:
      "Common Print Dialog Backends integration for Mozilla applications.",
    ownership: "external-upstream",
    activity: "unknown",
    verification: "verified",
    repository: "kushagra20251/GSoC24",
    upstream: "Mozilla / CPDB",
    maintainers: ["Kushagra Sharma"],
    gsocYears: [2024],
  },
  {
    name: "CPDB for LibreOffice",
    description:
      "Common Print Dialog Backends integration for LibreOffice.",
    ownership: "external-upstream",
    activity: "unknown",
    verification: "needs-verification",
    upstream: "LibreOffice / CPDB",
    maintainers: ["Biswadeep Purkayastha"],
    gsocYears: [2024],
  },
  {
    name: "COSMIC Printing",
    description:
      "Linux desktop printing integration for the COSMIC desktop environment.",
    ownership: "external-upstream",
    activity: "active",
    verification: "needs-verification",
    issuesUrl: "https://github.com/pop-os/cosmic-epoch/issues",
    upstream: "COSMIC",
    gsocYears: [2026],
  },

  // Shared / Cross-Repository Work
  {
    name: "Full Print-System Testing Pipeline",
    description:
      "End-to-end testing and CI pipeline spanning OpenPrinting and contributor repositories.",
    ownership: "shared",
    activity: "active",
    verification: "needs-verification",
    upstream: "Testing / CI",
    gsocYears: [2026],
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
