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
import { TiltFrame } from "@/components/ui/TiltFrame";
import { MAX_CODENAME_LENGTH, MIN_STORY_LENGTH } from "@/lib/constants";

const DRAFT_KEY = "mitztery_confession_draft_v1";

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

  // Restore local draft on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { codename?: string; story?: string };
        if (typeof parsed.codename === "string") setCodename(parsed.codename);
        if (typeof parsed.story === "string") setStory(parsed.story);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
      startedAtRef.current = Date.now();
    }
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
        const now = new Date();
        setDraftSavedAt(
          now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        );
      } catch {
        // ignore quota errors
      }
    }, 450);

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
    const nextErrors: { codename?: string; story?: string } = {};
    const trimmedCode = codename.trim();
    const trimmedStory = story.trim();

    if (!trimmedCode) {
      nextErrors.codename = "Please enter an anonymous codename.";
    } else if (trimmedCode.length > MAX_CODENAME_LENGTH) {
      nextErrors.codename = `Keep your codename under ${MAX_CODENAME_LENGTH} characters.`;
    }

    if (!trimmedStory) {
      nextErrors.story = "Please write the story you want to share.";
    } else if (trimmedStory.length < MIN_STORY_LENGTH) {
      nextErrors.story = `Share at least ${MIN_STORY_LENGTH} characters so Mitzuki has enough to read.`;
    } else if (trimmedStory.length > maxStoryLength) {
      nextErrors.story = `Keep your story within ${maxStoryLength.toLocaleString()} characters.`;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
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

      const data = (await response.json()) as {
        ok?: boolean;
        referenceCode?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setPhase("writing");
        setServerError(
          data.error || "Could not send your letter right now. Please try again."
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

      // Choreography: fold -> crimson wax seal -> slide into mailbox -> receipt
      setPhase("folding");
      window.setTimeout(() => setPhase("sealed"), 620);
      window.setTimeout(() => setPhase("dropped"), 1350);
      window.setTimeout(() => setPhase("done"), 2150);
    } catch {
      setPhase("writing");
      setServerError(
        "A connection hiccup kept the mailbox closed. Please check your internet and try again."
      );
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
  const isNearLimit = storyCount > maxStoryLength * 0.88;
  const isOverLimit = storyCount > maxStoryLength;
  const isAnimating =
    phase === "folding" || phase === "sealed" || phase === "dropped";

  return (
    <section
      id="confession"
      className="relative overflow-hidden bg-sumi text-washi paper-grain-dark border-b border-ink-line"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-soft">
            <span>02</span>
            <span className="h-px w-8 bg-amber" />
            <span>Mitztery Confession</span>
            <span className="font-jp text-xs text-muted-dark">秘密の投函</span>
          </div>
          <h2 className="mt-5 font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-normal leading-[1.0] tracking-[-0.025em] text-washi">
            Slip your story into
            <br />
            <span className="italic text-amber-soft">the midnight mailbox.</span>
          </h2>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left Column: Mailbox Artwork + Authentic Welcome Instructions */}
          <div className="lg:col-span-5 space-y-8">
            <TiltFrame maxTilt={5} className="relative">
              <div className="relative overflow-hidden border border-ink-line bg-lacquer p-2">
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <Image
                    src="/images/dango-mailbox.jpg"
                    alt="Hand-illustrated wooden Japanese shrine confession mailbox beneath a crescent moon with a warm amber slot and sanshoku dango"
                    fill
                    sizes="(max-width: 1024px) 92vw, 440px"
                    className="object-cover"
                  />
                  {/* Brief amber slot pulse when letter drops */}
                  <AnimatePresence>
                    {phase === "dropped" && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.9, 0.2, 0.7, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.75 }}
                        className="pointer-events-none absolute inset-0 border-2 border-amber-soft bg-amber/20"
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </TiltFrame>

            {/* Authentic Google Form Greeting & Rules */}
            <div className="border-l-2 border-crimson pl-5 space-y-4">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-amber-soft">
{`♡ ∩_∩
  („• ֊ •„)♡
|￣U U￣￣￣￣￣￣￣￣￣|
|   Hi, lovely dangos!   |
￣￣￣￣￣￣￣￣￣￣￣￣`}
              </pre>
              <p className="text-sm leading-[1.78] text-muted-dark">
                This confession box is for scary stories na na-experience nyo na
                before, or stories you have heard na napasabi kayo ng{" "}
                <strong className="font-semibold text-washi">
                  &ldquo;TAKUT AKUUUUU&rdquo;
                </strong>{" "}
                <span className="font-mono text-xs text-sakura">(,,&gt;ヮ&lt;,,)!</span>
              </p>
              <p className="text-sm leading-[1.78] text-muted-dark">
                And no worries — I will not disclose any of your info since this
                is an anonymous confession thread{" "}
                <span className="font-mono text-xs text-sakura">(⸝⸝&gt; ᴗ•⸝⸝)</span>.
              </p>
            </div>

            <div className="border-t border-ink-line pt-5 space-y-2.5 text-xs text-muted-dark">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-matcha-soft" />
                <span>
                  No account, no sign-in, and no email required. Visitor IP
                  addresses are never saved with your story.
                </span>
              </div>
              <p className="pl-6 text-[11px] leading-relaxed text-muted-dark/80">
                Never submit passwords or private personal details. Prefer the
                old archive?{" "}
                <a
                  href={originalFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-amber-soft"
                >
                  Original Google Form
                  <ExternalLink className="h-3 w-3" />
                </a>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Washi Stationery & 3D Envelope */}
          <div className="lg:col-span-7">
            <div style={{ perspective: "1400px" }} className="relative min-h-[540px]">
              <AnimatePresence mode="wait">
                {!submissionsEnabled ? (
                  <motion.div
                    key="paused"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-ink-line bg-lacquer p-10 sm:p-14 text-center"
                  >
                    <WaxSeal className="mx-auto h-14 w-14" label="休" />
                    <h3 className="mt-6 font-display text-3xl text-washi">
                      The mailbox is resting tonight
                    </h3>
                    <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-dark">
                      {submissionsPausedMessage}
                    </p>
                  </motion.div>
                ) : isAnimating ? (
                  /* 3D Origami Folding & Sealing Animation Stage */
                  <motion.div
                    key="envelope-stage"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[540px] flex-col items-center justify-center border border-ink-line bg-lacquer/60 px-6 py-16"
                  >
                    <motion.div
                      animate={
                        phase === "dropped"
                          ? { y: -120, scale: 0.48, opacity: 0, rotate: -6 }
                          : phase === "sealed"
                            ? { y: 0, scale: 0.96, rotate: -1.5 }
                            : { y: 0, scale: 1, rotate: 0 }
                      }
                      transition={{
                        duration: phase === "dropped" ? 0.72 : 0.45,
                        ease: [0.55, 0, 0.2, 1],
                      }}
                      className="relative h-56 w-full max-w-[380px] border border-sumi/30 bg-washi text-sumi shadow-[0_22px_50px_rgba(0,0,0,0.45)]"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* Folded paper inner creases */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 paper-grain-light"
                      />
                      <svg
                        viewBox="0 0 380 224"
                        className="absolute inset-0 h-full w-full pointer-events-none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 224 L190 112 L380 224"
                          fill="none"
                          stroke="#cfc2b1"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M0 0 L190 118 L380 0"
                          fill="none"
                          stroke="#cfc2b1"
                          strokeWidth="1"
                        />
                      </svg>

                      {/* Animated Top Flap folding down in 3D */}
                      <motion.div
                        initial={{ rotateX: 170 }}
                        animate={{ rotateX: 0 }}
                        transition={{
                          duration: 0.6,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformOrigin: "top center",
                          clipPath: "polygon(0 0, 100% 0, 50% 62%)",
                        }}
                        className="absolute inset-0 border-b border-paper-line bg-parchment"
                      />

                      {/* Recipient ink label */}
                      <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-light">
                            From
                          </p>
                          <p className="font-display text-sm italic text-sumi">
                            {codename.trim() || "Anonymous Dango"}
                          </p>
                        </div>
                        <span className="font-jp text-xs text-crimson">
                          ミツキ宛
                        </span>
                      </div>

                      {/* Crimson Wax Seal Stamping Down */}
                      <AnimatePresence>
                        {(phase === "sealed" || phase === "dropped") && (
                          <motion.div
                            initial={{ scale: 2.1, opacity: 0, rotate: -18 }}
                            animate={{ scale: 1, opacity: 1, rotate: -4 }}
                            transition={{
                              type: "spring",
                              stiffness: 360,
                              damping: 20,
                            }}
                            className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2"
                          >
                            <WaxSeal className="h-16 w-16 drop-shadow-[0_6px_12px_rgba(26,23,22,0.4)]" label="秘" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    <motion.p
                      key={phase}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-10 font-mono text-xs uppercase tracking-[0.22em] text-amber-soft"
                    >
                      {phase === "folding" && "Folding your letter..."}
                      {phase === "sealed" && "Sealing with crimson wax..."}
                      {phase === "dropped" && "Slipping into the midnight box..."}
                    </motion.p>
                  </motion.div>
                ) : phase === "done" ? (
                  /* Receipt Stub Confirmation */
                  <motion.div
                    key="receipt"
                    initial={{ opacity: 0, y: 20, rotate: -1 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 240, damping: 24 }}
                    className="relative border border-sumi bg-washi p-8 text-sumi paper-grain-light shadow-[10px_10px_0px_#b8424a] sm:p-12"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-dashed border-paper-line pb-6">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-matcha">
                          Letter Received · Safe & Anonymous
                        </p>
                        <h3 className="mt-2 font-display text-3xl sm:text-4xl text-sumi">
                          Salamat, lovely dango.
                        </h3>
                      </div>
                      <WaxSeal className="h-12 w-12 shrink-0" label="届" />
                    </div>

                    <div className="py-7 space-y-4">
                      <p className="text-base leading-relaxed text-muted-light">
                        Your confession has been safely tucked inside Mitzuki&rsquo;s
                        private vault. Nobody else can read it — only Mitzuki
                        opens the midnight box.
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-4 border border-paper-line bg-parchment px-5 py-4">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-light">
                            Postmark Receipt
                          </p>
                          <p className="mt-1 font-mono text-lg font-medium tracking-[0.12em] text-sumi">
                            {referenceCode}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-matcha">
                          <Check className="h-4 w-4" />
                          Sealed privately
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-line pt-6">
                      <button
                        type="button"
                        onClick={writeAnother}
                        className="bg-sumi px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson"
                      >
                        Send Another Story
                      </button>
                      <span className="font-mono text-xs text-muted-light">
                        (⸝⸝&gt; ᴗ•⸝⸝)
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  /* Washi Stationery Form */
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative border border-sumi/30 bg-washi p-6 text-sumi paper-grain-light shadow-[10px_10px_0px_#2f2825] sm:p-10"
                  >
                    {/* Stationery Header */}
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-paper-line pb-5">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-crimson">
                          Anonymous Dispatch · Required *
                        </p>
                        <h3 className="mt-1 font-display text-2xl text-sumi">
                          Mitztery Confession
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-muted-light">
                        {draftSavedAt
                          ? `Draft saved locally · ${draftSavedAt}`
                          : "Local draft auto-save"}
                      </span>
                    </div>

                    {/* Server Error Alert */}
                    <AnimatePresence>
                      {serverError && (
                        <motion.div
                          role="alert"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="mt-6 flex items-start gap-3 border border-crimson bg-crimson/10 px-4 py-3 text-sm text-crimson-deep"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                          <span>{serverError}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Honeypot field hidden from assistive tech & humans */}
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
                    <div className="mt-8">
                      <div className="flex items-baseline justify-between gap-3">
                        <label
                          htmlFor="codename-input"
                          className="font-display text-lg text-sumi"
                        >
                          Anonymous Codename{" "}
                          <span className="text-crimson" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <span className="font-mono text-[11px] text-muted-light">
                          {codename.length}/{MAX_CODENAME_LENGTH}
                        </span>
                      </div>
                      <input
                        id="codename-input"
                        name="codename"
                        type="text"
                        required
                        maxLength={MAX_CODENAME_LENGTH}
                        value={codename}
                        onChange={(e) => {
                          setCodename(e.target.value);
                          if (fieldErrors.codename) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              codename: undefined,
                            }));
                          }
                        }}
                        placeholder="e.g. MidnightDango, SleepyLantern"
                        aria-invalid={Boolean(fieldErrors.codename)}
                        aria-describedby={
                          fieldErrors.codename ? "codename-error" : undefined
                        }
                        className="mt-2.5 w-full border-0 border-b border-sumi/40 bg-transparent px-0 py-3 font-sans text-base text-sumi placeholder:text-muted-light/65 focus:border-crimson focus:outline-none transition-colors"
                      />
                      {fieldErrors.codename && (
                        <p
                          id="codename-error"
                          className="mt-1.5 text-xs font-medium text-crimson"
                        >
                          {fieldErrors.codename}
                        </p>
                      )}
                    </div>

                    {/* Field 2: Story you want to share? (˶◜ᵕ◝˶) */}
                    <div className="mt-9">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <label
                          htmlFor="story-input"
                          className="font-display text-lg text-sumi"
                        >
                          Story you want to share?{" "}
                          <span className="font-mono text-sm text-crimson">
                            (˶◜ᵕ◝˶)
                          </span>{" "}
                          <span className="text-crimson" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <span
                          className={`font-mono text-[11px] ${
                            isOverLimit
                              ? "text-crimson font-semibold"
                              : isNearLimit
                                ? "text-amber"
                                : "text-muted-light"
                          }`}
                        >
                          {storyCount.toLocaleString()}/
                          {maxStoryLength.toLocaleString()}
                        </span>
                      </div>

                      <textarea
                        id="story-input"
                        name="story"
                        required
                        rows={8}
                        value={story}
                        onChange={(e) => {
                          setStory(e.target.value);
                          if (fieldErrors.story) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              story: undefined,
                            }));
                          }
                        }}
                        placeholder="Write what happened, what you heard, or the moment that made you freeze..."
                        aria-invalid={Boolean(fieldErrors.story)}
                        aria-describedby={
                          fieldErrors.story ? "story-error" : "story-hint"
                        }
                        className="stationery-lines mt-3 w-full resize-y border border-paper-line bg-parchment/45 px-4 py-2 font-sans text-[15px] text-sumi placeholder:text-muted-light/65 focus:border-crimson focus:outline-none transition-colors"
                      />

                      <div className="mt-2 flex items-center justify-between gap-4">
                        {fieldErrors.story ? (
                          <p
                            id="story-error"
                            className="text-xs font-medium text-crimson"
                          >
                            {fieldErrors.story}
                          </p>
                        ) : (
                          <p id="story-hint" className="text-xs text-muted-light">
                            Minimum {MIN_STORY_LENGTH} characters. Stored privately
                            for Mitzuki only.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Row (Submit + Clear Form like Google Forms) */}
                    <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-paper-line pt-6">
                      <button
                        type="submit"
                        disabled={phase === "submitting"}
                        className="group inline-flex items-center gap-3 bg-crimson px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson-deep disabled:cursor-not-allowed disabled:opacity-65"
                      >
                        {phase === "submitting" ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Seal &amp; Submit Story</span>
                            <Send className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={clearForm}
                        disabled={phase === "submitting" || (!codename && !story)}
                        className="inline-flex items-center gap-2 px-2 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-light transition-colors hover:text-crimson disabled:opacity-40"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                        <span>Clear form</span>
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
