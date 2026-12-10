"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import {
  resolveBottleCutoutUrl,
  resolveOrbitNoteAssets,
} from "@/lib/scentNotesData";
import { Product, ScentNoteItem } from "@/types/nero";

interface ProductOrbitStageProps {
  product: Product;
  scentNotes?: ScentNoteItem[];
}

const TILT_RAD = (-25 * Math.PI) / 180; // -25deg diagonal orbital plane
const COS_TILT = Math.cos(TILT_RAD);
const SIN_TILT = Math.sin(TILT_RAD);

export default function ProductOrbitStage({
  product,
  scentNotes,
}: ProductOrbitStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const [stageWidth, setStageWidth] = useState(340);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);

  const gallery = product.galleryImages || [];
  const totalSlides = 1 + gallery.length;

  const orbitNotes = resolveOrbitNoteAssets(
    product.orbitNotes,
    product.notes,
    scentNotes
  );
  const { cutoutUrl } = resolveBottleCutoutUrl(
    product.slug || product.id,
    product.image || product.imageUrl,
    product.hasTransparentBg,
    product.cutoutImage
  );

  // Measure stage width dynamically for proportional orbit radii
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidth(w);
    };

    updateWidth();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => updateWidth());
    observer.observe(el);
    return () => observer.disconnect();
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

  const handleSwipeStart = (clientX: number, clientY: number) => {
    swipeStartRef.current = { x: clientX, y: clientY };
    didSwipeRef.current = false;
  };

  const handleSwipeEnd = (clientX: number, clientY: number) => {
    if (!swipeStartRef.current || totalSlides <= 1) {
      swipeStartRef.current = null;
      return;
    }

    const dx = clientX - swipeStartRef.current.x;
    const dy = clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        setActiveSlide((prev) => Math.min(totalSlides - 1, prev + 1));
      } else {
        setActiveSlide((prev) => Math.max(0, prev - 1));
      }
    }
  };

  const radiusX = stageWidth * 0.31;
  const radiusY = stageWidth * 0.085;
  const staticPhotoUrl = activeSlide > 0 ? gallery[activeSlide - 1] : null;

  return (
    <div className="flex flex-col bg-[#EFEAE2]">
      <div
        ref={stageRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) handleSwipeStart(touch.clientX, touch.clientY);
        }}
        onTouchEnd={(e) => {
          const touch = e.changedTouches[0];
          if (touch) handleSwipeEnd(touch.clientX, touch.clientY);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") {
            handleSwipeStart(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") {
            handleSwipeEnd(e.clientX, e.clientY);
          }
        }}
        onClick={() => {
          if (didSwipeRef.current) {
            didSwipeRef.current = false;
            return;
          }
          if (activeSlide === 0) setPaused((p) => !p);
        }}
        className="relative w-full h-[360px] md:h-[440px] bg-[#EFEAE2] overflow-hidden select-none cursor-pointer touch-pan-y"
      >
        <AnimatePresence mode="wait">
          {staticPhotoUrl ? (
            <motion.img
              key={staticPhotoUrl}
              src={staticPhotoUrl}
              alt={`${product.name} gallery photo ${activeSlide}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <motion.div
              key="orbit-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              {/* LAYER 1 (z-0): Always render Round Travertine Pedestal Studio Backdrop */}
              <img
                src="/pedestal-backdrop.jpg"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover object-bottom z-0 pointer-events-none"
              />

              {/* Unified BottleOrbitAssembly: Bottle Cutout + Contact Shadow + Orbiting Notes */}
              <div
                aria-label="BottleOrbitAssembly"
                className="absolute inset-0 pointer-events-none"
              >
                {/* LAYER 2 (z-10) & LAYER 4 (z-30): Proportional Diagonal 3D Orbiting Ingredients */}
                {orbitNotes.map((note, idx) => {
                  const count = Math.max(1, orbitNotes.length);
                  const theta = phase + (idx * Math.PI * 2) / count;
                  const baseX = Math.cos(theta) * radiusX;
                  const baseY = Math.sin(theta) * radiusY;

                  const x = baseX * COS_TILT - baseY * SIN_TILT;
                  const y = baseX * SIN_TILT + baseY * COS_TILT;

                  const depth = Math.sin(theta); // -1 (far back) -> +1 (front)
                  const isFront = depth >= 0;
                  const zIndex = isFront ? 30 : 10;

                  // Scale: 0.72 in back -> 1.10 in front
                  const scale = isFront
                    ? 0.96 + Math.max(0, depth) * 0.14
                    : 0.72 + (depth + 1) * 0.2;
                  const opacity = isFront ? 1 : 0.74 + (depth + 1) * 0.2;
                  const blurPx = isFront ? 0 : Math.abs(depth) * 1.4;
                  const swayDeg = Math.cos(theta) * 8;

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
                        transform: `translate3d(calc(-50% + ${x.toFixed(
                          1
                        )}px), calc(-50% + ${y.toFixed(
                          1
                        )}px), 0) scale(${scale.toFixed(3)})`,
                        opacity,
                        zIndex,
                      }}
                      className="absolute top-[33.5%] left-1/2 flex items-center justify-center pointer-events-none will-change-transform"
                    >
                      <img
                        src={note.imageUrl}
                        alt={note.name}
                        draggable={false}
                        style={{
                          filter: studioFilter,
                          transform: `rotate(${swayDeg.toFixed(2)}deg)`,
                        }}
                        className="w-14 h-14 md:w-16 md:h-16 object-contain will-change-transform"
                      />
                    </div>
                  );
                })}

                {/* LAYER 3 (z-20): Bottle Cutout Anchored at 32.5% Pedestal Surface + Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-[32%] left-1/2 -translate-x-1/2 z-[15] w-[36%] h-2.5 bg-[#1C1917]/30 blur-md rounded-full pointer-events-none"
                />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute bottom-[32.5%] left-1/2 -translate-x-1/2 z-20 h-[67%] w-full flex items-end justify-center pointer-events-none"
                >
                  <img
                    src={cutoutUrl}
                    alt={`${product.name} — Nero Extrait de Parfum`}
                    draggable={false}
                    className="h-full w-auto max-w-[58%] object-contain object-bottom drop-shadow-[0_18px_24px_rgba(28,25,23,0.22)]"
                  />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Horizontal Thumbnail Strip (only shown when galleryImages has 1+ photos) */}
      {gallery.length > 0 && (
        <div className="px-3 py-2.5 bg-[#FAF7F2] border-t border-[#1C1917]/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {/* Thumbnail 0: Live 3D Orbit Stage */}
          <button
            type="button"
            onClick={() => setActiveSlide(0)}
            className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-[#EFEAE2] flex items-center justify-center ${
              activeSlide === 0
                ? "border-[#1C1917] ring-1 ring-[#C5A059]"
                : "border-[#1C1917]/15 opacity-75 hover:opacity-100"
            }`}
            aria-label="Live 3D Scent Orbit Stage"
          >
            <img
              src={cutoutUrl}
              alt="3D Orbit View"
              className="w-full h-full object-contain p-1"
            />
            <span className="absolute bottom-0.5 inset-x-0.5 rounded bg-[#1C1917]/85 text-[#FAF7F2] text-[8px] font-bold tracking-[0.1em] uppercase text-center py-0.5 flex items-center justify-center gap-0.5">
              <Sparkles className="w-2 h-2 text-[#C5A059]" />
              3D
            </span>
          </button>

          {/* Thumbnails 1+: Static Gallery Images */}
          {gallery.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveSlide(idx + 1)}
              className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-[#EFEAE2] ${
                activeSlide === idx + 1
                  ? "border-[#1C1917] ring-1 ring-[#C5A059]"
                  : "border-[#1C1917]/15 opacity-75 hover:opacity-100"
              }`}
              aria-label={`View gallery photo ${idx + 1}`}
            >
              <img
                src={url}
                alt={`${product.name} ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
