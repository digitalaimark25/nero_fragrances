"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  resolveBottleCutoutUrl,
  resolveOrbitNoteAssets,
} from "@/lib/scentNotesData";
import { Product } from "@/types/nero";

interface ProductImageContainerProps {
  product: Product;
}

export default function ProductImageContainer({
  product,
}: ProductImageContainerProps) {
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState(0); // 0 .. 2*PI continuous angle

  const orbitNotes = resolveOrbitNoteAssets(product.orbitNotes, product.notes);
  const { cutoutUrl, isExactCutout } = resolveBottleCutoutUrl(
    product.slug || product.id,
    product.imageUrl
  );

  // Smooth 20-second continuous elliptical 3D orbit using requestAnimationFrame
  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();
    const PERIOD_MS = 20000;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      if (!paused) {
        setPhase((prev) => (prev + (dt / PERIOD_MS) * Math.PI * 2) % (Math.PI * 2));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => setPaused((p) => !p)}
      className="relative w-full h-full min-h-[380px] sm:min-h-[440px] md:min-h-[520px] bg-[#EFEAE2] overflow-hidden flex items-center justify-center select-none cursor-pointer"
    >
      {/* LAYER 1 (z-0): Natural Studio Stone Background, Pedestal & Atmospheric Shimmer */}
      <img
        src="/images/studio-pedestal-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center z-0 pointer-events-none"
      />

      {/* Subtle warm atmospheric radial light behind bottle */}
      <motion.div
        animate={{ opacity: [0.45, 0.75, 0.45] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(197,160,89,0.22) 0%, rgba(250,247,242,0.04) 45%, transparent 72%)",
        }}
      />

      {/* LAYER 2 (z-10): Orbiting Photorealistic Natural Ingredients BEHIND the Bottle */}
      <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
        {orbitNotes.map((note, idx) => {
          const angle = phase + (idx * Math.PI * 2) / 3;
          // Elliptical 3D path: wide horizontal sweep, gentle vertical tilt
          const x = Math.sin(angle) * 124; // left <-> right
          const depth = Math.cos(angle); // +1 = rear behind bottle, -1 = side/front-flank
          const y = -depth * 54 - 22; // gentle vertical arc centered around upper/mid bottle

          // When passing behind bottle (depth > 0): scale down to 0.74, soften focus, reduce opacity slightly
          const normalizedRear = Math.max(0, depth); // 0..1 when behind
          const scale = 1.0 - normalizedRear * 0.26; // 1.0 -> 0.74
          const opacity = 0.98 - normalizedRear * 0.24; // 0.98 -> 0.74
          const blurPx = normalizedRear * 1.1; // 0px -> 1.1px

          return (
            <div
              key={note.id}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                opacity,
                filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "none",
                zIndex: 10,
              }}
              className="absolute flex flex-col items-center will-change-transform"
            >
              <img
                src={note.imageUrl}
                alt={note.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_12px_18px_rgba(28,25,23,0.28)]"
              />
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F2]/85 backdrop-blur-md border border-[#C5A059]/35 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1C1917] shadow-xs whitespace-nowrap">
                {note.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* LAYER 3 (z-20): Foreground Perfume Bottle Cutout Resting on Pedestal */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex items-end justify-center pointer-events-none translate-y-4 sm:translate-y-5"
      >
        {isExactCutout ? (
          <img
            src={cutoutUrl}
            alt={`${product.name} — Nero Extrait de Parfum`}
            className="w-44 sm:w-52 md:w-56 h-auto object-contain drop-shadow-[0_22px_28px_rgba(28,25,23,0.34)]"
          />
        ) : (
          <div className="w-44 h-60 sm:w-48 sm:h-64 rounded-2xl overflow-hidden border border-[#C5A059]/40 shadow-[0_22px_34px_-12px_rgba(28,25,23,0.4)] bg-[#FAF7F2]">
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
