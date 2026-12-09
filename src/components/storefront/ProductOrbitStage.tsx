"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  resolveBottleCutoutUrl,
  resolveOrbitNoteAssets,
} from "@/lib/scentNotesData";
import { Product } from "@/types/nero";

interface ProductOrbitStageProps {
  product: Product;
}

export default function ProductOrbitStage({ product }: ProductOrbitStageProps) {
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const orbitNotes = resolveOrbitNoteAssets(product.orbitNotes, product.notes);
  const { cutoutUrl, isExactCutout } = resolveBottleCutoutUrl(
    product.slug || product.id,
    product.imageUrl
  );

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Continuous 20-second 3D elliptical orbit
  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();
    const PERIOD_MS = 20000;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      if (!paused) {
        setPhase(
          (prev) => (prev + (dt / PERIOD_MS) * Math.PI * 2) % (Math.PI * 2)
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  const radiusX = isMobile ? 110 : 132;
  const radiusY = isMobile ? 22 : 28;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => setPaused((p) => !p)}
      className="relative w-full h-full min-h-[380px] sm:min-h-[440px] md:min-h-[520px] bg-[#EFEAE2] overflow-hidden flex items-center justify-center select-none cursor-pointer"
    >
      {/* LAYER 1 (z-0): Warm Studio Travertine Backdrop */}
      <img
        src="/images/studio-pedestal-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center z-0 pointer-events-none"
      />

      {/* LAYER 2 (z-10) & LAYER 4 (z-30): True 3D Wrap-Around Orbiting Ingredients */}
      {orbitNotes.map((note, idx) => {
        const theta = phase + (idx * Math.PI * 2) / 3;
        const x = Math.cos(theta) * radiusX;
        const depth = Math.sin(theta); // -1 (far back) -> +1 (front)

        // If product uses a standard uploaded photo (not a transparent cutout),
        // keep notes cleanly in front along the lower/side arc.
        const isFront = !isExactCutout || depth >= 0;
        const y = isExactCutout
          ? Math.sin(theta) * radiusY - 6
          : Math.abs(Math.sin(theta)) * 28 + 38;

        const zIndex = isFront ? 30 : 10;

        // Front arc (depth >= 0): scale 1.0 -> 1.15, opacity 1, sharp focus
        // Back arc (depth < 0): scale 0.68 -> 0.85, opacity 0.75, subtle depth blur
        const scale = isFront
          ? 1.0 + Math.max(0, depth) * 0.15
          : 0.68 + (depth + 1) * 0.17;
        const opacity = isFront ? 1 : 0.75 + (depth + 1) * 0.15;
        const blurPx = isFront ? 0 : Math.abs(depth) * 1.5;
        const labelOpacity = isFront ? 1 : 0.35 + (depth + 1) * 0.4;

        return (
          <div
            key={note.id}
            style={{
              transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(
                1
              )}px, 0) scale(${scale.toFixed(3)})`,
              opacity,
              filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none",
              zIndex,
            }}
            className="absolute flex flex-col items-center pointer-events-none will-change-transform"
          >
            <img
              src={note.imageUrl}
              alt={note.name}
              className={`w-20 h-20 sm:w-24 sm:h-24 object-contain ${
                isFront
                  ? "drop-shadow-[0_14px_20px_rgba(28,25,23,0.34)]"
                  : "drop-shadow-[0_8px_12px_rgba(28,25,23,0.18)]"
              }`}
            />
            <span
              style={{ opacity: labelOpacity }}
              className="mt-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F2]/90 backdrop-blur-md border border-[#C5A059]/35 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1C1917] shadow-xs whitespace-nowrap"
            >
              {note.name}
            </span>
          </div>
        );
      })}

      {/* LAYER 3 (z-20): Clean Transparent Bottle Cutout Resting on Pedestal */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex flex-col items-center justify-end pointer-events-none translate-y-4 sm:translate-y-5"
      >
        {isExactCutout ? (
          <>
            <img
              src={cutoutUrl}
              alt={`${product.name} — Nero Extrait de Parfum`}
              className="w-44 sm:w-52 md:w-56 h-auto object-contain relative z-10"
            />
            {/* Soft natural grounding shadow at base only */}
            <div
              aria-hidden="true"
              className="w-40 sm:w-48 h-5 -mt-2.5 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(28,25,23,0.42) 0%, rgba(28,25,23,0.12) 55%, transparent 78%)",
              }}
            />
          </>
        ) : (
          <div className="w-44 h-60 sm:w-48 sm:h-64 rounded-2xl overflow-hidden shadow-[0_22px_34px_-12px_rgba(28,25,23,0.4)] bg-[#FAF7F2]">
            <img
              src={cutoutUrl}
              alt={`${product.name} — Nero Extrait de Parfum`}
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
