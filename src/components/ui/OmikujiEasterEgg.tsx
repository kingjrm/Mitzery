"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const OMIKUJI_SLIPS = [
  {
    rank: "吉 · COZY LUCK",
    kanji: "団子",
    message:
      "Tonight's hallway creak is probably just the wind... probably. Grab a snack and stay close to the lantern, lovely dango.",
    kaomoji: "(„• ֊ •„)♡",
  },
  {
    rank: "小吉 · SMALL MYSTERY",
    kanji: "月見",
    message:
      "A story you forgot about might tap you on the shoulder at 2:13 AM. Write it down for the mailbox before morning erases it.",
    kaomoji: "(˶◜ᵕ◝˶)",
  },
  {
    rank: "大吉 · LANTERN KEEPER",
    kanji: "怪談",
    message:
      "The shadows think you're cool tonight. May your tea stay warm and your late-night scrolls be wonderfully eerie.",
    kaomoji: "(⸝⸝> ᴗ•⸝⸝)",
  },
  {
    rank: "中吉 · WHISPERED OMEN",
    kanji: "手紙",
    message:
      "If you hear your name called once from an empty room, simply say 'TAKUT AKUUUUU' and politely leave the room.",
    kaomoji: "(,,>ヮ<,,)",
  },
];

export function OmikujiModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);

  function drawAgain() {
    setIndex((prev) => (prev + 1) % OMIKUJI_SLIPS.length);
  }

  const slip = OMIKUJI_SLIPS[index];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Midnight Omikuji Fortune Slip"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-sumi/80 p-5"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: -0.6 }}
            exit={{ opacity: 0, y: 16, rotate: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm border border-sumi bg-washi p-8 text-sumi paper-grain-light shadow-[10px_10px_0px_#b8424a]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fortune slip"
              className="absolute right-4 top-4 p-1 text-muted-light transition-colors hover:text-sumi"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="border-b border-paper-line pb-4 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-crimson">
                Secret Omikuji Found
              </p>
              <p className="mt-2 font-jp text-3xl text-sumi">{slip.kanji}</p>
              <p className="mt-1 font-mono text-[11px] tracking-[0.16em] text-muted-light">
                {slip.rank}
              </p>
            </div>

            <div className="py-6 text-center">
              <p className="font-display text-lg leading-relaxed text-sumi">
                {slip.message}
              </p>
              <p className="mt-4 font-mono text-sm text-crimson">
                {slip.kaomoji}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-paper-line pt-4">
              <button
                type="button"
                onClick={drawAgain}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-sumi underline underline-offset-4 transition-colors hover:text-crimson"
              >
                Draw another
              </button>
              <span className="font-jp text-[11px] text-muted-light">
                @mitzuki.exe
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
