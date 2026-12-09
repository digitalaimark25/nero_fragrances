"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";

interface HeroSectionProps {
  onOneClickOrder: () => void;
}

export default function HeroSection({ onOneClickOrder }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#FAF7F2] border-b border-[#1C1917]/8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 order-2 lg:order-1 text-left"
          >
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#A6823C] mb-3 sm:mb-4">
              CRAFTED TO LAST • EXTRAIT DE PARFUM
            </p>

            <h1 className="font-serif text-[40px] sm:text-5xl lg:text-[62px] leading-[1.03] font-medium tracking-[-0.015em] text-[#1C1917]">
              Handcrafted Luxury Fragrances
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-lg leading-relaxed text-[#5C554E] max-w-lg">
              High-concentration craft perfumes made to linger. 12+ hours
              longevity.
            </p>

            {/* Primary & Quick Order CTAs */}
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#scents"
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#2E2926] transition-all shadow-sm active:scale-[0.98]"
              >
                SHOP ALL SCENTS
                <ArrowRight className="w-4 h-4 text-[#C5A059]" />
              </a>

              <button
                type="button"
                onClick={onOneClickOrder}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-[#1C1917] border border-[#1C1917]/12 text-xs font-semibold tracking-[0.1em] transition-all active:scale-[0.98] cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                Order in 1-Click
              </button>
            </div>

            {/* Subtle editorial assurance line */}
            <div className="mt-7 pt-5 border-t border-[#1C1917]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] tracking-[0.14em] uppercase text-[#5C554E]">
              <span>30% Extrait Oil</span>
              <span className="text-[#C5A059]">•</span>
              <span>Cash on Delivery</span>
              <span className="text-[#C5A059]">•</span>
              <span>Free Sample Included</span>
            </div>
          </motion.div>

          {/* Editorial Hero Bottle Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className="lg:col-span-6 order-1 lg:order-2"
          >
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EFEAE2] border border-[#1C1917]/8 shadow-[0_20px_50px_-24px_rgba(28,25,23,0.25)] aspect-[4/3]">
              <img
                src="/images/hero-nero.jpg"
                alt="Nero Extrait de Parfum signature crystal bottle with veined marble sphere cap on travertine stone"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/20 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 bg-[#FAF7F2]/92 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#1C1917]/10">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#A6823C] font-semibold">
                  Signature Flacon
                </p>
                <p className="font-serif text-sm sm:text-base text-[#1C1917]">
                  Hand-finished Travertine Sphere Cap
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
