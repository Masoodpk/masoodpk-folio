"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Text cut to a few lines with an ellipsis. When it is actually cut, the text
 * and a "Read more" button both open the full text, and "Show less" folds it
 * back.
 */
export default function ClampedText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (!open) setCut(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, text]);

  return (
    <div className={className}>
      <p
        ref={ref}
        onClick={() => cut && !open && setOpen(true)}
        className={`${open ? "" : "line-clamp-5"} ${cut && !open ? "cursor-pointer" : ""}`}
      >
        {text}
      </p>
      {(cut || open) && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="label mt-1.5 tracking-normal text-text underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
