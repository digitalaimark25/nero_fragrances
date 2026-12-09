"use client";

import React, { useState } from "react";
import { Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenQuiz: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onOpenQuiz,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: "All Scents", href: "#scents" },
    { label: "Discovery Set", href: "#discover-nero" },
    { label: "Client Reviews", href: "#reviews" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#1C1917]/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
          {/* Left: Mobile Menu + Desktop Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-full text-[#1C1917] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
            </button>

            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium tracking-[0.16em] uppercase text-[#1C1917]/80 hover:text-[#1C1917] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Center: Transparent Brand Logo */}
          <Link
            href="/"
            aria-label="Nero Fragrances Home"
            className="flex items-center justify-center py-1"
          >
            <img
              src="/images/nero-logo.png"
              alt="Nero Fragrances"
              className="h-10 sm:h-12 w-auto object-contain select-none"
            />
          </Link>

          {/* Right: Scent Finder + Bag */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenQuiz}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-[#1C1917] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              Scent Finder
            </button>

            <button
              type="button"
              onClick={onOpenQuiz}
              aria-label="Open Scent Finder Quiz"
              className="sm:hidden p-2 rounded-full text-[#1C1917] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
            >
              <Sparkles className="w-5 h-5 stroke-[1.6] text-[#C5A059]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-full hover:bg-[#EFEAE2] text-[#1C1917] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
              {cartCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#1C1917] text-[#FAF7F2] text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-xs lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[80%] max-w-xs h-full bg-[#FAF7F2] p-6 flex flex-col justify-between border-r border-[#1C1917]/10"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#1C1917]/10">
                  <img
                    src="/images/nero-logo.png"
                    alt="Nero Fragrances"
                    className="h-9 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-2 rounded-full hover:bg-[#EFEAE2]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-8 flex flex-col gap-5">
                  {navLinks.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="font-serif text-2xl text-[#1C1917] hover:text-[#C5A059] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenQuiz();
                    }}
                    className="text-left font-serif text-2xl text-[#1C1917] hover:text-[#C5A059] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    Scent Finder Quiz
                    <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-[#1C1917]/10 space-y-2">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C554E]">
                  Cairo Atelier • Egypt
                </p>
                <p className="text-xs text-[#5C554E]">
                  Cash on Delivery • 1–3 Business Days
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
