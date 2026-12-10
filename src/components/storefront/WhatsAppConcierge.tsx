"use client";

import React from "react";

interface WhatsAppConciergeProps {
  hidden?: boolean;
}

const WHATSAPP_URL =
  "https://wa.me/201221485939?text=Hello%20Nero%20Fragrances%2C%20I%20would%20like%20to%20ask%20a%20question%20about%20your%20perfumes.";

export default function WhatsAppConcierge({
  hidden = false,
}: WhatsAppConciergeProps) {
  if (hidden) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Nero Fragrances on WhatsApp"
      title="Concierge on WhatsApp"
      className="fixed right-4 bottom-24 md:bottom-6 z-40 w-12 h-12 rounded-full bg-[#1C1917] text-[#FAF7F2] border border-[#C5A059]/40 shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
    >
      <span
        aria-hidden="true"
        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#25D366] ring-2 ring-[#1C1917]"
      />
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-current"
        aria-hidden="true"
      >
        <path d="M12.03 2a9.97 9.97 0 0 0-8.65 14.95L2 22l5.2-1.36A9.97 9.97 0 1 0 12.03 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.08.81.82-3-.2-.31A8.2 8.2 0 1 1 12.03 20.2Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.17-.29.19-.54.06a6.73 6.73 0 0 1-1.98-1.22 7.45 7.45 0 0 1-1.37-1.71c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.41-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.08s.89 2.41 1.02 2.58c.12.16 1.76 2.68 4.26 3.76.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.08.14-1.18-.06-.1-.23-.16-.48-.29Z" />
      </svg>
    </a>
  );
}
