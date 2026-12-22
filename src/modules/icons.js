/**
 * Lightweight inline SVG icon library tailored to Anushka's portfolio.
 * Clean, geometric, monochrome/palette-consistent icons (no emojis, no bloat).
 */

const ICONS = {
  // ---- Technologies ----
  cpp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/>
    <path d="M10.8 14.3a3.2 3.2 0 1 1 0-4.6"/>
    <path d="M13.6 12h3M15.1 10.5v3"/>
    <path d="M17.3 12h2.2M18.4 10.9v2.2"/>
  </svg>`,

  python: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3c-2.5 0-4 1-4 3.2V8h5v1H6.5C4.5 9 3 10.6 3 12.8s1.2 3.7 3 3.7h1.5v-1.8c0-1.9 1.4-3.2 3.5-3.2h4c1.5 0 2.5-1.1 2.5-2.5V6.2C17.5 4 15.2 3 12 3Z"/>
    <circle cx="9.8" cy="5.8" r="0.7" fill="currentColor" stroke="none"/>
    <path d="M12 21c2.5 0 4-1 4-3.2V16h-5v-1h6.5c2 0 3.5-1.6 3.5-3.8s-1.2-3.7-3-3.7h-1.5v1.8c0 1.9-1.4 3.2-3.5 3.2h-4c-1.5 0-2.5 1.1-2.5 2.5v2.8c0 2.2 2.3 3.2 5.5 3.2Z"/>
    <circle cx="14.2" cy="18.2" r="0.7" fill="currentColor" stroke="none"/>
  </svg>`,

  c: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/>
    <path d="M15.3 15a4.6 4.6 0 1 1 0-6"/>
  </svg>`,

  mysql: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <ellipse cx="12" cy="5.5" rx="7.5" ry="3"/>
    <path d="M4.5 5.5v6.5c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V5.5"/>
    <path d="M4.5 12v6.5c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V12"/>
  </svg>`,

  html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m4 3 1.6 16L12 21l6.4-2L20 3H4Z"/>
    <path d="M8.5 8h7l-.4 4H9l.3 3 2.7.9 2.7-.9.2-2"/>
  </svg>`,

  css: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m4 3 1.6 16L12 21l6.4-2L20 3H4Z"/>
    <path d="M8 7.5h8l-.5 4.2H9.2"/>
    <path d="M15.5 11.7 15 15.2 12 16.2l-3-1-.2-1.8"/>
  </svg>`,

  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="16 18 22 12 16 6"/>
    <polyline points="8 6 2 12 8 18"/>
  </svg>`,

  // ---- Coding Platforms & Socials ----
  leetcode: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M14.2 4.3 6.7 11.8a3.2 3.2 0 0 0 0 4.5l2.6 2.6a3.2 3.2 0 0 0 4.5 0l3.7-3.7"/>
    <path d="M10.5 8 14 4.5"/>
    <path d="M10.5 14h8.2"/>
  </svg>`,

  codechef: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6.5 10.5a3.5 3.5 0 0 1 2.2-6 4 4 0 0 1 6.6 0 3.5 3.5 0 0 1 2.2 6"/>
    <path d="M7 10.5v5.5a5 5 0 0 0 10 0v-5.5"/>
    <path d="M7 13h10"/>
    <circle cx="10" cy="16" r="0.8" fill="currentColor" stroke="none"/>
    <circle cx="14" cy="16" r="0.8" fill="currentColor" stroke="none"/>
  </svg>`,

  codolio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/>
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/>
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/>
    <path d="M14 19.5V16m3 3.5v-5.5m3 5.5v-3"/>
  </svg>`,

  github: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 19c-4.3 1.3-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>
  </svg>`,

  linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <path d="M8 11v5"/>
    <circle cx="8" cy="8" r="0.8" fill="currentColor" stroke="none"/>
    <path d="M12 16v-5m0 1.8a2.5 2.5 0 0 1 4.5 1.2V16"/>
  </svg>`,

  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5"/>
    <path d="m3.5 6.5 8.5 6 8.5-6"/>
  </svg>`,

  // ---- Hobbies (minimal editorial line art) ----
  badminton: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <ellipse cx="14.5" cy="9.5" rx="5" ry="6.5" transform="rotate(42 14.5 9.5)"/>
    <path d="m10 14-5.5 5.5"/>
    <path d="m3.5 18.5 2 2"/>
    <path d="M12.2 6.8 17.2 11.8"/>
    <path d="M16.8 6.8 11.8 11.8"/>
    <circle cx="6.2" cy="6.2" r="1.4" fill="currentColor" stroke="none"/>
  </svg>`,

  sudoku: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="2"/>
    <path d="M9.17 3.5v17M14.83 3.5v17M3.5 9.17h17M3.5 14.83h17"/>
    <circle cx="6.3" cy="6.3" r="0.9" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none"/>
    <circle cx="17.7" cy="17.7" r="0.9" fill="currentColor" stroke="none"/>
    <circle cx="17.7" cy="6.3" r="0.9" fill="currentColor" stroke="none"/>
  </svg>`,

  reading: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z"/>
    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5Z"/>
    <path d="M5.5 7.5H9M5.5 11H9M15 7.5h3.5M15 11h3.5"/>
  </svg>`,

  // ---- UI Controls ----
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M15 3h6v6"/>
    <path d="M10 14 21 3"/>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
  </svg>`,

  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="12" height="12" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>`,

  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12"/>
  </svg>`,

  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M22 2 11 13"/>
    <path d="M22 2 15 22l-4-9-9-4 20-7Z"/>
  </svg>`,

  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>`,

  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M19 12H5M12 19l-7-7 7-7"/>
  </svg>`,

  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16"/>
    <path d="M3 12A9 9 0 0 1 18.4 5.6L21 8"/>
    <path d="M21 3v5h-5M3 21v-5h5"/>
  </svg>`,

  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <line x1="4" y1="7" x2="20" y2="7"/>
    <line x1="4" y1="12" x2="20" y2="12"/>
    <line x1="4" y1="17" x2="20" y2="17"/>
  </svg>`,

  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <line x1="6" y1="6" x2="18" y2="18"/>
    <line x1="18" y1="6" x2="6" y2="18"/>
  </svg>`,

  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>
  </svg>`,
};

export function getIcon(name) {
  return ICONS[name] || ICONS.code;
}
