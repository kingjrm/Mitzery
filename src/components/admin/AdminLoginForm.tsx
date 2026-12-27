"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { DangoMark } from "@/components/ui/DangoMark";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error === "TOO_MANY_ATTEMPTS") {
          setError(
            "Too many sign-in attempts. Please wait 15 minutes before trying again."
          );
        } else {
          setError("Invalid credentials. This parlor is for the owner only.");
        }
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the authentication service. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-sumi px-5 py-16 paper-grain-dark">
      <div className="w-full max-w-md border border-ink-line bg-lacquer p-8 sm:p-10">
        <div className="flex items-center justify-between border-b border-ink-line pb-6">
          <div className="flex items-center gap-3">
            <DangoMark className="h-8 w-8" />
            <div>
              <p className="font-display text-xl text-washi leading-none">
                Owner Parlor
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
                @mitzuki.exe · Private Vault
              </p>
            </div>
          </div>
          <Lock className="h-4 w-4 text-amber-soft" />
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted-dark">
          Restricted entrance for the lantern keeper. No public accounts or
          registrations exist on this site.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 border border-crimson bg-crimson/15 px-3.5 py-3 text-xs text-sakura"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark"
            >
              Owner Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-ink-line bg-sumi px-3.5 py-3 text-sm text-washi focus:border-amber-soft focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-ink-line bg-sumi px-3.5 py-3 text-sm text-washi focus:border-amber-soft focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-crimson px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson-deep disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Unlocking...</span>
              </>
            ) : (
              <span>Unlock Parlor</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
