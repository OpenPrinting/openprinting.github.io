import Image from "next/image"
import type { ReactNode } from "react"

import type { Sponsor } from "@/lib/sponsors"
import { cn, getAssetPath } from "@/lib/utils"

interface Props {
  sponsor: Sponsor
  /** Edge length in pixels of the square box the logo is fitted into. */
  height: number
  className?: string
}

/**
 * A sponsor's logo, with its dark-mode variant (another image, or the same one
 * inverted). Falls back to the sponsor's name when there is no logo.
 *
 * Most logos are roughly square rather than banners, so every logo gets the
 * same square box and is scaled to fit inside it, keeping its own aspect ratio.
 */
export default function SponsorLogo({ sponsor, height, className }: Props) {
  if (!sponsor.logo) {
    return (
      <span
        className={cn("font-semibold text-foreground", className)}
        style={{ fontSize: Math.max(14, Math.round(height * 0.45)) }}
      >
        {sponsor.name}
      </span>
    )
  }

  // width/height 0 + CSS lets the image fill the box with object-contain;
  // images are unoptimized in this static export anyway.
  const common = "h-full w-full object-contain"
  const box = (children: ReactNode) => (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: height, height }}
    >
      {children}
    </span>
  )

  if (sponsor.logoDark) {
    return box(
      <>
        <Image
          src={getAssetPath(sponsor.logo)}
          alt={sponsor.name}
          width={0}
          height={0}
          className={cn(common, "dark:hidden")}
        />
        <Image
          src={getAssetPath(sponsor.logoDark)}
          alt={sponsor.name}
          width={0}
          height={0}
          className={cn(common, "hidden dark:block")}
        />
      </>,
    )
  }

  return box(
    <Image
      src={getAssetPath(sponsor.logo)}
      alt={sponsor.name}
      width={0}
      height={0}
      className={cn(common, sponsor.invertInDark && "dark:brightness-0 dark:invert")}
    />,
  )
}
