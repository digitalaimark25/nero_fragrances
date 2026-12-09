"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Sparkles, X } from "lucide-react";
import { Product } from "@/types/nero";

interface DiscoverySetSectionProps {
  products: Product[];
  onAddDiscoverySet: (selectedNames: string[]) => void;
}

export default function DiscoverySetSection({
  products,
  onAddDiscoverySet,
}: DiscoverySetSectionProps) {
  const available = useMemo(
    () => products.filter((p) => p.stockStatus !== "Sold Out"),
    [products]
  );

  const defaultSelection = useMemo(() => {
    const names = available.slice(0, 3).map((p) => p.name);
    while (names.length < 3 && available.length > 0) {
      names.push(available[0].name);
    }
    return names;
  }, [available]);

  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeSlots =
    selectedSlots.length > 0 ? selectedSlots : defaultSelection;

  const handleTogglePick = (name: string) => {
    const current = [...activeSlots];
    const emptyOrReplaceIdx = current.length < 3 ? current.length : -1;
    if (emptyOrReplaceIdx >= 0) {
      current.push(name);
      setSelectedSlots(current);
      return;
    }
    // Replace oldest slot seamlessly so tapping feels fluid
    const next = [current[1], current[2], name];
    setSelectedSlots(next);
  };

  const handleRemoveSlot = (idx: number) => {
    const next = activeSlots.filter((_, i) => i !== idx);
    setSelectedSlots(next);
  };

  const handleAddSet = () => {
    if (activeSlots.length < 3) return;
    onAddDiscoverySet(activeSlots.slice(0, 3));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section
      id="discover-nero"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 overflow-hidden shadow-[0_14px_40px_-24px_rgba(28,25,23,0.22)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Editorial Photo */}
          <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[340px] bg-[#E6DFD3]">
            <img
              src="/images/discovery-set.jpg"
              alt="Discover Nero 3-Scent Sample Set in linen gift box"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1C1917] text-[#FAF7F2] text-[10px] font-semibold tracking-[0.18em] uppercase">
              250 EGP • 3 × 5ml Vials
            </div>
          </div>

          {/* Interactive Builder */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#A6823C] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                DISCOVER NERO
              </p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                Build Your 3-Scent Sample Set for 250 EGP
              </h2>
              <p className="mt-2 text-sm text-[#5C554E] leading-relaxed">
                Test our Extrait de Parfum concentration on your own skin
                before choosing a full bottle. Pick any 3 vials below.
              </p>

              {/* 3 Selected Vial Slots */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {[0, 1, 2].map((slotIdx) => {
                  const chosen = activeSlots[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      className={`relative rounded-xl px-3 py-2.5 border transition-all ${
                        chosen
                          ? "bg-[#FAF7F2] border-[#C5A059]/60"
                          : "bg-[#FAF7F2]/50 border-dashed border-[#1C1917]/20"
                      }`}
                    >
                      <span className="text-[9px] font-bold tracking-[0.18em] uppercase text-[#A6823C] block">
                        Vial 0{slotIdx + 1}
                      </span>
                      <div className="mt-0.5 flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-[#1C1917] truncate">
                          {chosen || "Pick scent"}
                        </span>
                        {chosen && activeSlots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(slotIdx)}
                            aria-label={`Remove vial ${slotIdx + 1}`}
                            className="text-[#5C554E] hover:text-[#1C1917] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Fragrance Picker Pills */}
              <div className="mt-4">
                <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#5C554E] mb-2">
                  Tap to add or swap vials:
                </p>
                <div className="flex flex-wrap gap-2">
                  {available.map((p) => {
                    const countInSet = activeSlots.filter(
                      (s) => s === p.name
                    ).length;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleTogglePick(p.name)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-[0.97] ${
                          countInSet > 0
                            ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                            : "bg-[#FAF7F2] text-[#1C1917] border-[#1C1917]/15 hover:border-[#C5A059]"
                        }`}
                      >
                        <Plus className="w-3 h-3 text-[#C5A059]" />
                        {p.name}
                        {countInSet > 0 && (
                          <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#C5A059] text-[#1C1917] text-[10px] font-bold">
                            ×{countInSet}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* One-Tap Bundle Add */}
            <div className="mt-6 pt-5 border-t border-[#1C1917]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#1C1917]">
                  3 × 5ml Extrait Atomizers (Up to 180 sprays)
                </p>
                <p className="text-[11px] text-[#5C554E]">
                  Includes gift linen pouch &amp; Cash on Delivery eligibility
                </p>
              </div>
              <button
                type="button"
                disabled={activeSlots.length < 3}
                onClick={handleAddSet}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold tracking-[0.1em] uppercase transition-all disabled:opacity-40 cursor-pointer active:scale-[0.98]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-[#C5A059]" />
                    Added to Bag
                  </>
                ) : (
                  <>Add 3-Scent Set — 250 EGP</>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
