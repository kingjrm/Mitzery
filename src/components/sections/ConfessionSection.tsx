"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Eraser,
  ExternalLink,
  Loader2,
  Lock,
  Send,
} from "lucide-react";
import { WaxSeal } from "@/components/ui/DangoMark";
import { MAX_CODENAME_LENGTH, MIN_STORY_LENGTH } from "@/lib/constants";

const DRAFT_KEY = "mitztery_confession_draft_v2";

interface ConfessionSectionProps {
  submissionsEnabled: boolean;
  submissionsPausedMessage: string;
  maxStoryLength: number;
  originalFormUrl: string;
}

type Phase = "writing" | "submitting" | "folding" | "sealed" | "dropped" | "done";

export function ConfessionSection({
  submissionsEnabled,
  submissionsPausedMessage,
  maxStoryLength,
  originalFormUrl,
}: ConfessionSectionProps) {
  const prefersReduced = useReducedMotion();
  const [codename, setCodename] = useState("");
  const [story, setStory] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const startedAtRef = useRef<number>(Date.now());
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    codename?: string;
    story?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("writing");
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(3);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const [resetAt, setResetAt] = useState<string | null>(null);

  // Restore local draft & fetch anonymous remaining daily quota
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { codename?: string; story?: string };
        if (typeof parsed.codename === "string") setCodename(parsed.codename);
        if (typeof parsed.story === "string") setStory(parsed.story);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
      startedAtRef.current = Date.now();
    }

    fetch("/api/stories", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            dailyLimit?: number;
            remainingToday?: number;
            resetAt?: string | null;
          } | null
        ) => {
          if (!data) return;
          if (typeof data.dailyLimit === "number") setDailyLimit(data.dailyLimit);
          if (typeof data.remainingToday === "number")
            setRemainingToday(data.remainingToday);
          setResetAt(data.resetAt ?? null);
        }
      )
      .catch(() => undefined);
  }, []);

  // Auto-save draft locally
  useEffect(() => {
    if (!hydrated || phase === "done") return;
    const handle = window.setTimeout(() => {
      try {
        if (!codename && !story) {
          window.localStorage.removeItem(DRAFT_KEY);
          setDraftSavedAt(null);
          return;
        }
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ codename, story })
        );
        setDraftSavedAt(
          new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          })
        );
      } catch {
        // ignore
      }
    }, 400);
    return () => window.clearTimeout(handle);
  }, [codename, story, hydrated, phase]);

  function clearForm() {
    setCodename("");
    setStory("");
    setFieldErrors({});
    setServerError(null);
    setDraftSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  }

  function validateClient(): boolean {
    const next: { codename?: string; story?: string } = {};
    const c = codename.trim();
    const s = story.trim();

    if (!c) next.codename = "Please enter an anonymous codename.";
    else if (c.length > MAX_CODENAME_LENGTH)
      next.codename = `Keep codename under ${MAX_CODENAME_LENGTH} characters.`;

    if (!s) next.story = "Please share your story before sealing.";
    else if (s.length < MIN_STORY_LENGTH)
      next.story = `Share at least ${MIN_STORY_LENGTH} characters.`;
    else if (s.length > maxStoryLength)
      next.story = `Keep story within ${maxStoryLength.toLocaleString()} characters.`;

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!submissionsEnabled || phase !== "writing") return;
    setServerError(null);
    if (!validateClient()) return;

    setPhase("submitting");
    try {
      const response = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codename: codename.trim(),
          story: story.trim(),
          website,
          startedAt: startedAtRef.current,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceCode?: string;
        error?: string;
        code?: string;
        dailyLimit?: number;
        remainingToday?: number;
        resetAt?: string | null;
      };

      if (typeof data.dailyLimit === "number") setDailyLimit(data.dailyLimit);
      if (typeof data.remainingToday === "number")
        setRemainingToday(data.remainingToday);
      if (data.resetAt !== undefined) setResetAt(data.resetAt);

      if (!response.ok || !data.ok) {
        setPhase("writing");
        setServerError(
          data.error || "Could not seal your confession right now. Try again."
        );
        return;
      }

      setReferenceCode(data.referenceCode || "MTZ-SEALED");
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      setDraftSavedAt(null);

      if (prefersReduced) {
        setPhase("done");
        return;
      }

      setPhase("folding");
      window.setTimeout(() => setPhase("sealed"), 620);
      window.setTimeout(() => setPhase("dropped"), 1350);
      window.setTimeout(() => setPhase("done"), 2150);
    } catch {
      setPhase("writing");
      setServerError("Connection lost. Check your internet and try again.");
    }
  }

  function writeAnother() {
    setCodename("");
    setStory("");
    setWebsite("");
    setFieldErrors({});
    setServerError(null);
    setReferenceCode(null);
    startedAtRef.current = Date.now();
    setPhase("writing");
  }

  const storyCount = story.length;
  const isAnimating =
    phase === "folding" || phase === "sealed" || phase === "dropped";

  return (
    <section
      id="confession"
      className="relative overflow-hidden border-b-2 border-obsidian bg-euthymia py-24 text-paper lg:py-32"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(124, 58, 237, 0.34), transparent 72%)",
      }}
    >
      {/* Subtle halftone grid */}
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-20"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Bold Stacked Section Heading */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-8">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
              02 // CLASSIFIED ARCHIVE · 機密投函
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.2rem,8vw,6.8rem)] uppercase leading-[0.9] text-paper">
              MITZTERY{" "}
              <span className="inline-block -skew-x-6 bg-sakura px-4 py-1 text-paper">
                CONFESSION
              </span>
            </h2>
          </div>
          <p className="max-w-xs font-mono text-xs leading-relaxed text-ash">
            ANONYMOUS. ENCRYPTED IN TRANSIT. NO ACCOUNT, NO EMAIL, NO IP SAVED
            WITH YOUR LETTER.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 items-start">
          {/* Left Column: Electro Torii Shrine Mailbox + Redacted Briefing */}
          <div className="lg:col-span-5 space-y-7">
            <div className="relative border-2 border-electro-bright bg-obsidian p-2 shadow-[12px_12px_0px_#7c3aed]">
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src="/images/shogun-mailbox.jpg"
                  alt="Electro torii gate and dark cedar shrine confession mailbox pulsing with violet lightning and drifting sakura petals"
                  fill
                  sizes="(max-width: 1024px) 92vw, 460px"
                  className="object-cover"
                />
                <AnimatePresence>
                  {phase === "dropped" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.9, 0.15, 0.75, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.75 }}
                      className="pointer-events-none absolute inset-0 border-4 border-electro-glow bg-electro-bright/30"
                    />
                  )}
                </AnimatePresence>
                <div className="absolute left-0 top-0 border-b-2 border-r-2 border-obsidian bg-gold px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian">
                  SHRINE POSTBOX // ACTIVE
                </div>
              </div>
            </div>

            {/* Interactive Redacted Briefing (Inspired by /classified-files!) */}
            <div className="border-2 border-electro-line bg-obsidian p-6 space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sakura-soft">
                <span>FILE BRIEFING</span>
                <span>TAP REDACTIONS</span>
              </div>

              <p className="font-mono text-xs leading-[1.85] text-paper/90">
                Hi, lovely dangos! This form is for scary stories na
                na-experience nyo na before, or stories you heard na napasabi
                kayo ng{" "}
                <button
                  type="button"
                  data-revealed={revealedSecret}
                  onClick={() => setRevealedSecret((v) => !v)}
                  className="redaction-bar font-bold"
                  aria-label="Reveal hidden phrase"
                >
                  &ldquo;TAKUT AKUUUUU&rdquo;
                </button>{" "}
                (,,&gt;ヮ&lt;,,)!
              </p>

              <p className="font-mono text-xs leading-[1.8] text-ash">
                No worries — I will not disclose any of your info since this is
                an anonymous confession thread (⸝⸝&gt; ᴗ•⸝⸝).
              </p>

              <div className="border-t border-electro-line pt-4 flex items-center justify-between gap-3 text-[11px] font-mono text-ash">
                <span className="inline-flex items-center gap-1.5 text-gold">
                  <Lock className="h-3.5 w-3.5" />
                  100% PRIVATE TO OWNER
                </span>
                <a
                  href={originalFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-electro-glow"
                >
                  Google Form
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Tilted Classified Dossier Form & 3D Origami Drop */}
          <div className="lg:col-span-7">
            <div style={{ perspective: "1400px" }} className="relative min-h-[560px]">
              <AnimatePresence mode="wait">
                {!submissionsEnabled ? (
                  <motion.div
                    key="paused"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-2 border-gold bg-obsidian p-10 text-center sm:p-14 shadow-[12px_12px_0px_#e14d8c]"
                  >
                    <WaxSeal className="mx-auto h-16 w-16" label="休" />
                    <h3 className="mt-6 font-display text-4xl uppercase text-paper">
                      Mailbox Sealed Temporarily
                    </h3>
                    <p className="mx-auto mt-4 max-w-md font-mono text-xs leading-relaxed text-ash">
                      {submissionsPausedMessage}
                    </p>
                  </motion.div>
                ) : isAnimating ? (
                  <motion.div
                    key="envelope"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[560px] flex-col items-center justify-center border-2 border-electro-bright bg-obsidian px-6 py-16"
                  >
                    <motion.div
                      animate={
                        phase === "dropped"
                          ? { y: -130, scale: 0.45, opacity: 0, rotate: -7 }
                          : phase === "sealed"
                            ? { y: 0, scale: 0.96, rotate: -1.5 }
                            : { y: 0, scale: 1, rotate: 0 }
                      }
                      transition={{
                        duration: phase === "dropped" ? 0.7 : 0.42,
                        ease: [0.55, 0, 0.2, 1],
                      }}
                      className="relative h-56 w-full max-w-[390px] border-2 border-obsidian bg-paper text-obsidian shadow-[12px_12px_0px_#7c3aed]"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <svg
                        viewBox="0 0 390 224"
                        className="absolute inset-0 h-full w-full pointer-events-none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 224 L195 112 L390 224"
                          fill="none"
                          stroke="#c9bfd6"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M0 0 L195 118 L390 0"
                          fill="none"
                          stroke="#c9bfd6"
                          strokeWidth="1"
                        />
                      </svg>

                      <motion.div
                        initial={{ rotateX: 170 }}
                        animate={{ rotateX: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          transformOrigin: "top center",
                          clipPath: "polygon(0 0, 100% 0, 50% 62%)",
                        }}
                        className="absolute inset-0 border-b-2 border-paper-line bg-paper-dim"
                      />

                      <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                        <div>
                          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-slate-ink">
                            CODENAME
                          </p>
                          <p className="font-display text-lg uppercase text-obsidian">
                            {codename.trim() || "ANONYMOUS"}
                          </p>
                        </div>
                        <span className="font-jp text-sm font-black text-electro">
                          秘・雷
                        </span>
                      </div>

                      <AnimatePresence>
                        {(phase === "sealed" || phase === "dropped") && (
                          <motion.div
                            initial={{ scale: 2.2, opacity: 0, rotate: -22 }}
                            animate={{ scale: 1, opacity: 1, rotate: -4 }}
                            transition={{
                              type: "spring",
                              stiffness: 360,
                              damping: 19,
                            }}
                            className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2"
                          >
                            <WaxSeal className="h-16 w-16" label="秘" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    <p className="mt-10 font-mono text-xs font-bold uppercase tracking-[0.24em] text-electro-glow">
                      {phase === "folding" && "FOLDING CLASSIFIED DISPATCH..."}
                      {phase === "sealed" && "STAMPING ELECTRO SEAL..."}
                      {phase === "dropped" && "ENTERING THE SHRINE VAULT..."}
                    </p>
                  </motion.div>
                ) : phase === "done" ? (
                  <motion.div
                    key="receipt"
                    initial={{ opacity: 0, y: 18, rotate: -1 }}
                    animate={{ opacity: 1, y: 0, rotate: -0.5 }}
                    className="border-2 border-obsidian bg-paper p-8 text-obsidian shadow-[14px_14px_0px_#e5b85a] sm:p-12"
                  >
                    <div className="flex items-start justify-between gap-4 border-b-2 border-obsidian pb-6">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-electro">
                          DISPATCH CONFIRMED · SEALED
                        </p>
                        <h3 className="mt-2 font-display text-4xl sm:text-5xl uppercase leading-none text-obsidian">
                          SALAMAT, LOVELY DANGO.
                        </h3>
                      </div>
                      <WaxSeal className="h-14 w-14 shrink-0" label="届" />
                    </div>

                    <p className="mt-6 text-base leading-relaxed text-slate-ink">
                      Your anonymous story is safely locked inside Mitzuki&rsquo;s
                      private vault. Only Mitzuki can open and read confessions.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-2 border-obsidian bg-paper-dim px-5 py-4">
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-ink">
                          RECEIPT CODE
                        </p>
                        <p className="mt-1 font-mono text-2xl font-bold tracking-[0.12em] text-obsidian">
                          {referenceCode}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 bg-electro px-3 py-1 font-mono text-[11px] font-bold uppercase text-paper">
                        <Check className="h-4 w-4" />
                        Stored Privately
                      </span>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-obsidian pt-6">
                      <button
                        type="button"
                        onClick={writeAnother}
                        disabled={remainingToday === 0}
                        className="border-2 border-obsidian bg-obsidian px-6 py-3 font-display text-base uppercase tracking-[0.1em] text-paper hover:bg-electro transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {remainingToday === 0
                          ? "Daily Limit Reached (3/3)"
                          : "Send Another Story"}
                      </button>
                      <span className="font-mono text-xs font-bold text-electro">
                        (⸝⸝&gt; ᴗ•⸝⸝)
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0, y: 14, rotate: 0.6 }}
                    animate={{ opacity: 1, y: 0, rotate: 0.4 }}
                    className="relative border-2 border-obsidian bg-paper p-6 text-obsidian shadow-[14px_14px_0px_#7c3aed] sm:p-10"
                  >
                    {/* Top Crimson/Sakura Classified Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-obsidian pb-4">
                      <div>
                        <span className="inline-block bg-sakura px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-paper">
                          CLASSIFIED // REQUIRED *
                        </span>
                        <h3 className="mt-2 font-display text-3xl uppercase leading-none text-obsidian">
                          ANONYMOUS DISPATCH
                        </h3>
                      </div>
                      <div className="text-right font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-slate-ink space-y-0.5">
                        {remainingToday !== null && (
                          <p
                            className={
                              remainingToday === 0
                                ? "text-sakura"
                                : "text-electro"
                            }
                          >
                            {remainingToday}/{dailyLimit} LEFT TODAY
                          </p>
                        )}
                        <p>
                          {draftSavedAt
                            ? `DRAFT SAVED · ${draftSavedAt}`
                            : "LOCAL DRAFT AUTO-SAVE"}
                        </p>
                      </div>
                    </div>

                    {serverError && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 border-2 border-sakura bg-sakura/15 px-4 py-3 font-mono text-xs font-bold text-obsidian"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sakura" />
                        <span>{serverError}</span>
                      </div>
                    )}

                    {!serverError && remainingToday === 0 && (
                      <div
                        role="status"
                        className="mt-5 flex items-start gap-2.5 border-2 border-gold bg-gold/20 px-4 py-3 font-mono text-xs font-bold text-obsidian"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-obsidian" />
                        <span>
                          You&rsquo;ve sent {dailyLimit} stories today! To keep
                          the mailbox spam-free, please come back{" "}
                          {resetAt
                            ? `after ${new Date(resetAt).toLocaleTimeString([], {
                                hour: "numeric",
                                minute: "2-digit",
                              })}`
                            : "tomorrow"}
                          .
                        </span>
                      </div>
                    )}

                    {/* Honeypot */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="confession-website">Leave empty</label>
                      <input
                        id="confession-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    {/* Field 1: Anonymous Codename */}
                    <div className="mt-7">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="codename-input"
                          className="font-display text-xl uppercase tracking-[0.04em] text-obsidian"
                        >
                          Anonymous Codename{" "}
                          <span className="text-sakura">*</span>
                        </label>
                        <span className="font-mono text-[11px] font-bold text-slate-ink">
                          {codename.length}/{MAX_CODENAME_LENGTH}
                        </span>
                      </div>
                      <input
                        id="codename-input"
                        type="text"
                        required
                        maxLength={MAX_CODENAME_LENGTH}
                        value={codename}
                        onChange={(e) => {
                          setCodename(e.target.value);
                          if (fieldErrors.codename) {
                            setFieldErrors((p) => ({
                              ...p,
                              codename: undefined,
                            }));
                          }
                        }}
                        placeholder="e.g. ElectroDango, NightWalker"
                        className="mt-2 w-full border-2 border-obsidian bg-paper-dim/55 px-4 py-3 font-mono text-sm text-obsidian placeholder:text-slate-ink/60 focus:border-electro focus:outline-none"
                      />
                      {fieldErrors.codename && (
                        <p className="mt-1.5 font-mono text-xs font-bold text-sakura">
                          {fieldErrors.codename}
                        </p>
                      )}
                    </div>

                    {/* Field 2: Story you want to share? (˶◜ᵕ◝˶) */}
                    <div className="mt-7">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <label
                          htmlFor="story-input"
                          className="font-display text-xl uppercase tracking-[0.04em] text-obsidian"
                        >
                          Story you want to share?{" "}
                          <span className="font-mono text-sm font-bold text-electro">
                            (˶◜ᵕ◝˶)
                          </span>{" "}
                          <span className="text-sakura">*</span>
                        </label>
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            storyCount > maxStoryLength
                              ? "text-sakura"
                              : "text-slate-ink"
                          }`}
                        >
                          {storyCount.toLocaleString()}/
                          {maxStoryLength.toLocaleString()}
                        </span>
                      </div>
                      <textarea
                        id="story-input"
                        rows={8}
                        required
                        value={story}
                        onChange={(e) => {
                          setStory(e.target.value);
                          if (fieldErrors.story) {
                            setFieldErrors((p) => ({ ...p, story: undefined }));
                          }
                        }}
                        placeholder="Write what happened, what you heard, or the moment that made you freeze..."
                        className="stationery-lines mt-2 w-full resize-y border-2 border-obsidian bg-paper-dim/45 px-4 py-2 font-sans text-[15px] text-obsidian placeholder:text-slate-ink/60 focus:border-electro focus:outline-none"
                      />
                      {fieldErrors.story ? (
                        <p className="mt-1.5 font-mono text-xs font-bold text-sakura">
                          {fieldErrors.story}
                        </p>
                      ) : (
                        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">
                          Max 3 submissions per day · Never submit passwords or
                          private personal info.
                        </p>
                      )}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-obsidian pt-6">
                      <button
                        type="submit"
                        disabled={
                          phase === "submitting" || remainingToday === 0
                        }
                        className="group inline-flex items-center gap-2.5 border-2 border-obsidian bg-electro px-7 py-3.5 font-display text-lg uppercase tracking-[0.09em] text-paper shadow-[6px_6px_0px_#0d0a14] transition-transform hover:-translate-y-1 hover:bg-obsidian disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {phase === "submitting" ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>SEALING...</span>
                          </>
                        ) : (
                          <>
                            <span>Seal &amp; Submit</span>
                            <Send className="h-4 w-4" />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={clearForm}
                        disabled={phase === "submitting" || (!codename && !story)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-ink hover:text-sakura disabled:opacity-40"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                        Clear Form
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
