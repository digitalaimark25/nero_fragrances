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

const TILT_RAD = (-25 * Math.PI) / 180; // -25deg diagonal orbital plane
const COS_TILT = Math.cos(TILT_RAD);
const SIN_TILT = Math.sin(TILT_RAD);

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

  // Continuous 20-second 3D diagonal elliptical orbit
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

  const radiusX = isMobile ? 114 : 138;
  const radiusY = isMobile ? 28 : 34;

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

      {/* LAYER 2 (z-10) & LAYER 4 (z-30): Diagonal 3D Wrap-Around Orbiting Ingredients */}
      {orbitNotes.map((note, idx) => {
        const theta = phase + (idx * Math.PI * 2) / 3;
        const baseX = Math.cos(theta) * radiusX;
        const baseY = Math.sin(theta) * radiusY;

        // Rotate orbital plane by -25deg (sweeping top-left to bottom-right)
        const x = baseX * COS_TILT - baseY * SIN_TILT;
        const rawY = baseX * SIN_TILT + baseY * COS_TILT;

        const depth = Math.sin(theta); // -1 (far back) -> +1 (front)
        const isFront = !isExactCutout || depth >= 0;
        const y = isExactCutout
          ? rawY - 8
          : Math.abs(Math.sin(theta)) * 26 + 38;

        const zIndex = isFront ? 30 : 10;

        // Scale: 0.68 in back -> 1.12 in front
        const scale = isFront
          ? 0.96 + Math.max(0, depth) * 0.16
          : 0.68 + (depth + 1) * 0.24;
        const opacity = isFront ? 1 : 0.74 + (depth + 1) * 0.2;
        const blurPx = isFront ? 0 : Math.abs(depth) * 1.5;

        // Gentle weightless organic sway (-8deg to +8deg)
        const swayDeg = Math.cos(theta) * 8;

        // Smoothly fade label to 0 when crossing over center of bottle (|x| < 55)
        const absX = Math.abs(x);
        const centerClearance =
          absX < 55 ? 0 : Math.min(1, (absX - 55) / 25);
        const labelOpacity = isFront
          ? centerClearance
          : centerClearance * (0.35 + (depth + 1) * 0.45);

        const studioFilter = [
          "sepia(0.12)",
          "saturate(0.95)",
          "brightness(0.95)",
          "contrast(1.05)",
          "drop-shadow(6px 12px 14px rgba(28, 25, 23, 0.28))",
          blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div
            key={note.id}
            style={{
              transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(
                1
              )}px, 0) scale(${scale.toFixed(3)})`,
              opacity,
              zIndex,
            }}
            className="absolute flex flex-col items-center pointer-events-none will-change-transform"
          >
            <img
              src={note.imageUrl}
              alt={note.name}
              style={{
                filter: studioFilter,
                transform: `rotate(${swayDeg.toFixed(2)}deg)`,
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain will-change-transform"
            />
            <span
              style={{ opacity: labelOpacity }}
              className="mt-1 px-2.5 py-0.5 rounded-full bg-[#1C1917]/40 backdrop-blur-md border border-[#FAF7F2]/15 text-[9px] font-medium uppercase tracking-[0.22em] text-[#FAF7F2]/95 whitespace-nowrap transition-opacity duration-150"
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
