"use client";

import React from "react";

interface AnnouncementMarqueeProps {
  text: string;
}

export default function AnnouncementMarquee({ text }: AnnouncementMarqueeProps) {
  const cleanText =
    text?.trim() ||
    "✦ FAST SHIPPING ACROSS EGYPT • CASH ON DELIVERY • FREE SAMPLE WITH EVERY BOTTLE ✦";

  return (
    <div className="w-full overflow-hidden bg-[#1C1917] text-[#FAF7F2] border-b border-[#C5A059]/25 py-2 select-none">
      <div className="animate-nero-marquee flex items-center whitespace-nowrap">
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={idx}
            className="mx-6 text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-[#FAF7F2]/95"
          >
            {cleanText}
          </span>
        ))}
      </div>
    </div>
  );
}
