"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Plays `NEXT_PUBLIC_BGM_URL` (an audio file URL the owner supplies) when set;
 * otherwise synthesizes an original Inazuma-inspired ambient piece in the
 * traditional Japanese Hirajoshi / Insen pentatonic scales (koto plucks,
 * airy shakuhachi-style lead, subtle shrine drone, and feedback echo).
 */
const CUSTOM_BGM_URL =
  process.env.NEXT_PUBLIC_BGM_URL?.trim() || "/audio/InazumaTheme.mp3";

// D Hirajoshi / Insen melody motif frequencies (original sequence, Hz)
const KOTO_PATTERNS: number[][] = [
  [293.66, 329.63, 392.0, 440.0, 587.33, 440.0, 392.0, 329.63],
  [293.66, 311.13, 392.0, 440.0, 523.25, 440.0, 392.0, 311.13],
  [220.0, 293.66, 329.63, 440.0, 587.33, 523.25, 440.0, 329.63],
];

const FLUTE_PHRASE: Array<{ freq: number; beat: number; len: number }> = [
  { freq: 587.33, beat: 0, len: 2.8 },
  { freq: 523.25, beat: 3.5, len: 1.6 },
  { freq: 440.0, beat: 5.5, len: 3.2 },
  { freq: 392.0, beat: 9.5, len: 1.8 },
  { freq: 440.0, beat: 12.0, len: 2.6 },
  { freq: 311.13, beat: 15.2, len: 2.8 },
  { freq: 293.66, beat: 18.5, len: 3.8 },
];

