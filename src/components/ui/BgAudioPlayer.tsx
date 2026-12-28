"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Cozy-mysterious Inazuma night shrine ambient soundscape powered by the
 * Web Audio API (zero external MP3 dependency, never 404s, instant load).
 * Plays a soft Insen-scale Japanese pentatonic pad + delicate distant chimes.
 */
const INSEN_FREQUENCIES = [293.66, 311.13, 392.0, 440.0, 523.25, 587.33, 622.25];

export function BgAudioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.32);
  const [showSlider, setShowSlider] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const chimeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const droneOscsRef = useRef<OscillatorNode[]>([]);

  function stopSynth() {
    if (chimeTimerRef.current) {
      clearInterval(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    droneOscsRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    droneOscsRef.current = [];
    if (masterRef.current && ctxRef.current) {
      try {
        masterRef.current.gain.setTargetAtTime(
          0.0001,
          ctxRef.current.currentTime,
          0.12
        );
      } catch {
        // ignore
      }
    }
    if (ctxRef.current) {
      void ctxRef.current.close().catch(() => undefined);
      ctxRef.current = null;
      masterRef.current = null;
    }
  }

  function startSynth() {
    try {
      stopSynth();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.001, volume * 0.4),
        ctx.currentTime + 1.1
      );
      master.connect(ctx.destination);
      masterRef.current = master;

      // Soft warm low-pass filter for mysterious velvet tone
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, ctx.currentTime);
      filter.connect(master);

      // Gentle shrine pad chord (D3 + A3 + Eb4 faint detune)
      const droneFreqs = [146.83, 220.0, 293.66];
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.16, ctx.currentTime);
      droneGain.connect(filter);

      droneFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime(idx === 2 ? 4 : idx === 0 ? -3 : 0, ctx.currentTime);
        osc.connect(droneGain);
        osc.start();
        droneOscsRef.current.push(osc);
      });

      // Delicate distant wind-chime / koto-like pentatonic notes
      const playChime = () => {
        const currentCtx = ctxRef.current;
        const currentMaster = masterRef.current;
        if (!currentCtx || !currentMaster || currentCtx.state !== "running") return;

        const now = currentCtx.currentTime;
        const freq =
          INSEN_FREQUENCIES[Math.floor(Math.random() * INSEN_FREQUENCIES.length)];
        const osc = currentCtx.createOscillator();
        const overtone = currentCtx.createOscillator();
        const env = currentCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, now);

        const overtoneGain = currentCtx.createGain();
        overtoneGain.gain.setValueAtTime(0.06, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(currentMaster);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 3.6);
        overtone.stop(now + 3.6);
      };

      playChime();
      chimeTimerRef.current = setInterval(() => {
        if (Math.random() > 0.28) playChime();
      }, 2800);

      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  function toggle() {
    if (playing) {
      stopSynth();
      setPlaying(false);
    } else {
      startSynth();
    }
  }

  useEffect(() => {
    if (masterRef.current && ctxRef.current && playing) {
      masterRef.current.gain.setTargetAtTime(
        Math.max(0.001, volume * 0.4),
        ctxRef.current.currentTime,
        0.08
      );
    }
  }, [volume, playing]);

  useEffect(() => {
    return () => stopSynth();
  }, []);

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Mute ambient shrine sound" : "Play ambient shrine sound"}
        className={`group flex items-center gap-2.5 border-2 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-colors shadow-[4px_4px_0px_#0d0a14] ${
          playing
            ? "border-gold bg-euthymia text-gold"
            : "border-electro-line bg-obsidian/95 text-ash hover:border-electro-bright hover:text-paper"
        }`}
      >
        {playing ? (
          <Volume2 className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline">
          {playing ? "Shrine Audio" : "Sound Off"}
        </span>
        {playing && (
          <span aria-hidden="true" className="flex items-end gap-[2px] h-3">
            <motion.span
              animate={{ height: ["35%", "100%", "45%"] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="w-[2px] bg-gold"
            />
            <motion.span
              animate={{ height: ["100%", "40%", "85%"] }}
              transition={{ duration: 0.75, repeat: Infinity }}
              className="w-[2px] bg-electro-glow"
            />
            <motion.span
              animate={{ height: ["50%", "90%", "30%"] }}
              transition={{ duration: 1.05, repeat: Infinity }}
              className="w-[2px] bg-sakura-soft"
            />
          </span>
        )}
      </button>

      <AnimatePresence>
        {showSlider && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.16 }}
            className="hidden sm:flex items-center gap-2 border-2 border-electro-line bg-obsidian/95 px-3 py-2 shadow-[4px_4px_0px_#0d0a14]"
          >
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Background sound volume"
              className="h-1 w-20 accent-gold cursor-pointer"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
