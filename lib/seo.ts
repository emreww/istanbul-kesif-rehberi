import type { Metadata } from 'next'

export const SITE_NAME = 'İstanbul Keşif Rehberi'

const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: SITE_NAME }

/** Sayfaya özgü başlık, canonical ve paylaşım kartı. `index: false` kişisel sayfalar içindir. */
export function pageMetadata({
  title,
  description,
  path,
  index = true,
  image,
}: {
  title: string
  description: string
  path: string
  index?: boolean
  image?: string | null
}): Metadata {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
  const images = image ? [{ url: image, alt: title }] : [OG_IMAGE]
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: { type: 'website', locale: 'tr_TR', siteName: SITE_NAME, title: fullTitle, description, url: path, images },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: images.map((i) => i.url) },
  }
}
