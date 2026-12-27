"use client";

import { useEffect } from "react";
import { ElectroCrest } from "@/components/ui/DangoMark";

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
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-paper">
      <ElectroCrest className="h-14 w-14 text-sakura-soft" />
      <p className="mt-7 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-sakura-soft">
        SIGNAL INTERRUPTED
      </p>
      <h1 className="mt-3 font-display text-5xl uppercase text-paper">
        SOMETHING FLICKERED
      </h1>
      <p className="mt-4 max-w-md font-mono text-xs leading-relaxed text-ash">
        We hit an unexpected snag loading this page. Try relighting the Electro
        crest below.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 border-2 border-paper bg-electro px-7 py-3.5 font-display text-lg uppercase tracking-[0.1em] text-paper shadow-[8px_8px_0px_#e5b85a]"
      >
        Try Again
      </button>
    </div>
  );
}
