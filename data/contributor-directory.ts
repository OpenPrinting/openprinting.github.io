import authors, { type AuthorLink } from "@/data/authors";

export interface KeyMaintainer {
  key: string;
  name: string;
  github: string;
  githubUrl: string;
  role: string;
  image?: string;
  location?: string;
  email?: string;
  links?: AuthorLink[];
}

function getGithubHandle(githubUrl?: string): string {
  if (!githubUrl) return "";
  return githubUrl.replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "");
}

export const KEY_MAINTAINERS: KeyMaintainer[] = authors
  .filter((author) => author.isKeyMaintainer && author.github)
  .map((author) => ({
    key: author.key,
    name: author.name,
    github: getGithubHandle(author.github),
    githubUrl: author.github!,
    role: author.maintainerRole ?? author.role ?? "OpenPrinting maintainer",
    image: author.image,
    location: author.location,
    email: author.email,
    links: author.links,
  }));
