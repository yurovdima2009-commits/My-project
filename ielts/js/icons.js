// Line icons (stroke = currentColor) and the section cover drawings.
const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const icons = {
  home: s('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  listening: s('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1"/><rect x="17" y="14" width="4" height="7" rx="1"/>'),
  reading: s('<path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z"/><path d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z"/>'),
  writing: s('<path d="M16 3l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>'),
  speaking: s('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>'),
  quick: s('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  vocab: s('<rect x="3" y="6" width="14" height="14" rx="1"/><path d="M7 3h14v14"/><path d="M7 11h6M7 15h4"/>'),
  progress: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  tips: s('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),
  settings: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  moon: s('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>'),
  check: s('<path d="M4 12l5 5L20 6"/>', 'stroke-width="3"'),
  play: s('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
  pause: s('<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/>'),
  speaker: s('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>'),
  mic: s('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  stop: s('<rect x="6" y="6" width="12" height="12" fill="currentColor"/>'),
  arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  back: s('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  shuffle: s('<path d="M3 6h4l10 12h4M3 18h4l3-3.6M14 9.6 17 6h4M18 3l3 3-3 3M18 15l3 3-3 3"/>'),
  timer: s('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),
  up: s('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: s('<path d="M12 5v14M6 13l6 6 6-6"/>'),
};

// Booklet cover drawings, one per section. They use currentColor for ink and fixed exam red/yellow.
const RED = '#d92b21', HL = '#ffe45c';
export const coverArt = {
  writing: `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g transform="rotate(-7 210 170)">
      <rect x="92" y="40" width="230" height="290" fill="#fff"/>
      ${Array.from({ length: 11 }, (_, i) => `<line x1="108" x2="306" y1="${92 + i * 21}" y2="${92 + i * 21}" stroke="#cfcfca" stroke-width="1.5"/>`).join('')}
      <line x1="128" x2="128" y1="40" y2="330" stroke="${RED}" stroke-width="1.5" opacity=".6"/>
      <path d="M138 88c18-6 30 4 46-2s28-4 42 0 30-2 48 2" stroke="#222" stroke-width="2.4" fill="none"/>
      <path d="M138 109c22-5 40 3 58-1s34 2 52-1" stroke="#222" stroke-width="2.4" fill="none"/>
      <path d="M138 130c14-4 28 3 44 0s26-3 40 1 22-1 38 0" stroke="#222" stroke-width="2.4" fill="none"/>
      <path d="M138 151c20-4 32 3 50-1" stroke="#222" stroke-width="2.4" fill="none"/>
      <rect x="196" y="143" width="70" height="14" fill="${HL}" opacity=".85"/>
      <path d="M138 193c18-6 30 4 46-2s28-4 42 0 30-2 48 2" stroke="#222" stroke-width="2.4" fill="none"/>
      <path d="M138 214c22-5 40 3 58-1s34 2 52-1" stroke="#222" stroke-width="2.4" fill="none"/>
      <ellipse cx="226" cy="215" rx="40" ry="14" stroke="${RED}" stroke-width="3" fill="none" transform="rotate(-4 226 215)"/>
      <path d="M140 262l14 14 26-30" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <text x="190" y="282" font-family="Caveat, cursive" font-size="30" fill="${RED}" font-weight="700">Band 7.5!</text>
    </g>
    <g transform="translate(278 40) rotate(38)">
      <rect x="0" y="0" width="22" height="190" rx="4" fill="${RED}"/>
      <rect x="0" y="150" width="22" height="16" fill="#111"/>
      <path d="M0 190l11 34 11-34z" fill="#e9e2d6"/><path d="M7 212l4 12 4-12z" fill="#111"/>
    </g>
  </svg>`,
  reading: `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g transform="rotate(-5 200 170)">
      <path d="M40 70c60-18 110-14 160 10v240c-50-24-100-28-160-10z" fill="#fff"/>
      <path d="M360 70c-60-18-110-14-160 10v240c50-24 100-28 160-10z" fill="#f2f2ee"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M58 ${104 + i * 20}c40-8 80-6 124 6" stroke="#bdbdb6" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}
      ${Array.from({ length: 10 }, (_, i) => `<path d="M218 ${110 + i * 20}c44-12 84-12 124-6" stroke="#bdbdb6" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}
      <path d="M58 164c40-8 80-6 124 6" stroke="${HL}" stroke-width="13" stroke-linecap="round" fill="none" opacity=".95"/>
      <path d="M218 210c44-12 84-12 124-6" stroke="${HL}" stroke-width="13" stroke-linecap="round" fill="none" opacity=".95"/>
      <text x="62" y="96" font-family="Archivo, sans-serif" font-weight="900" font-size="22" fill="${RED}">A</text>
      <text x="222" y="102" font-family="Archivo, sans-serif" font-weight="900" font-size="22" fill="${RED}">B</text>
    </g>
    <g font-family="Archivo, sans-serif" font-weight="900" font-size="15">
      <rect x="262" y="236" width="118" height="34" fill="#111" stroke="#fff" stroke-width="2"/><text x="272" y="259" fill="#fff">TRUE</text>
      <rect x="250" y="276" width="130" height="34" fill="${RED}"/><text x="260" y="299" fill="#fff">NOT GIVEN</text>
    </g>
  </svg>`,
  listening: `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M110 190v-40a90 90 0 0 1 180 0v40" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round"/>
    <rect x="80" y="170" width="56" height="96" rx="12" fill="${RED}"/>
    <rect x="264" y="170" width="56" height="96" rx="12" fill="${RED}"/>
    ${Array.from({ length: 30 }, (_, i) => { const h = 10 + Math.abs(Math.sin(i * .9) * 60) + (i % 3) * 8; return `<rect x="${20 + i * 12.4}" y="${300 - h / 2}" width="6" height="${h}" rx="3" fill="${i > 10 && i < 19 ? HL : '#fff'}" opacity="${i > 10 && i < 19 ? 1 : .55}"/>`; }).join('')}
    <g font-family="Archivo, sans-serif" font-weight="900" fill="#fff" font-size="16" opacity=".85"><text x="30" y="60">1</text><text x="360" y="60">40</text></g>
  </svg>`,
  speaking: `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M40 60h230a20 20 0 0 1 20 20v90a20 20 0 0 1-20 20H130l-50 40v-40H40a20 20 0 0 1-20-20V80a20 20 0 0 1 20-20z" fill="#fff"/>
    <text x="48" y="112" font-family="Source Serif 4, serif" font-size="25" fill="#111">Well, that's an</text>
    <text x="48" y="146" font-family="Source Serif 4, serif" font-size="25" fill="#111">interesting <tspan fill="${RED}" font-weight="600">question…</tspan></text>
    <path d="M250 150h120a16 16 0 0 1 16 16v70a16 16 0 0 1-16 16h-30v34l-40-34h-50a16 16 0 0 1-16-16v-70a16 16 0 0 1 16-16z" fill="${RED}"/>
    <text x="252" y="212" font-family="Archivo, sans-serif" font-weight="900" font-size="38" fill="#fff">2:00</text>
    <circle cx="96" cy="268" r="26" fill="${HL}"/><rect x="88" y="252" width="16" height="26" rx="8" fill="#111"/><path d="M82 268a14 14 0 0 0 28 0" stroke="#111" stroke-width="3" fill="none"/>
  </svg>`,
};
