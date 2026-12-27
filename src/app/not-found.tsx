import Link from "next/link";
import { ElectroCrest } from "@/components/ui/DangoMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-paper">
      <ElectroCrest className="h-14 w-14 text-electro-glow" />
      <p className="mt-7 font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
        404 // LOST IN EUTHYMIA
      </p>
      <h1 className="mt-3 font-display text-6xl sm:text-7xl uppercase text-paper">
        WRONG <span className="text-electro-bright">CORRIDOR</span>
      </h1>
      <p className="mt-4 max-w-md font-mono text-xs leading-relaxed text-ash">
        This path does not lead anywhere tonight. Step back through the torii
        gate before the lightning strikes.
      </p>
      <Link
        href="/"
        className="mt-8 border-2 border-paper bg-electro px-7 py-3.5 font-display text-lg uppercase tracking-[0.1em] text-paper shadow-[8px_8px_0px_#e5b85a] hover:-translate-y-1 transition-transform"
      >
        Return to Shrine
      </Link>
    </div>
  );
}
