import { DangoMark } from "@/components/ui/DangoMark";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sumi text-washi paper-grain-dark">
      <DangoMark className="h-10 w-10 animate-pulse" withFrame />
      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-amber-soft">
        Lighting the lantern...
      </p>
    </div>
  );
}
