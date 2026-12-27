"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const OMIKUJI_SLIPS = [
  {
    rank: "GREAT ELECTRO FORTUNE · 大吉",
    kanji: "雷電",
    message:
      "The Plane of Euthymia approves of your late-night snacks. A chilling story will find you tonight — keep the lantern bright, lovely dango.",
    kaomoji: "(„• ֊ •„)♡",
  },
  {
    rank: "MIDNIGHT WHISPER · 中吉",
    kanji: "怪談",
    message:
      "If your hallway lights flicker once, blame the Electro Archon. If they flicker twice... whisper 'TAKUT AKUUUUU' and seal your story in the box.",
    kaomoji: "(,,>ヮ<,,)",
  },
  {
    rank: "SAKURA OMEN · 小吉",
    kanji: "団子",
    message:
      "Dango milk tastes better after 1 AM. Good company waits inside the Discord shrine tonight.",
    kaomoji: "(⸝⸝> ᴗ•⸝⸝)",
  },
  {
    rank: "SECRET SEAL · 秘吉",
    kanji: "永遠",
    message:
      "Some secrets deserve to vanish into violet lightning. Others belong in Mitztery Confession forever.",
    kaomoji: "(˶◜ᵕ◝˶)",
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
  const slip = OMIKUJI_SLIPS[index];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Inazuma Omikuji Fortune"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[92] flex items-center justify-center bg-obsidian/88 p-5"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: -0.75 }}
            exit={{ opacity: 0, y: 18, rotate: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm border-2 border-obsidian bg-paper p-8 text-obsidian shadow-[14px_14px_0px_#7c3aed]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fortune slip"
              className="absolute right-4 top-4 border border-obsidian/20 p-1 text-obsidian hover:bg-obsidian hover:text-paper transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="border-b-2 border-obsidian pb-4 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-electro">
                CLASSIFIED FORTUNE SLIP
              </p>
              <p className="mt-2 font-jp text-4xl font-black text-obsidian">
                {slip.kanji}
              </p>
              <p className="mt-1 font-mono text-[10px] font-bold tracking-[0.16em] text-sakura">
                {slip.rank}
              </p>
            </div>

            <div className="py-6 text-center">
              <p className="text-[15px] font-medium leading-relaxed text-obsidian">
                {slip.message}
              </p>
              <p className="mt-4 font-mono text-sm font-bold text-electro">
                {slip.kaomoji}
              </p>
            </div>

            <div className="flex items-center justify-between border-t-2 border-obsidian pt-4">
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % OMIKUJI_SLIPS.length)}
                className="bg-obsidian px-4 py-2 font-display text-sm uppercase tracking-[0.12em] text-paper hover:bg-electro transition-colors"
              >
                Draw Another
              </button>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-ink">
                @MITZUKI.EXE
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
