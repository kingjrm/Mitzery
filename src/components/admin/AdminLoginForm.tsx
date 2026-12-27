"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { ElectroCrest } from "@/components/ui/DangoMark";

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
          setError("Invalid credentials. This vault is for the owner only.");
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
    <div
      className="flex min-h-screen items-center justify-center bg-obsidian px-5 py-16"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(124, 58, 237, 0.28), transparent 72%)",
      }}
    >
      <div className="w-full max-w-md border-2 border-electro-bright bg-euthymia p-8 shadow-[14px_14px_0px_#7c3aed] sm:p-10">
        <div className="flex items-center justify-between border-b-2 border-electro-line pb-6">
          <div className="flex items-center gap-3">
            <ElectroCrest className="h-9 w-9 text-electro-glow" />
            <div>
              <p className="font-display text-2xl uppercase tracking-[0.04em] text-paper leading-none">
                OWNER VAULT
              </p>
              <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                MITZUKI // EXE
              </p>
            </div>
          </div>
          <Lock className="h-4 w-4 text-gold" />
        </div>

        <p className="mt-6 font-mono text-xs leading-relaxed text-ash">
          Restricted entrance for the lantern keeper. No public accounts or
          registrations exist on this archive.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 border-2 border-sakura bg-sakura/15 px-3.5 py-3 font-mono text-xs text-paper"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sakura-soft" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold"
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
              className="mt-2 w-full border-2 border-electro-line bg-obsidian px-3.5 py-3 font-mono text-sm text-paper focus:border-electro-bright focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold"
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
              className="mt-2 w-full border-2 border-electro-line bg-obsidian px-3.5 py-3 font-mono text-sm text-paper focus:border-electro-bright focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-paper bg-electro px-5 py-3.5 font-display text-lg uppercase tracking-[0.12em] text-paper transition-colors hover:bg-sakura disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>UNLOCKING...</span>
              </>
            ) : (
              <span>UNLOCK VAULT</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
