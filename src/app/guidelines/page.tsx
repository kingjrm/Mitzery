import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { DangoMark } from "@/components/ui/DangoMark";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description:
    "The cozy house rules keeping Mitzuki's Dango community welcoming, kind, and safely spooky.",
};

const RULES = [
  {
    num: "01",
    title: "Kindness first, always",
    body: "Everyone in the Dango community deserves to feel welcome. Playful banter is great; bullying, slurs, harassment, or dogpiling are never allowed.",
  },
  {
    num: "02",
    title: "Protect anonymity",
    body: "Mitztery Confession exists so people can share stories safely. Never try to dox, out, or pressure someone into revealing their identity.",
  },
  {
    num: "03",
    title: "No sensitive secrets or passwords",
    body: "Share spooky experiences, folklore, dreams, and strange memories — never passwords, financial details, or real names of unwilling people.",
  },
  {
    num: "04",
    title: "Keep it cozy-spooky",
    body: "Eerie encounters and chills belong here. Content promoting self-harm, violence, illegal acts, or extreme gore will be skipped and removed.",
  },
  {
    num: "05",
    title: "Respect the notice board",
    body: "Avoid flooding the confession box with duplicate submissions, bot scripts, or unrelated advertisements.",
  },
];

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen bg-washi text-sumi paper-grain-light">
      <header className="border-b border-paper-line bg-washi">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-light hover:text-crimson transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to hub
          </Link>
          <DangoMark className="h-7 w-7" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-matcha">
          House Rules · 団子の約束
        </p>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl text-sumi">
          Community Guidelines
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-light">
          Simple agreements that keep our late-night parlor warm, respectful,
          and fun for every lovely dango.
        </p>

        <ol className="mt-12 divide-y divide-paper-line border-y border-paper-line">
          {RULES.map((rule) => (
            <li key={rule.num} className="grid gap-3 py-8 sm:grid-cols-12">
              <span className="sm:col-span-2 font-mono text-xs text-crimson">
                {rule.num}
              </span>
              <div className="sm:col-span-10">
                <h2 className="font-display text-2xl text-sumi">{rule.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-light">
                  {rule.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12">
          <Link
            href="/#confession"
            className="inline-flex items-center bg-crimson px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi hover:bg-crimson-deep transition-colors"
          >
            Return to Mitztery Confession
          </Link>
        </div>
      </main>
    </div>
  );
}
