"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryImage, Mark } from "@/data/content";
import Thumbnail from "./Thumbnail";

/**
 * Opens a project's screenshots. The trigger is either the thumbnail (home
 * page cards: a button above the card's link, so it opens the gallery rather
 * than the project) or the project title (the All projects table). The
 * gallery is a native <dialog>: Esc or a click outside closes it, arrow keys
 * move between images.
 */
export default function ProjectGallery({
  title,
  image,
  mark,
  gallery,
  trigger = "thumbnail",
}: {
  trigger?: "thumbnail" | "title";
  title: string;
  image?: string;
  mark?: Mark;
  gallery: GalleryImage[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = gallery.length;
  const current = gallery[index];

  const open = () => {
    setIndex(0);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <>
      {trigger === "title" ? (
        <button
          type="button"
          onClick={open}
          aria-label={`${title}: view ${count} screenshots`}
          className="group cursor-zoom-in text-left font-medium hover:text-accent"
        >
          {title}
          <span className="label ml-2 align-[0.1em] tracking-normal text-muted group-hover:text-accent">
            {count} screenshots
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          aria-label={`View ${count} screenshots of ${title}`}
          className="relative z-10 block w-full cursor-zoom-in rounded-md"
        >
          <Thumbnail image={image} mark={mark} title={title} />
          <span
            aria-hidden="true"
            className="label absolute right-1.5 bottom-1.5 rounded bg-text/80 px-1.5 py-0.5 tracking-normal text-bg"
          >
            1/{count}
          </span>
        </button>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`${title} screenshots`}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[min(92vw,960px)] max-w-none overflow-hidden rounded-xl border border-border bg-bg p-0 text-text backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
          <p className="text-sm">
            <span className="font-medium">{title}</span>
            <span className="label ml-3 tabular-nums text-muted">
              {index + 1} of {count}
            </span>
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Close screenshots"
            className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-text"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className={`relative grid h-[min(68vh,640px)] place-items-center overflow-hidden bg-surface p-3 sm:p-6 ${count > 1 ? "px-14 sm:px-20" : ""}`}>
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            sizes="(min-width: 1024px) 912px, 92vw"
            className="h-auto max-h-[calc(min(68vh,640px)-1.5rem)] w-auto max-w-full rounded-md border border-border object-contain sm:max-h-[calc(min(68vh,640px)-3rem)]"
          />
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous screenshot"
                className="absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-bg text-lg text-text shadow-[0_4px_14px_-4px_rgb(0_0_0/0.35)] transition-colors hover:border-muted hover:text-accent left-2 sm:left-4"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next screenshot"
                className="absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-bg text-lg text-text shadow-[0_4px_14px_-4px_rgb(0_0_0/0.35)] transition-colors hover:border-muted hover:text-accent right-2 sm:right-4"
              >
                <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </div>

        <div className="border-t border-border px-4 py-3 sm:px-5">
          <p className="text-sm text-muted">{current.alt}</p>
        </div>
      </dialog>
    </>
  );
}
