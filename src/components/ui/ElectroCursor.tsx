"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

interface Pulse {
  id: number;
  x: number;
  y: number;
}

export function ElectroCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [pulses, setPulses] = useState<Pulse[]>([]);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  // Crisp spring strictly for the outer gold resolve ring
  const ringX = useSpring(rawX, { stiffness: 560, damping: 38, mass: 0.28 });
  const ringY = useSpring(rawY, { stiffness: 560, damping: 38, mass: 0.28 });

  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    function onMove(e: MouseEvent) {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setHovering(
        Boolean(target?.closest("a, button, [role='button'], .redaction-bar"))
      );
    }

    function onDown(e: MouseEvent) {
      setPressed(true);
      const id = Date.now() + Math.random();
      setPulses((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, 420);
    }

    function onUp() {
      setPressed(false);
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [prefersReduced, rawX, rawY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block overflow-hidden"
    >
      {/* Click Electro Spark Burst */}
      <AnimatePresence>
        {pulses.map((p) => (
          <motion.div
            key={p.id}
            initial={{ scale: 0.2, opacity: 0.95, rotate: 0 }}
            animate={{ scale: 1.8, opacity: 0, rotate: 45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: p.x - 18, top: p.y - 18 }}
            className="fixed h-9 w-9 border-2 border-electro-glow"
          />
        ))}
      </AnimatePresence>

      {/* Trailing Raiden Resolve Ring */}
      <motion.svg
        viewBox="0 0 44 44"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: pressed ? 0.78 : hovering ? 1.32 : 1,
          rotate: hovering ? 45 : 0,
        }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="fixed -left-[22px] -top-[22px] h-[44px] w-[44px]"
        fill="none"
      >
        <circle
          cx="22"
          cy="22"
          r="15"
          stroke={hovering ? "#E5B85A" : "#7C3AED"}
          strokeWidth={hovering ? "2" : "1.5"}
          strokeDasharray={hovering ? "none" : "5 4"}
          strokeOpacity="0.92"
        />
        <path
          d="M22 2 V7 M22 37 V42 M2 22 H7 M37 22 H42"
          stroke={hovering ? "#E5B85A" : "#0D0A14"}
          strokeWidth="1.6"
        />
      </motion.svg>

      {/* Zero-lag Sharp Electro Star Pointer Core */}
      <motion.svg
        viewBox="0 0 24 24"
        style={{ x: rawX, y: rawY }}
        animate={{
          scale: pressed ? 0.8 : hovering ? 1.25 : 1,
          rotate: hovering ? 45 : 0,
        }}
        transition={{ duration: 0.14 }}
        className="fixed -left-3 -top-3 h-6 w-6 drop-shadow-[0_0_4px_rgba(124,58,237,0.7)]"
        fill="none"
      >
        <path
          d="M12 2 L14.8 9.2 L22 12 L14.8 14.8 L12 22 L9.2 14.8 L2 12 L9.2 9.2 Z"
          fill={hovering ? "#E5B85A" : "#7C3AED"}
          stroke="#F2EFF5"
          strokeWidth="1.4"
        />
        <circle cx="12" cy="12" r="2" fill="#0D0A14" />
      </motion.svg>
    </div>
  );
}
