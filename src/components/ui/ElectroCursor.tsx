"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export function ElectroCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    function onMove(e: MouseEvent) {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setActive(
        Boolean(
          target?.closest(
            "a, button, input, textarea, select, [role='button'], .redaction-bar"
          )
        )
      );
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
    };
  }, [prefersReduced, rawX, rawY]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        animate={{
          scale: active ? 1.55 : 1,
          borderColor: active ? "#E5B85A" : "#A855F7",
        }}
        transition={{ duration: 0.18 }}
        className="fixed -left-4 -top-4 h-8 w-8 rounded-full border-2 border-electro-bright"
      />
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{
          rotate: active ? 45 : 45,
          scale: active ? 1.4 : 1,
          backgroundColor: active ? "#E5B85A" : "#C084FC",
        }}
        className="fixed -left-[3px] -top-[3px] h-1.5 w-1.5"
      />
    </div>
  );
}
