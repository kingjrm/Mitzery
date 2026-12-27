"use client";

import { useEffect } from "react";
import { DangoMark } from "@/components/ui/DangoMark";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sumi px-6 text-center text-washi paper-grain-dark">
      <DangoMark className="h-12 w-12" withFrame />
      <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.24em] text-crimson">
        Lantern Flickered
      </p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl text-washi">
        Something went sideways.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-dark">
        We hit an unexpected snag loading this page. Try relighting the lantern
        below.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 bg-crimson px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson-deep"
      >
        Try Again
      </button>
    </div>
  );
}
