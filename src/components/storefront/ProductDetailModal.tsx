"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Clock,
  Droplets,
  Gift,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  Zap,
} from "lucide-react";
import ProductOrbitStage from "@/components/storefront/ProductOrbitStage";
import { DEFAULT_PERKS_BANNER } from "@/lib/seed-data";
import {
  PerkIcon,
  PerkItem,
  Product,
  ScentNoteItem,
} from "@/types/nero";

const emptySubscribe = () => () => {};

interface ProductDetailModalProps {
  product: Product | null;
  perksBanner?: PerkItem[];
  scentNotes?: ScentNoteItem[];
  onClose: () => void;
  onAddToCart: (product: Product, size: "60ml") => void;
  onBuyNow: (product: Product, size: "60ml") => void;
}

function renderPerkIcon(icon: PerkIcon) {
  switch (icon) {
    case "gift":
      return <Gift className="w-4 h-4 text-[#A6823C] shrink-0" />;
    case "truck":
      return <Truck className="w-4 h-4 text-[#A6823C] shrink-0" />;
    case "refresh":
      return <RefreshCw className="w-4 h-4 text-[#A6823C] shrink-0" />;
    default:
      return <Sparkles className="w-4 h-4 text-[#A6823C] shrink-0" />;
  }
}

export default function ProductDetailModal({
  product,
  perksBanner,
  scentNotes,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [selectedNoteKey, setSelectedNoteKey] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [product]);

  if (!mounted || !product) return null;

  const activePrice = product.price;
  const isSoldOut = product.stockStatus === "Sold Out";
  const activePerks =
    perksBanner && perksBanner.length > 0
      ? perksBanner.filter((p) => p.text.trim())
      : DEFAULT_PERKS_BANNER;
  const pyramidIngredients = product.pyramidIngredients || [];
  const selectedIngredient =
    pyramidIngredients.find(
      (ing) => `${product.id}:${ing.noteId}` === selectedNoteKey
    ) || null;

  const pyramidTiers = [
    {
      key: "top" as const,
      tier: "Top Notes",
      subtitle: "First 15 minutes",
      notes: product.pyramid.top,
      widthClass: "w-[74%]",
    },
    {
      key: "heart" as const,
      tier: "Heart Notes",
      subtitle: "The true signature",
      notes: product.pyramid.heart,
      widthClass: "w-[88%]",
    },
    {
      key: "base" as const,
      tier: "Base Notes",
      subtitle: "12+ hours dry-down",
      notes: product.pyramid.base,
      widthClass: "w-full",
    },
  ];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-[#1C1917]/60 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4"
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
          className="relative w-full h-full md:h-auto md:max-h-[90vh] md:max-w-2xl bg-[#FAF7F2] md:rounded-3xl flex flex-col overflow-hidden shadow-2xl border-0 md:border md:border-[#1C1917]/12"
        >
          {/* Always-Visible Floating Close Button with iOS Safe Area */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-50 w-10 h-10 rounded-full bg-[#FAF7F2]/95 shadow-md border border-[#1C1917]/15 flex items-center justify-center text-[#1C1917] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Smoothly Scrollable Middle Content */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left 3D Wrap-Around Orbiting Ingredients Stage + Gallery Strip */}
              <div className="md:col-span-5">
                <ProductOrbitStage
                  key={product.id}
                  product={product}
                  scentNotes={scentNotes}
                />
              </div>

              {/* Right Details & Scent Pyramid */}
              <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A6823C]">
                    <span>{product.concentration}</span>
                    <span>•</span>
                    <span>{product.category}</span>
                    <span>•</span>
                    <span>
                      {product.gender === "for-her" ? "FOR HER" : "FOR HIM"}
                    </span>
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

                  {product.inspiredBy && (
                    <div className="mt-3">
                      <span className="inline-block bg-[#EFEAE2] border border-[#1C1917]/10 text-[#1C1917] px-3.5 py-1.5 rounded-full text-xs tracking-wide">
                        Inspired by{" "}
                        <strong className="font-semibold">
                          {product.inspiredBy}
                        </strong>
                      </span>
                    </div>
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-[#5C554E]">
                    {product.description}
                  </p>

                  {/* Standardized 60ml Signature Size Summary */}
                  <div className="mt-5 flex items-center justify-between px-4 py-3 rounded-xl bg-[#EFEAE2] border border-[#1C1917]/12">
                    <div>
                      <span className="text-xs font-bold text-[#1C1917] block">
                        60ml Signature Flacon
                      </span>
                      <span className="text-[10px] text-[#5C554E]">
                        Extrait de Parfum • 30% Pure Oil
                      </span>
                    </div>
                    <span className="text-sm font-bold text-[#1C1917]">
                      {activePrice.toLocaleString()} EGP
                    </span>
                  </div>

                  {/* Desktop Inline CTAs */}
                  <div className="hidden sm:flex items-center justify-between gap-3 mt-5">
                    <div>
                      <p className="text-[10px] tracking-[0.16em] uppercase text-[#5C554E]">
                        Total (60ml)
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
                          onAddToCart(product, "60ml");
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
                          onBuyNow(product, "60ml");
                          onClose();
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-[#C5A059] fill-[#C5A059]" />
                        Buy Now
                      </button>
                    </div>
                  </div>

                  {/* Admin-Editable Luxury Perks Banner */}
                  {activePerks.length > 0 && (
                    <div className="mt-5 bg-[#EFEAE2]/70 border border-[#1C1917]/10 p-4 rounded-2xl space-y-2.5">
                      {activePerks.map((perk) => (
                        <div
                          key={perk.id}
                          className="flex items-center gap-2.5 text-xs text-[#1C1917]"
                        >
                          {renderPerkIcon(perk.icon)}
                          <span className="font-medium">{perk.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive Ingredient Thumbnails + Olfactory Scent Pyramid */}
                  <div className="mt-6 pt-5 border-t border-[#1C1917]/10">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1C1917] flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-[#C5A059]" />
                        Olfactory Scent Pyramid
                      </p>
                      <span className="text-[10px] text-[#5C554E]">
                        {pyramidIngredients.length > 0
                          ? "Tap a note to highlight"
                          : "30% Pure Oil"}
                      </span>
                    </div>

                    {pyramidIngredients.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {pyramidIngredients.map((ing) => {
                          const isSelected =
                            selectedIngredient?.noteId === ing.noteId;
                          return (
                            <button
                              key={ing.noteId}
                              type="button"
                              onClick={() => {
                                const nextKey = `${product.id}:${ing.noteId}`;
                                setSelectedNoteKey((curr) =>
                                  curr === nextKey ? null : nextKey
                                );
                              }}
                              className={`rounded-xl p-2 flex flex-col items-center gap-1.5 min-w-[64px] border transition-all duration-200 cursor-pointer ${
                                isSelected
                                  ? "bg-[#C5A059]/15 border-[#C5A059] ring-1 ring-[#C5A059]/40"
                                  : "bg-[#EFEAE2]/80 border-[#1C1917]/10 hover:border-[#C5A059]/60"
                              }`}
                            >
                              <img
                                src={ing.imageUrl}
                                alt={ing.name}
                                className="w-8 h-8 object-contain"
                              />
                              <span className="text-[10px] font-semibold text-[#1C1917] leading-none">
                                {ing.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-col items-center gap-2">
                      {pyramidTiers.map((item, idx) => {
                        const isHighlighted =
                          selectedIngredient?.tier === item.key;
                        return (
                          <motion.div
                            key={item.tier}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.35,
                              delay: 0.08 + idx * 0.1,
                            }}
                            className={`${
                              item.widthClass
                            } rounded-xl px-3.5 py-2.5 text-center border transition-all duration-300 ${
                              isHighlighted
                                ? "border-[#C5A059] bg-[#C5A059]/10 ring-1 ring-[#C5A059]/40"
                                : "bg-[#EFEAE2] border-[#1C1917]/10"
                            }`}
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
                              {item.notes.map((noteName, nIdx) => {
                                const matchesNote =
                                  isHighlighted &&
                                  selectedIngredient &&
                                  noteName
                                    .toLowerCase()
                                    .includes(
                                      selectedIngredient.name.toLowerCase()
                                    );
                                return (
                                  <React.Fragment key={`${noteName}-${nIdx}`}>
                                    {nIdx > 0 && "  •  "}
                                    <span
                                      className={
                                        matchesNote
                                          ? "font-bold text-[#A6823C] underline underline-offset-2"
                                          : undefined
                                      }
                                    >
                                      {noteName}
                                    </span>
                                  </React.Fragment>
                                );
                              })}
                            </p>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pinned Bottom Mobile Action Bar */}
          <div className="sm:hidden shrink-0 bg-[#FAF7F2] border-t border-[#1C1917]/10 px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2.5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C554E]">
                60ML •{" "}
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
                  onAddToCart(product, "60ml");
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
                  onBuyNow(product, "60ml");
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
    </AnimatePresence>,
    document.body
  );
}
