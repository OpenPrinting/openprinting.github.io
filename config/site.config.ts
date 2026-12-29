type NavigationItem = {
  name: string;
  href: string;
};

type FooterLinkSection = {
  title: string;
  links: NavigationItem[];
};

export interface SiteConfig {
  repo: {
    owner: string;
    name: string;
    slug: `${string}/${string}`;
    organizationUrl: string;
  };
  brand: {
    name: string;
    author: string;
    title: string;
    tagline: string;
    organization: string;
    description: string;
    logoPath: string;
    defaultOgImagePath: string;
    heroTexturePath: string;
    authorPlaceholderPath: string;
  };
  urls: {
    canonicalOrigin: string;
    basePath: string;
    assetPrefix: string;
    rssPath: string;
    rssGuidOrigin: string;
  };
  destinations: {
    github: string;
    support: string;
    cups: string;
    drivers: string;
    legacyPrinters: string;
    monthlyCallMinutes: string;
    printerWorkingGroup: string;
    linuxFoundationGsocWiki: string;
    mailingList: string;
    mastodon: string;
    linkedin: string;
    openCollective: string;
  };
  navigation: {
    primary: NavigationItem[];
    secondary: NavigationItem[];
    footer: FooterLinkSection[];
  };
  discussion: {
    repo: `${string}/${string}`;
    repoId: string;
    category: string;
    categoryId: string;
    term: string;
  };
}

const repoOwner = "OpenPrinting";
const repoName = "openprinting.github.io";
const repoSlug = `${repoOwner}/${repoName}` as const;
const canonicalOrigin =
  process.env.NEXT_PUBLIC_BASE_URL || "https://openprinting.org";
// The organization Pages site is served at the custom domain's root,
// so basePath must be empty. `??` (not `||`) so an explicit empty
// override is honored; set NEXT_PUBLIC_BASE_PATH only for project-subpath previews.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const assetPrefix = basePath ? `${basePath}/` : "";
const supportUrl = "https://github.com/OpenPrinting/cups/discussions/categories/q-a";

export const siteConfig: SiteConfig = {
  repo: {
    owner: repoOwner,
    name: repoName,
    slug: repoSlug,
    organizationUrl: "https://github.com/OpenPrinting",
  },
  brand: {
    name: "OpenPrinting",
    author: "OpenPrinting Team",
    title: "OpenPrinting - OpenPrinting",
    tagline: "Making Printing Just Work!",
    organization: "Linux Foundation",
    description:
      "OpenPrinting is dedicated to providing open-source printing solutions for Linux, Unix, and other operating systems. Explore drivers, tools, and resources to enhance your printing experience.",
    logoPath: "/openprinting.png",
    defaultOgImagePath: "/OpenPrintingBox.png",
    heroTexturePath: "/rotation_pantone.jpg",
    authorPlaceholderPath: "/authors/placeholder.jpg",
  },
  urls: {
    canonicalOrigin,
    basePath,
    assetPrefix,
    rssPath: "/feed.xml",
    // Keep published RSS identities stable across domain changes and previews.
    rssGuidOrigin: "https://openprinting.github.io",
  },
  destinations: {
    github: "https://github.com/OpenPrinting",
    support: supportUrl,
    cups: "https://openprinting.org/cups/",
    drivers: "https://openprinting.org/drivers",
    legacyPrinters: "https://openprinting.org/printers",
    monthlyCallMinutes: "http://ftp.pwg.org/pub/pwg/liaison/openprinting/minutes/",
    printerWorkingGroup: "https://www.pwg.org/ipp/",
    linuxFoundationGsocWiki: "https://wiki.linuxfoundation.org/gsoc/",
    mailingList: "mailto:printing-architecture@lists.linux-foundation.org",
    mastodon: "https://ubuntu.social/tags/OpenPrinting",
    linkedin: "https://www.linkedin.com/company/openprinting/posts/",
    openCollective: "https://opencollective.com/openprinting",
  },
  navigation: {
    primary: [
      { name: "About Us", href: "/about-us" },
      { name: "News and Events", href: "/news" },
      { name: "Projects", href: "/projects" },
      { name: "Downloads", href: "/downloads" },
      { name: "Documentation", href: "/documentation" },
    ],
    secondary: [
      { name: "Upcoming Technologies", href: "/upcoming-technologies" },
      { name: "Driverless Printing", href: "/driverless" },
      { name: "Printers", href: "/foomatic/printers" },
      { name: "Printer Drivers", href: "/foomatic/drivers" },
      { name: "Legacy Printers under Windows", href: "/wsl-printer-app" },
      { name: "Contact Us", href: "/contact" },
      { name: "Donations", href: "/donations" },
    ],
    footer: [
      {
        title: "Quick Links",
        links: [
          { name: "About Us", href: "/about-us" },
          { name: "Projects", href: "/projects" },
          { name: "News and Events", href: "/news" },
          { name: "Downloads", href: "/downloads" },
          { name: "Documentation", href: "/documentation" },
        ],
      },
      {
        title: "Community",
        links: [
          { name: "Get Help", href: supportUrl },
          { name: "GitHub", href: "https://github.com/OpenPrinting" },
          { name: "Google Summer of Code", href: "/gsoc" },
          { name: "Google Season of Docs", href: "/gsod" },
          { name: "Contribute", href: "/contribute" },
          { name: "Sponsors", href: "/sponsors" },
          { name: "Opportunity Open Source", href: "/opportunity-open-source" },
          { name: "This Website's Hall of Fame", href: "/hall-of-fame" },
        ],
      },
      {
        title: "Resources",
        links: [
          { name: "CUPS", href: "https://openprinting.org/cups/" },
          { name: "Printer Database", href: "/printers" },
          { name: "Printer Working Group", href: "https://www.pwg.org/ipp/" },
        ],
      },
    ],
  },
  discussion: {
    repo: repoSlug,
    // Node IDs for OpenPrinting/openprinting.github.io. The repo currently has
    // no dedicated "Blog Comments" discussion category, so comments map to
    // "General". A maintainer may create an Announcements-type "Blog Comments"
    // category and update categoryId here (see migration report).
    repoId: "MDEwOlJlcG9zaXRvcnk2MzgyODkxMA==",
    category: "General",
    categoryId: "MDE4OkRpc2N1c3Npb25DYXRlZ29yeTMyMDg1ODU5",
    term: "Welcome to OpenPrinting Blog",
  },
};
