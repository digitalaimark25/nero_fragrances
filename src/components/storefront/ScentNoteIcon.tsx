"use client";

import React from "react";

interface ScentNoteIconProps {
  noteId: string;
  color?: string;
  className?: string;
}

export default function ScentNoteIcon({
  noteId,
  color = "#C5A059",
  className = "w-4 h-4",
}: ScentNoteIconProps) {
  const strokeProps = {
    fill: "none",
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (noteId) {
    case "cinnamon":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M5 17 17 5a2 2 0 1 1 2.8 2.8L7.8 19.8A2 2 0 0 1 5 17Z" />
          <path d="M8 14 15 7" />
          <circle cx="17.5" cy="6.5" r="1" />
        </svg>
      );
    case "cardamom":
    case "tonka-bean":
    case "coffee":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <ellipse cx="12" cy="12" rx="5.5" ry="8" transform="rotate(-25 12 12)" />
          <path d="M9 6.5c2 3.5 4 7.5 6 11" />
        </svg>
      );
    case "black-pepper":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <circle cx="9" cy="14" r="3" />
          <circle cx="15.5" cy="10.5" r="2.5" />
          <circle cx="13" cy="17" r="2" />
        </svg>
      );
    case "saffron":
    case "lavender":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M12 20V8" />
          <path d="M12 12c-3-1-5-3.5-5-6 2.5 0 4.5 1.5 5 4" />
          <path d="M12 12c3-1 5-3.5 5-6-2.5 0-4.5 1.5-5 4" />
          <path d="M12 8c-1.5-2.5-1-4.5 0-6 1 1.5 1.5 3.5 0 6Z" />
        </svg>
      );
    case "ginger":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M6 15c0-3 2.5-4.5 5-4.5 1.5 0 2.5-2 4-2s3 1 3 2.5-1.5 2.5-3 2.5c-1 2.5-3 4.5-6 4.5-2 0-3-1.2-3-3Z" />
          <path d="M10 10.5c-.5-1.5-.5-3 .5-4" />
        </svg>
      );
    case "vanilla":
    case "jasmine":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 4.5c1.6 2 1.6 4 0 5.3-1.6-1.3-1.6-3.3 0-5.3Z" />
          <path d="M19 10c-2.3.2-4 1.3-4.7 3 1.8.8 3.6.2 4.7-3Z" />
          <path d="M16.5 18.5c-1.8-1.4-2.5-3.2-2-4.9 1.7.4 2.8 2 2 4.9Z" />
          <path d="M7.5 18.5c-.8-2.9.3-4.5 2-4.9.5 1.7-.2 3.5-2 4.9Z" />
          <path d="M5 10c1.1 3.2 2.9 3.8 4.7 3-.7-1.7-2.4-2.8-4.7-3Z" />
        </svg>
      );
    case "caramel":
    case "honey":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M12 3.5c3.5 4.6 5.5 7.8 5.5 11a5.5 5.5 0 1 1-11 0c0-3.2 2-6.4 5.5-11Z" />
          <path d="M10 15.5a2.5 2.5 0 0 0 2.5 2.2" />
        </svg>
      );
    case "amber":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <polygon points="12 3 19 8.5 16.5 18.5 7.5 18.5 5 8.5" />
          <path d="M12 3v15.5M5 8.5h14" />
        </svg>
      );
    case "oud":
    case "sandalwood":
    case "cedarwood":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <rect x="4" y="8" width="16" height="8" rx="3" />
          <path d="M8 12h6M10 10v4" />
        </svg>
      );
    case "smoky-woods":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M8 19c0-2.5 2-3.5 2-6s-2-3.5-2-6" />
          <path d="M14 19c0-2.5 2-3.5 2-6s-2-3.5-2-6" />
          <path d="M5 20h14" />
        </svg>
      );
    case "coconut":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="10.5" cy="11" r="0.6" />
          <circle cx="13.5" cy="11" r="0.6" />
        </svg>
      );
    case "pineapple":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <ellipse cx="12" cy="14.5" rx="5" ry="6" />
          <path d="M12 8.5 9.5 4M12 8.5V3.5M12 8.5 14.5 4" />
          <path d="M8.5 12.5 15.5 16.5M15.5 12.5 8.5 16.5" />
        </svg>
      );
    case "bergamot":
    case "citrus":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <circle cx="12" cy="13" r="6.5" />
          <path d="M12 6.5V19.5M5.5 13H18.5M7.4 8.4l9.2 9.2M16.6 8.4l-9.2 9.2" />
          <path d="M12 6.5c0-1.5 1.2-2.5 2.8-2.5" />
        </svg>
      );
    case "sea-salt":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M3.5 14c2-2 4-2 6 0s4 2 6 0 4-2 5 0" />
          <path d="M3.5 18c2-2 4-2 6 0s4 2 6 0 4-2 5 0" />
          <path d="M12 4.5 14.5 7 12 9.5 9.5 7Z" />
        </svg>
      );
    case "rose":
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M12 13a3 3 0 1 0-3-3c0 2.5 2 4.5 4.5 4.5A5.5 5.5 0 0 0 19 9c0-3-2.5-5-6-5S7 6.5 7 10.5c0 4 3 7 5 9.5" />
          <path d="M12 20v-4" />
        </svg>
      );
    case "white-musk":
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
          <path d="M12 4 14 10 20 12 14 14 12 20 10 14 4 12 10 10Z" />
        </svg>
      );
  }
}
