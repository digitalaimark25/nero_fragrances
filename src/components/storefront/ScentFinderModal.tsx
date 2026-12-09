"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Moon,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { Product } from "@/types/nero";

interface ScentFinderModalProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onBuyNow: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

type Occasion = "Day" | "Night" | "Anytime";
type Vibe = "Fresh" | "Sweet & Warm" | "Bold & Smoky";

export default function ScentFinderModal({
  open,
  products,
  onClose,
  onBuyNow,
  onAddToCart,
}: ScentFinderModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [vibe, setVibe] = useState<Vibe | null>(null);

  const recommended = useMemo(() => {
    if (!products.length) return null;

    if (vibe === "Fresh") {
      return (
        products.find((p) => p.category === "Fresh & Tropical") ||
        products.find((p) => p.slug.includes("coconut")) ||
        products[0]
      );
    }

    if (vibe === "Bold & Smoky") {
      return (
        products.find((p) => p.category === "Woody & Oud") ||
        products.find((p) => p.slug.includes("inferno")) ||
        products[0]
      );
    }

    if (vibe === "Sweet & Warm") {
      return (
        products.find(
          (p) =>
            p.category === "Warm & Spicy" || p.category === "Sweet Gourmand"
        ) ||
        products.find((p) => p.slug.includes("cinnamon")) ||
        products[0]
      );
    }

    if (occasion === "Day") {
      return (
        products.find((p) => p.category === "Fresh & Tropical") || products[0]
      );
    }
    if (occasion === "Night") {
      return products.find((p) => p.category === "Woody & Oud") || products[0];
    }
    return products[0];
  }, [products, occasion, vibe]);

  const reset = () => {
    setStep(1);
    setOccasion(null);
    setVibe(null);
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      >
        <motion.div
          initial={{ y: 36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 36, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Nero Scent Finder Quiz"
          className="w-full max-w-lg bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 border border-[#1C1917]/12 shadow-2xl relative"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="p-1.5 rounded-full hover:bg-[#EFEAE2] text-[#1C1917] cursor-pointer"
                  aria-label="Previous step"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#A6823C]">
                Step {step} of 3 • Scent Finder
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close quiz"
              className="w-8 h-8 rounded-full bg-[#EFEAE2] flex items-center justify-center text-[#1C1917] hover:bg-[#E6DFD3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-1 w-full bg-[#EFEAE2] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C5A059] transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>

          {/* Step 1: Occasion */}
          {step === 1 && (
            <div className="mt-6">
              <h3 className="font-serif text-3xl text-[#1C1917]">
                When will you wear it most?
              </h3>
              <p className="mt-1.5 text-sm text-[#5C554E]">
                Every Nero Extrait is formulated for 12+ hour longevity in the
                Egyptian climate.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3">
                {[
                  {
                    value: "Day" as Occasion,
                    title: "Daytime & Sunlit Hours",
                    desc: "Crisp, clean, effortless presence for work or coastal weekends",
                    icon: Sun,
                  },
                  {
                    value: "Night" as Occasion,
                    title: "Evening & Special Nights",
                    desc: "Magnetic sillage for Cairo nights, dinners & celebrations",
                    icon: Moon,
                  },
                  {
                    value: "Anytime" as Occasion,
                    title: "Signature All-Day Wear",
                    desc: "Balanced warmth that transitions seamlessly from morning to midnight",
                    icon: Sparkles,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setOccasion(opt.value);
                        setStep(2);
                      }}
                      className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#EFEAE2] hover:bg-[#E6DFD3] border border-[#1C1917]/10 hover:border-[#C5A059] text-left transition-all cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#A6823C]" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[#1C1917]">
                          {opt.title}
                        </p>
                        <p className="text-xs text-[#5C554E] mt-0.5">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Vibe */}
          {step === 2 && (
            <div className="mt-6">
              <h3 className="font-serif text-3xl text-[#1C1917]">
                Which scent vibe speaks to you?
              </h3>
              <p className="mt-1.5 text-sm text-[#5C554E]">
                Select the mood that feels most like your signature.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3">
                {[
                  {
                    value: "Fresh" as Vibe,
                    title: "Fresh & Sun-Kissed",
                    notes: "Coconut, Pineapple, Fresh Ginger",
                  },
                  {
                    value: "Sweet & Warm" as Vibe,
                    title: "Sweet, Spicy & Addictive",
                    notes: "Ceylon Cinnamon, Caramel, Vanilla, Amberwood",
                  },
                  {
                    value: "Bold & Smoky" as Vibe,
                    title: "Bold, Woody & Mysterious",
                    notes: "Spiced Amber, Smoky Woods, Oud & Vanilla",
                  },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setVibe(opt.value);
                      setStep(3);
                    }}
                    className="p-4 rounded-2xl bg-[#EFEAE2] hover:bg-[#E6DFD3] border border-[#1C1917]/10 hover:border-[#C5A059] text-left transition-all cursor-pointer"
                  >
                    <p className="font-semibold text-sm text-[#1C1917]">
                      {opt.title}
                    </p>
                    <p className="text-xs text-[#A6823C] mt-1 font-medium">
                      Key notes: {opt.notes}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Recommendation */}
          {step === 3 && recommended && (
            <div className="mt-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#A6823C]">
                Your Tailor-Made Match • {occasion} / {vibe}
              </p>

              <div className="mt-3 p-4 rounded-2xl bg-[#EFEAE2] border border-[#C5A059]/40 flex items-center gap-4">
                <img
                  src={recommended.image || recommended.imageUrl}
                  alt={recommended.name}
                  className="w-24 h-32 rounded-xl object-cover shrink-0 border border-[#1C1917]/10"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#A6823C]">
                    {recommended.concentration}
                  </span>
                  <h4 className="font-serif text-2xl text-[#1C1917] leading-tight">
                    {recommended.name}
                  </h4>
                  <p className="text-xs text-[#5C554E] mt-1 line-clamp-2">
                    {recommended.subtitle}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {recommended.notes.slice(0, 3).map((n) => (
                      <span
                        key={n}
                        className="px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[10px] text-[#1C1917]"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-base font-bold text-[#1C1917]">
                    {recommended.price.toLocaleString()} EGP
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(recommended);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-[#1C1917] border border-[#1C1917]/12 text-xs font-semibold cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBuyNow(recommended);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#C5A059] fill-[#C5A059]" />
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                onClick={reset}
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 text-xs text-[#5C554E] hover:text-[#1C1917] py-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake Quiz
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
