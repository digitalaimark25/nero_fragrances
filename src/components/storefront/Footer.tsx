"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, ShieldCheck } from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#1C1917] text-[#FAF7F2] pt-14 pb-24 sm:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#FAF7F2]/12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <img
              src="/images/nero-logo-light.png"
              alt="Nero Fragrances"
              className="h-12 w-auto object-contain"
            />
            <p className="text-sm text-[#FAF7F2]/75 leading-relaxed max-w-sm">
              Egyptian artisanal Extrait de Parfum house crafting
              high-concentration scents engineered for 12+ hour projection and
              quiet luxury.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2]/10 hover:bg-[#FAF7F2]/20 text-xs transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5 text-[#C5A059]" />
                @nerofragrances
              </a>
              <a
                href="mailto:orders@nerofragrance.com"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2]/10 hover:bg-[#FAF7F2]/20 text-xs transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#C5A059]" />
                Support
              </a>
            </div>
          </div>

          {/* Collection Links */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
              Atelier Collection
            </p>
            <ul className="space-y-2 text-sm text-[#FAF7F2]/80">
              <li>
                <a href="#scents" className="hover:text-[#C5A059]">
                  Cinnamon Rush
                </a>
              </li>
              <li>
                <a href="#scents" className="hover:text-[#C5A059]">
                  Inferno
                </a>
              </li>
              <li>
                <a href="#scents" className="hover:text-[#C5A059]">
                  Coconut Nero
                </a>
              </li>
              <li>
                <a href="#discover-nero" className="hover:text-[#C5A059]">
                  3-Scent Discovery Set
                </a>
              </li>
            </ul>
          </div>

          {/* Promise & Admin */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
              Egypt Delivery &amp; Care
            </p>
            <div className="space-y-2.5 text-xs text-[#FAF7F2]/75">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                Cairo • Giza • Alexandria • Delta • Upper Egypt
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                Cash on Delivery, InstaPay &amp; Vodafone Cash accepted
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/admin"
                className="text-[11px] tracking-[0.16em] uppercase text-[#FAF7F2]/50 hover:text-[#C5A059] transition-colors"
              >
                Atelier Admin →
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#FAF7F2]/50">
          <p>© {new Date().getFullYear()} Nero Fragrances. Crafted in Egypt.</p>
          <p>Extrait de Parfum • All prices in EGP</p>
        </div>
      </div>
    </footer>
  );
}
