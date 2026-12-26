import list from "../../../content/videos.json";

import { SITE_URL } from "@/lib/site";

/**
 * The support videos. The files in public/videos and the list in
 * content/videos.json are both written by videos/support/web.py, so neither is
 * edited by hand.
 */
type Entry = {
  number: number;
  name: string;
  title: string;
  about: string;
  seconds: number;
  /** YYYY-MM-DD. */
  made: string;
};

export type ArticleVideo = {
  name: string;
  src: string;
  cover: string;
  captions: string;
  /** "1:29", as shown. */
  length: string;
  /** "1 minute 29 seconds", as read out. */
  spoken: string;
};

const videos: Record<string, Entry> = list;

export function hasVideo(slug: string) {
  return slug in videos;
}

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

export function getVideo(slug: string): ArticleVideo {
  const { name, seconds } = videos[slug];
  const [minutes, rest] = [Math.floor(seconds / 60), seconds % 60];
  return {
    name,
    src: `/videos/${slug}.mp4`,
    cover: `/videos/${slug}.jpg`,
    captions: `/videos/${slug}.vtt`,
    length: `${minutes}:${String(rest).padStart(2, "0")}`,
    spoken: [minutes && count(minutes, "minute"), rest && count(rest, "second")]
      .filter(Boolean)
      .join(" "),
  };
}

/** The video as search engines want it described. */
export function videoSchema(slug: string) {
  const { title, about, seconds, made } = videos[slug];
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: title,
    description: about,
    thumbnailUrl: `${SITE_URL}/videos/${slug}.jpg`,
    contentUrl: `${SITE_URL}/videos/${slug}.mp4`,
    uploadDate: `${made}T00:00:00Z`,
    duration: `PT${Math.floor(seconds / 60)}M${seconds % 60}S`,
  };
}
