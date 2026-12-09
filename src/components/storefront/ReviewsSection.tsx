"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck, Star } from "lucide-react";
import { CLIENT_REVIEWS } from "@/lib/seed-data";

export default function ReviewsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (offset: number) => {
    scrollRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section
      id="reviews"
      className="bg-[#EFEAE2]/60 border-y border-[#1C1917]/8 py-12 sm:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#A6823C]">
              VERIFIED CLIENT NOTES
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
              Loved Across Egypt
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-340)}
              aria-label="Scroll reviews left"
              className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12 flex items-center justify-center hover:border-[#C5A059] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(340)}
              aria-label="Scroll reviews right"
              className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12 flex items-center justify-center hover:border-[#C5A059] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {CLIENT_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="snap-start shrink-0 w-[85%] sm:w-[360px] bg-[#FAF7F2] rounded-2xl p-6 border border-[#1C1917]/10 flex flex-col justify-between shadow-[0_6px_24px_-16px_rgba(28,25,23,0.16)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]"
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#A6823C]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </div>

                <blockquote className="mt-4 font-serif text-xl leading-snug text-[#1C1917]">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-5 pt-4 border-t border-[#1C1917]/8 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#1C1917]">
                    {review.author}
                  </p>
                  <p className="text-[11px] text-[#5C554E]">{review.city}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#EFEAE2] text-[10px] font-medium text-[#1C1917]">
                  {review.scent}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
