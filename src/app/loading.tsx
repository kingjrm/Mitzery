import { ElectroCrest } from "@/components/ui/DangoMark";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian text-paper">
      <ElectroCrest className="h-12 w-12 text-electro-glow animate-pulse" />
      <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-gold">
        CHANNELING ELECTRO...
      </p>
    </div>
  );
}
