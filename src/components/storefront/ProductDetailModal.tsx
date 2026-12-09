"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Droplets, ShoppingBag, Star, X, Zap } from "lucide-react";
import ScentNoteIcon from "@/components/storefront/ScentNoteIcon";
import { resolveOrbitNotes } from "@/lib/scentNotes";
import { Product } from "@/types/nero";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: "50ml" | "100ml") => void;
  onBuyNow: (product: Product, size: "50ml" | "100ml") => void;
}

const ORBIT_POSITIONS = [
  { top: "0%", left: "50%" },
  { top: "75%", left: "93.3%" },
  { top: "75%", left: "6.7%" },
];

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [size, setSize] = useState<"50ml" | "100ml">("50ml");
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);

  if (!product) return null;

  const activePrice = size === "100ml" ? product.price100ml : product.price;
  const isSoldOut = product.stockStatus === "Sold Out";
  const orbitNotes = resolveOrbitNotes(product.orbitNotes, product.notes);

  const pyramidTiers = [
    {
      tier: "Top Notes",
      subtitle: "First 15 minutes",
      notes: product.pyramid.top,
      widthClass: "w-[74%]",
    },
    {
      tier: "Heart Notes",
      subtitle: "The true signature",
      notes: product.pyramid.heart,
      widthClass: "w-[88%]",
    },
    {
      tier: "Base Notes",
      subtitle: "12+ hours dry-down",
      notes: product.pyramid.base,
      widthClass: "w-full",
    },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          className="relative w-full max-w-3xl max-h-[92vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-[#1C1917]/12 flex flex-col"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#FAF7F2]/90 backdrop-blur-md border border-[#1C1917]/12 flex items-center justify-center text-[#1C1917] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Scrollable Content */}
          <div className="overflow-y-auto flex-1 pb-24 sm:pb-6">
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Luxury Orbital Bottle Stage */}
              <div
                onMouseEnter={() => setIsOrbitPaused(true)}
                onMouseLeave={() => setIsOrbitPaused(false)}
                onClick={() => setIsOrbitPaused((p) => !p)}
                className={`md:col-span-5 bg-[#EFEAE2] relative min-h-[340px] sm:min-h-[380px] md:min-h-[500px] flex items-center justify-center overflow-hidden px-4 py-8 select-none ${
                  isOrbitPaused ? "nero-orbit-paused" : ""
                }`}
              >
                {/* Champagne-gold ambient aura */}
                <motion.div
                  animate={{ opacity: [0.55, 0.85, 0.55], scale: [0.97, 1.03, 0.97] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute w-72 h-72 rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(197,160,89,0.28) 0%, rgba(197,160,89,0.08) 48%, rgba(239,234,226,0) 74%)",
                  }}
                />

                {/* Stock Badge */}
                <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase ${
                      product.stockStatus === "In Stock"
                        ? "bg-[#FAF7F2]/95 text-[#1C1917]"
                        : product.stockStatus === "Low Stock"
                        ? "bg-[#C5A059] text-[#1C1917]"
                        : "bg-[#1C1917] text-[#FAF7F2]"
                    }`}
                  >
                    {product.stockStatus}
                  </span>
                </div>

                {/* Subtle Orbital Ring + 3 Counter-Rotated Medallions */}
                <div className="relative w-[228px] h-[228px] sm:w-[258px] sm:h-[258px] flex items-center justify-center">
                  {/* Faint Champagne Ring */}
                  <div className="nero-orbit-ring absolute inset-0 rounded-full border border-[#C5A059]/35 shadow-[0_0_24px_rgba(197,160,89,0.16)]">
                    {/* Subtle orbital shimmer dots */}
                    <span className="absolute top-1/2 -left-1 w-2 h-2 -translate-y-1/2 rounded-full bg-[#C5A059]/70 blur-[0.5px]" />
                    <span className="absolute top-1/2 -right-1 w-1.5 h-1.5 -translate-y-1/2 rounded-full bg-[#C5A059]/60" />

                    {orbitNotes.map((note, idx) => {
                      const pos = ORBIT_POSITIONS[idx % ORBIT_POSITIONS.length];
                      return (
                        <div
                          key={note.id}
                          style={{ top: pos.top, left: pos.left }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                        >
                          <div className="nero-orbit-item">
                            <motion.div
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.45, delay: 0.1 + idx * 0.08 }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FAF7F2]/92 backdrop-blur-md border border-[#C5A059]/45 shadow-[0_8px_20px_-6px_rgba(28,25,23,0.22)] whitespace-nowrap"
                            >
                              <ScentNoteIcon
                                noteId={note.id}
                                color={note.accentColor}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                              <span className="text-[11px] font-semibold text-[#1C1917] tracking-[0.02em]">
                                {note.name}
                              </span>
                            </motion.div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Centered Perfume Bottle */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative z-10 w-36 h-48 sm:w-40 sm:h-52 rounded-2xl overflow-hidden border border-[#C5A059]/40 shadow-[0_18px_42px_-16px_rgba(28,25,23,0.35)] bg-[#FAF7F2]"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </motion.div>
                </div>

                {/* Subtle Pause Hint */}
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.16em] uppercase text-[#5C554E]/80 whitespace-nowrap">
                  {isOrbitPaused ? "Orbit Paused • Tap to Resume" : "Hover or Tap to Pause"}
                </span>
              </div>

              {/* Right Details & Scent Pyramid */}
              <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A6823C]">
                    <span>{product.concentration}</span>
                    <span>•</span>
                    <span>{product.category}</span>
                  </div>

                  <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                    {product.name}
                  </h2>

                  <div className="mt-2 flex items-center gap-3 text-xs text-[#5C554E]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1C1917]">
                      <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                      {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                    </span>
                    <span className="text-[#C5A059]">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#A6823C]" />
                      {product.longevity}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#5C554E]">
                    {product.description}
                  </p>

                  {/* Size Selector */}
                  <div className="mt-5">
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#5C554E] mb-2">
                      Select Bottle Size
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(["50ml", "100ml"] as const).map((option) => {
                        const selected = size === option;
                        const optPrice =
                          option === "100ml"
                            ? product.price100ml
                            : product.price;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSize(option)}
                            className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                              selected
                                ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                                : "bg-[#EFEAE2] text-[#1C1917] border-[#1C1917]/12 hover:border-[#C5A059]"
                            }`}
                          >
                            <div>
                              <span className="text-xs font-bold block">
                                {option}
                              </span>
                              <span
                                className={`text-[10px] ${
                                  selected
                                    ? "text-[#FAF7F2]/75"
                                    : "text-[#5C554E]"
                                }`}
                              >
                                {option === "50ml"
                                  ? "Signature Flacon"
                                  : "Atelier Reserve"}
                              </span>
                            </div>
                            <span className="text-xs font-semibold">
                              {optPrice.toLocaleString()} EGP
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Olfactory Scent Pyramid */}
                  <div className="mt-6 pt-5 border-t border-[#1C1917]/10">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1C1917] flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-[#C5A059]" />
                        Olfactory Scent Pyramid
                      </p>
                      <span className="text-[10px] text-[#5C554E]">
                        30% Pure Oil
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      {pyramidTiers.map((item, idx) => (
                        <motion.div
                          key={item.tier}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.35,
                            delay: 0.08 + idx * 0.1,
                          }}
                          className={`${item.widthClass} bg-[#EFEAE2] border border-[#1C1917]/10 rounded-xl px-3.5 py-2.5 text-center`}
                        >
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#A6823C]">
                              {item.tier}
                            </span>
                            <span className="text-[10px] text-[#5C554E]">
                              — {item.subtitle}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#1C1917]">
                            {item.notes.join("  •  ")}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Desktop Inline CTAs */}
                  <div className="hidden sm:flex items-center justify-between gap-3 mt-6 pt-5 border-t border-[#1C1917]/10">
                    <div>
                      <p className="text-[10px] tracking-[0.16em] uppercase text-[#5C554E]">
                        Total ({size})
                      </p>
                      <p className="text-xl font-bold text-[#1C1917]">
                        {activePrice.toLocaleString()} EGP
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => {
                          onAddToCart(product, size);
                          onClose();
                        }}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-[#1C1917] text-xs font-semibold border border-[#1C1917]/12 transition-colors disabled:opacity-45 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => {
                          onBuyNow(product, size);
                          onClose();
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-[#C5A059] fill-[#C5A059]" />
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Mobile Action Bar */}
          <div className="sm:hidden fixed bottom-0 inset-x-0 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#1C1917]/12 px-4 py-3 flex items-center justify-between gap-2.5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C554E]">
                {size} •{" "}
                <span className="inline-flex items-center gap-0.5 text-[#A6823C]">
                  <Check className="w-3 h-3" /> Free sample
                </span>
              </p>
              <p className="text-base font-bold text-[#1C1917]">
                {activePrice.toLocaleString()} EGP
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => {
                  onAddToCart(product, size);
                  onClose();
                }}
                className="px-4 py-2.5 rounded-full bg-[#EFEAE2] text-[#1C1917] border border-[#1C1917]/12 text-xs font-semibold disabled:opacity-45"
              >
                Add
              </button>
              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => {
                  onBuyNow(product, size);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold disabled:opacity-45"
              >
                <Zap className="w-3.5 h-3.5 text-[#C5A059] fill-[#C5A059]" />
                Buy Now
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