export function BgAudioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.38);
  const [showSlider, setShowSlider] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setInterval>>>([]);
  const oscsRef = useRef<OscillatorNode[]>([]);

  function stopAll() {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    timersRef.current.forEach((t) => clearInterval(t));
    timersRef.current = [];
    oscsRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    oscsRef.current = [];
    if (ctxRef.current) {
      void ctxRef.current.close().catch(() => undefined);
      ctxRef.current = null;
      masterRef.current = null;
    }
  }

  function startCustomAudio(): boolean {
    if (!CUSTOM_BGM_URL) return false;
    try {
      let el = audioElRef.current;
      if (!el) {
        el = new Audio(CUSTOM_BGM_URL);
        el.loop = true;
        el.preload = "auto";
        audioElRef.current = el;
      }
      el.volume = Math.min(1, Math.max(0.05, volume));
      void el.play().catch(() => {
        // Fall back smoothly to procedural synth if the URL cannot play
        startInazumaSynth();
      });
      setPlaying(true);
      return true;
    } catch {
      return false;
    }
  }

  function startInazumaSynth() {
    try {
      stopAll();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.001, volume * 0.55),
        ctx.currentTime + 1.0
      );
      master.connect(ctx.destination);
      masterRef.current = master;

      // Subtle atmospheric echo/reverb bus (distant mountain temple feel)
      const delay = ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.38, ctx.currentTime);
      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.36, ctx.currentTime);
      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.setValueAtTime(1600, ctx.currentTime);
      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.34, ctx.currentTime);

      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(master);

      const sendBus = ctx.createGain();
      sendBus.connect(master);
      sendBus.connect(delay);

      // Warm low-pass pad drone (D2 + A2 + D3)
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.setValueAtTime(420, ctx.currentTime);
      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.14, ctx.currentTime);
      padFilter.connect(padGain);
      padGain.connect(master);

      [73.42, 110.0, 146.83].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime(i === 2 ? 3 : -2, ctx.currentTime);
        osc.connect(padFilter);
        osc.start();
        oscsRef.current.push(osc);
      });

      // Plucked koto arpeggio voice
      const pluckKoto = (freq: number, startAt: number, accent = 1) => {
        const currentCtx = ctxRef.current;
        if (!currentCtx || currentCtx.state !== "running") return;

        const osc = currentCtx.createOscillator();
        const harmonic = currentCtx.createOscillator();
        const kotoFilter = currentCtx.createBiquadFilter();
        const env = currentCtx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, startAt);
        harmonic.type = "sawtooth";
        harmonic.frequency.setValueAtTime(freq * 2, startAt);

        const harmGain = currentCtx.createGain();
        harmGain.gain.setValueAtTime(0.12, startAt);

        // Quick bright attack settling into warm wooden decay
        kotoFilter.type = "lowpass";
        kotoFilter.frequency.setValueAtTime(2800, startAt);
        kotoFilter.frequency.exponentialRampToValueAtTime(520, startAt + 1.4);

        env.gain.setValueAtTime(0.0001, startAt);
        env.gain.exponentialRampToValueAtTime(0.22 * accent, startAt + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.1);

        osc.connect(kotoFilter);
        harmonic.connect(harmGain);
        harmGain.connect(kotoFilter);
        kotoFilter.connect(env);
        env.connect(sendBus);

        osc.start(startAt);
        harmonic.start(startAt);
        osc.stop(startAt + 2.2);
        harmonic.stop(startAt + 2.2);
      };

      // Airy shakuhachi-style flute phrase voice with soft vibrato
      const playFlute = (freq: number, startAt: number, dur: number) => {
        const currentCtx = ctxRef.current;
        if (!currentCtx || currentCtx.state !== "running") return;

        const osc = currentCtx.createOscillator();
        const lfo = currentCtx.createOscillator();
        const lfoGain = currentCtx.createGain();
        const fluteFilter = currentCtx.createBiquadFilter();
        const env = currentCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startAt);
        // Gentle expressive pitch bend into the note
        osc.frequency.exponentialRampToValueAtTime(freq * 0.992, startAt);
        osc.frequency.exponentialRampToValueAtTime(freq, startAt + 0.16);

        lfo.type = "sine";
        lfo.frequency.setValueAtTime(5.1, startAt);
        lfoGain.gain.setValueAtTime(3.2, startAt);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        fluteFilter.type = "bandpass";
        fluteFilter.frequency.setValueAtTime(freq * 1.15, startAt);
        fluteFilter.Q.setValueAtTime(1.1, startAt);

        env.gain.setValueAtTime(0.0001, startAt);
        env.gain.exponentialRampToValueAtTime(0.24, startAt + 0.42);
        env.gain.exponentialRampToValueAtTime(0.14, startAt + dur * 0.7);
        env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

        osc.connect(fluteFilter);
        fluteFilter.connect(env);
        env.connect(sendBus);

        osc.start(startAt);
        lfo.start(startAt);
        osc.stop(startAt + dur + 0.1);
        lfo.stop(startAt + dur + 0.1);
      };

      // Schedule koto cycle (~60 BPM eighth-notes)
      let patternIdx = 0;
      let stepIdx = 0;
      const runKotoStep = () => {
        const currentCtx = ctxRef.current;
        if (!currentCtx || currentCtx.state !== "running") return;
        const pattern = KOTO_PATTERNS[patternIdx % KOTO_PATTERNS.length];
        const freq = pattern[stepIdx % pattern.length];
        pluckKoto(freq, currentCtx.currentTime, stepIdx === 0 ? 1.15 : 0.8);
        if (stepIdx === 0) {
          pluckKoto(freq / 2, currentCtx.currentTime, 0.75);
        }
        stepIdx += 1;
        if (stepIdx >= pattern.length) {
          stepIdx = 0;
          patternIdx += 1;
        }
      };

      // Schedule sweeping flute phrase loop
      const scheduleFlutePhrase = () => {
        const currentCtx = ctxRef.current;
        if (!currentCtx || currentCtx.state !== "running") return;
        const base = currentCtx.currentTime + 0.4;
        FLUTE_PHRASE.forEach((n) => {
          playFlute(n.freq, base + n.beat * 0.72, n.len * 0.72);
        });
      };

      runKotoStep();
      scheduleFlutePhrase();

      timersRef.current.push(setInterval(runKotoStep, 680));
      timersRef.current.push(setInterval(scheduleFlutePhrase, 18000));

      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  function toggle() {
    if (playing) {
      stopAll();
      setPlaying(false);
    } else if (!startCustomAudio()) {
      startInazumaSynth();
    }
  }

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = Math.min(1, Math.max(0.05, volume));
    }
    if (masterRef.current && ctxRef.current && playing) {
      masterRef.current.gain.setTargetAtTime(
        Math.max(0.001, volume * 0.55),
        ctxRef.current.currentTime,
        0.08
      );
    }
  }, [volume, playing]);

  useEffect(() => {
    return () => stopAll();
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
        aria-label={playing ? "Mute Inazuma-inspired audio" : "Play Inazuma-inspired audio"}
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
          {playing ? "Inazuma Theme" : "Play Theme"}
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
