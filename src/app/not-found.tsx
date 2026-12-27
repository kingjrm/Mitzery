import Link from "next/link";
import { DangoMark } from "@/components/ui/DangoMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sumi px-6 text-center text-washi paper-grain-dark">
      <DangoMark className="h-12 w-12" withFrame />
      <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.26em] text-crimson">
        404 · Lost in the mist
      </p>
      <h1 className="mt-3 font-display text-5xl sm:text-6xl text-washi">
        Wrong turn, <span className="italic text-amber-soft">lovely dango.</span>
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-dark">
        This corridor does not lead anywhere tonight. Let&rsquo;s head back to
        the lantern before the hallway gets any quieter.
      </p>
      <Link
        href="/"
        className="mt-9 bg-crimson px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson-deep"
      >
        Back to the Lantern
      </Link>
    </div>
  );
}
