import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { DangoMark } from "@/components/ui/DangoMark";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Mitzuki's hub protects visitor anonymity and keeps Mitztery Confession submissions private.",
};

export default function PrivacyPage() {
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
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-crimson">
          House Notes · 個人情報
        </p>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl text-sumi">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-muted-light">
          Plain-language promise for every visitor and lovely dango.
        </p>

        <div className="mt-12 space-y-10 border-t border-paper-line pt-10 text-[15px] leading-[1.8] text-sumi/90">
          <section>
            <h2 className="font-display text-2xl text-sumi">
              1. Truly anonymous story submissions
            </h2>
            <p className="mt-3 text-muted-light">
              You do not need an account, sign-in, or email address to submit a
              story through Mitztery Confession. We only store the anonymous
              codename you choose, the story you write, a randomly generated
              postmark code, and the date/time it arrived.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-sumi">
              2. No visitor IP addresses saved with stories
            </h2>
            <p className="mt-3 text-muted-light">
              To prevent spam and accidental flooding, our rate limiter briefly
              processes a one-way keyed cryptographic hash (HMAC) that expires
              automatically. Raw IP addresses are never written to story records
              and cannot be read by the site owner.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-sumi">
              3. Private owner-only access
            </h2>
            <p className="mt-3 text-muted-light">
              Submitted stories are stored in PostgreSQL and are never published
              automatically or returned through any public API endpoint. Only
              Mitzuki can read submissions through her private, authenticated
              dashboard.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-sumi">
              4. Temporary local draft saving
            </h2>
            <p className="mt-3 text-muted-light">
              While you are writing a confession, your draft is saved inside
              your own browser&rsquo;s <code>localStorage</code> so you do not
              lose your story if you refresh. It stays strictly on your device
              and is cleared automatically when you submit or click Clear form.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-sumi">
              5. Please leave sensitive info out
            </h2>
            <p className="mt-3 text-muted-light">
              Never submit passwords, phone numbers, home addresses, or another
              person&rsquo;s private identifying information inside a story.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
