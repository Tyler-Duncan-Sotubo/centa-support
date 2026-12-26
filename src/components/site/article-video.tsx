"use client";

import { useState } from "react";

import type { ArticleVideo as Video } from "@/lib/content";

import { PlayIcon } from "../Icons";

/** Started from the click itself, because phones only allow sound straight after a tap. */
function begin(video: HTMLVideoElement | null) {
  video?.focus({ preventScroll: true });
  // If the browser still says no, the player's own play button is there.
  video?.play().catch(() => {});
}

/**
 * The article's video, behind its cover. It only downloads once someone
 * presses play, and the cover comes back when it ends.
 */
export function ArticleVideo({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="mt-8">
      <div className="relative aspect-video overflow-hidden rounded-[20px] border border-line-soft bg-ink">
        {playing ? (
          <video
            ref={begin}
            src={video.src}
            controls
            playsInline
            aria-label={video.name}
            onEnded={() => setPlaying(false)}
            className="size-full"
          >
            <track kind="captions" src={video.captions} srcLang="en" label="English" />
          </video>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Watch “${video.name}”, ${video.spoken}`}
            className="group block size-full cursor-pointer -outline-offset-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized, and drawn for this spot */}
            <img
              src={video.cover}
              alt=""
              width={1280}
              height={720}
              className="size-full object-cover"
            />
            <span
              aria-hidden
              className="absolute bottom-[8%] left-[5.5%] flex items-center gap-2.5 rounded-full bg-primary py-2.5 pl-4 pr-5 text-[16px] font-semibold text-white transition-colors group-hover:bg-primary-hover max-sm:py-1.5 max-sm:pl-3 max-sm:pr-4 max-sm:text-[14px]"
            >
              <PlayIcon size={16} />
              Watch
              <span className="font-medium tabular-nums text-white/85">{video.length}</span>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
