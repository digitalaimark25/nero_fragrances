"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { LIVE_TOAST_EVENTS } from "@/lib/seed-data";

export default function LiveOrderToast() {
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const checkPosition = () => {
      const isDesktop = window.innerWidth >= 768;
      setPastHero(isDesktop || window.scrollY > 380);
    };
    checkPosition();
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition);
    return () => {
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    };
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const startTimer = setTimeout(() => setVisible(true), 3500);
    const cycleTimer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % LIVE_TOAST_EVENTS.length);
        setVisible(true);
      }, 650);
    }, 9000);

    return () => {
      clearTimeout(startTimer);
      clearInterval(cycleTimer);
    };
  }, [dismissed]);

  if (dismissed) return null;

  const event = LIVE_TOAST_EVENTS[index];

  return (
    <AnimatePresence>
      {visible && pastHero && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-20 sm:bottom-6 left-4 z-30 max-w-[290px] bg-[#FAF7F2]/95 backdrop-blur-md border border-[#1C1917]/12 rounded-2xl px-3.5 py-2.5 shadow-lg flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-[#EFEAE2] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#1C1917] leading-snug">
              <span className="font-semibold">{event.name}</span> from{" "}
              <span className="font-medium">{event.city}</span> just ordered{" "}
              <span className="font-serif italic text-sm font-semibold">
                {event.product}
              </span>
            </p>
            <p className="text-[10px] text-[#5C554E] mt-0.5">
              {event.minutesAgo} mins ago • Verified order
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss recent order notification"
            className="p-1 text-[#5C554E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
