"use client";

import React from "react";
import { ShoppingBag, Star, Zap } from "lucide-react";
import { Product } from "@/types/nero";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export default function ProductCard({
  product,
  onSelect,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const isSoldOut = product.stockStatus === "Sold Out";

  return (
    <article className="group flex flex-col bg-[#EFEAE2] rounded-2xl overflow-hidden border border-[#1C1917]/8 hover:border-[#C5A059]/60 transition-all duration-300 shadow-[0_8px_28px_-16px_rgba(28,25,23,0.16)]">
      {/* Portrait Bottle Image */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#E6DFD3] cursor-pointer text-left block"
      >
        <img
          src={product.image || product.imageUrl || "/images/cinnamon-rush.jpg"}
          alt={`${product.name} — Nero Extrait de Parfum`}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />

        {/* Stock Badge */}
        {product.stockStatus !== "In Stock" && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase pointer-events-none ${
              isSoldOut
                ? "bg-[#1C1917] text-[#FAF7F2]"
                : "bg-[#FAF7F2]/95 text-[#A6823C] border border-[#C5A059]/40"
            }`}
          >
            {product.stockStatus}
          </span>
        )}

        {/* Vibe Tag */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FAF7F2]/90 backdrop-blur-xs text-[#1C1917] text-[10px] font-medium tracking-[0.1em] uppercase pointer-events-none">
          {product.category}
        </span>

        {/* Quick Inspect Overlay Hint */}
        <div className="hidden sm:flex absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#1C1917]/40 via-[#1C1917]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 justify-center pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-[#FAF7F2]/95 text-[#1C1917] text-[10px] font-semibold tracking-[0.16em] uppercase">
            View Scent Pyramid
          </span>
        </div>
      </button>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A6823C]">
            {product.concentration || "EXTRAIT DE PARFUM"} •{" "}
            {product.gender === "for-her" ? "FOR HER" : "FOR HIM"}
          </p>

          <div className="mt-1 flex items-baseline justify-between gap-2">
            <h3
              onClick={() => onSelect(product)}
              className="font-serif text-2xl sm:text-[26px] leading-tight font-medium text-[#1C1917] cursor-pointer hover:text-[#A6823C] transition-colors"
            >
              {product.name}
            </h3>
            <span className="text-[11px] font-medium text-[#5C554E] whitespace-nowrap">
              60 ml
            </span>
          </div>

          {product.inspiredBy && (
            <div className="mt-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/10 text-[10px] tracking-wide text-[#5C554E]">
                Inspired by{" "}
                <strong className="font-semibold text-[#1C1917]">
                  {product.inspiredBy}
                </strong>
              </span>
            </div>
          )}

          {/* Scent Note Pills */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.notes.slice(0, 4).map((note) => (
              <span
                key={note}
                className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/10 text-[11px] text-[#5C554E]"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Rating & Price Row */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
              <span className="text-xs font-semibold text-[#1C1917]">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-[#5C554E]">
                ({product.reviewCount})
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <span className="text-xs text-[#5C554E] line-through">
                    {product.compareAtPrice.toLocaleString()}
                  </span>
                )}
              <span className="text-base sm:text-lg font-bold text-[#1C1917]">
                {product.price.toLocaleString()} EGP
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3.5 border-t border-[#1C1917]/10 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#FAF7F2] hover:bg-white text-[#1C1917] border border-[#1C1917]/15 text-xs font-semibold transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Cart
          </button>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => onBuyNow(product)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
          >
            <Zap className="w-3.5 h-3.5 text-[#C5A059] fill-[#C5A059]" />
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
