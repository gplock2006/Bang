// Alle Zeichnungen als SVG: Karten-Illustrationen, Porträts, Kartenrücken, Marshal-Stern.
// Farbverläufe liegen einmal im Dokument (DEFS) und werden per url(#…) benutzt.

import { CARDS, CHARS, type CharDef } from './game/cards';
import type { CardType } from './game/types';

const lg = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${lg('g-steel', [[0, '#f4f5f7'], [0.35, '#c3c7cd'], [0.55, '#7b8089'], [1, '#2c3036']])}
${lg('g-gun', [[0, '#7a808a'], [0.4, '#3a3e45'], [1, '#15171a']])}
${lg('g-wood', [[0, '#c27d40'], [0.5, '#8a4a1e'], [1, '#4f2a10']])}
${lg('g-woodh', [[0, '#5a2e12'], [0.3, '#9a5626'], [0.6, '#b66e34'], [1, '#5a2e12']], 1, 0)}
${lg('g-brass', [[0, '#fff1b8'], [0.3, '#e6b84e'], [0.7, '#a8741c'], [1, '#5e3e0c']])}
${lg('g-gold', [[0, '#fff6c4'], [0.35, '#f4cc52'], [0.75, '#b8860b'], [1, '#6b4a05']])}
${lg('g-glass', [[0, '#3a1704'], [0.25, '#9a4a10'], [0.45, '#f0aa4c'], [0.55, '#d2821e'], [1, '#3a1704']], 1, 0)}
${lg('g-dyn', [[0, '#4a0a04'], [0.3, '#b3261a'], [0.5, '#f26a4c'], [0.7, '#b3261a'], [1, '#4a0a04']], 1, 0)}
${lg('g-leather', [[0, '#b07444'], [0.6, '#7a4620'], [1, '#4a2810']])}
${lg('g-rope', [[0, '#efd29a'], [1, '#a8834a']])}
${lg('g-horn', [[0, '#f6ecd2'], [1, '#a8926a']])}
${lg('g-hide', [[0, '#8a5228'], [0.6, '#5a3014'], [1, '#2e170a']])}
${lg('g-horse', [[0, '#a86a3a'], [0.6, '#6e3e1a'], [1, '#3a1e0a']], 1, 1)}
${lg('g-lens', [[0, '#cfe6f2'], [0.5, '#4a7a94'], [1, '#0e2230']])}
${lg('g-coach', [[0, '#b3321b'], [1, '#5a140a']])}
<radialGradient id="g-fire" cx=".5" cy=".75" r=".6"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffc04a"/><stop offset=".7" stop-color="#e2521c"/><stop offset="1" stop-color="#e2521c" stop-opacity="0"/></radialGradient>
<radialGradient id="g-flash"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffd15a"/><stop offset=".8" stop-color="#ff7a1a" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="g-face" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
<radialGradient id="g-pbg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<linearGradient id="g-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<filter id="f-sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" flood-color="#000" flood-opacity=".45"/></filter>
</defs></svg>`;

const OL = 'stroke="#1a0e06" stroke-width="1.1" stroke-linejoin="round"';

// ---------------------------------------------------------------------------
// Waffen
// ---------------------------------------------------------------------------
const REVOLVER = `<g filter="url(#f-sh)">
<path d="M27 47 C22 57 18 68 21 79 L37 80 C36 70 38 60 45 52 Z" fill="url(#g-wood)" ${OL}/>
<path d="M25 60 l9 2 M24 65 l10 2 M23 70 l11 2 M23 75 l11 1" stroke="#3a1a08" stroke-width=".7" opacity=".6"/>
<circle cx="30" cy="66" r="1.6" fill="url(#g-brass)"/>
<path d="M41 54 C40 66 52 68 56 57" fill="none" stroke="url(#g-gun)" stroke-width="3.2"/>
<path d="M47 55 C48 59 47 62 44 63" fill="none" stroke="#1a0e06" stroke-width="2"/>
<path d="M28 37 L46 31 L47 53 L41 57 L33 53 Z" fill="url(#g-gun)" ${OL}/>
<path d="M30 37 L22 27 L26 24 L37 33 Z" fill="url(#g-gun)" ${OL}/>
<rect x="60" y="35" width="52" height="8" rx="1" fill="url(#g-steel)" ${OL}/>
<rect x="60" y="43" width="36" height="4.5" rx="2" fill="url(#g-gun)" ${OL}/>
<rect x="106" y="31.5" width="3" height="4" fill="#2c3036"/>
<rect x="45" y="29" width="18" height="4" fill="url(#g-gun)" ${OL}/>
<rect x="45" y="32" width="18" height="21" rx="3" fill="url(#g-steel)" ${OL}/>
<path d="M50 33 v19 M55 33 v19 M60 33 v19" stroke="#3a3e45" stroke-width="1.4" opacity=".7"/>
<path d="M62 36.5 h48" stroke="#fff" stroke-width="1" opacity=".7"/>
</g>`;

const RIFLE = (long: boolean) => {
  const end = long ? 117 : 112;
  return `<g filter="url(#f-sh)">
<path d="M3 44 L34 39 L37 51 L9 62 Q3 63 3 58 Z" fill="url(#g-wood)" ${OL}/>
<path d="M3 46 l3 13" stroke="#1a0e06" stroke-width="2.4"/>
<path d="M36 50 L40 59 C42 66 52 66 52 58 L49 50" fill="none" stroke="url(#g-gun)" stroke-width="2.8"/>
<rect x="33" y="37" width="${long ? 15 : 20}" height="13" rx="1.5" fill="url(#${long ? 'g-gun' : 'g-brass'})" ${OL}/>
<path d="M36 37 l-3 -5 l3 -1 l3 5 z" fill="url(#g-gun)"/>
<rect x="${long ? 48 : 53}" y="38" width="${end - (long ? 48 : 53)}" height="${long ? 5.5 : 4.2}" fill="url(#g-steel)" ${OL}/>
${long ? '' : `<rect x="53" y="42" width="52" height="4" rx="2" fill="url(#g-gun)" ${OL}/>`}
<path d="M${long ? 48 : 53} 42 h${long ? 34 : 26} v6 q-2 2 -${long ? 34 : 26} 2 z" fill="url(#g-wood)" ${OL}/>
<rect x="${end - 4}" y="35" width="2.5" height="3" fill="#2c3036"/>
${long ? `<rect x="40" y="27" width="46" height="6" rx="3" fill="url(#g-brass)" ${OL}/><rect x="36" y="25.5" width="6" height="9" rx="2" fill="url(#g-gun)"/><rect x="84" y="26" width="6" height="8" rx="2" fill="url(#g-gun)"/><path d="M50 33v4 M76 33v4" stroke="#2c3036" stroke-width="2"/>` : ''}
<path d="M${long ? 50 : 55} 39.5 h${end - (long ? 52 : 57)}" stroke="#fff" stroke-width=".9" opacity=".7"/>
</g>`;
};

const SHOTGUN = `<g filter="url(#f-sh)">
<path d="M4 46 L36 40 L40 53 L10 64 Q4 65 4 60 Z" fill="url(#g-wood)" ${OL}/>
<path d="M39 53 C40 60 48 61 50 55" fill="none" stroke="url(#g-gun)" stroke-width="2.6"/>
<rect x="34" y="38" width="16" height="15" rx="2" fill="url(#g-steel)" ${OL}/>
<path d="M38 38 l-4 -7 l3 -1 l5 7z M44 38 l-3 -7 l3 -1 l4 7z" fill="url(#g-gun)" ${OL}/>
<rect x="50" y="37" width="58" height="5.5" rx="2" fill="url(#g-steel)" ${OL}/>
<rect x="50" y="42.5" width="58" height="5.5" rx="2" fill="url(#g-steel)" ${OL}/>
<path d="M50 47 h26 v5 q-3 2 -26 2z" fill="url(#g-wood)" ${OL}/>
<path d="M52 39 h54 M52 44.5 h54" stroke="#fff" stroke-width=".8" opacity=".7"/>
<circle cx="108" cy="39.8" r="1.6" fill="#111"/><circle cx="108" cy="45.2" r="1.6" fill="#111"/>
</g>`;

// ---------------------------------------------------------------------------
// Karten-Illustrationen (viewBox 0 0 120 90)
// ---------------------------------------------------------------------------
const ILL: Record<CardType, string> = {
  revolver: REVOLVER,
  schuss: `${REVOLVER}<g transform="translate(-2 0)">
<path d="M114 39 l6 -8 l-1 8 l5 -3 l-4 6 l6 1 l-6 3 l5 5 l-7 -2 l-1 7 l-3 -7z" fill="url(#g-flash)"/>
<circle cx="116" cy="39" r="9" fill="url(#g-flash)"/></g>
<circle cx="104" cy="22" r="5" fill="#cfc4b0" opacity=".55"/><circle cx="96" cy="16" r="4" fill="#cfc4b0" opacity=".4"/><circle cx="88" cy="12" r="3" fill="#cfc4b0" opacity=".3"/>`,
  karabiner: RIFLE(false),
  bueffel: RIFLE(true),
  schrot: SHOTGUN,
  deckung: `<g filter="url(#f-sh)">
<path d="M34 10 C28 30 28 60 34 82 L86 82 C92 60 92 30 86 10 Z" fill="url(#g-woodh)" ${OL}/>
<path d="M46 10 C42 32 42 60 46 82 M60 10 v72 M74 10 C78 32 78 60 74 82" stroke="#3a1a08" stroke-width="1" opacity=".55" fill="none"/>
<path d="M31 22 C50 26 70 26 89 22 L89.5 28 C70 32 50 32 30.5 28 Z M30.5 62 C50 66 70 66 89.5 62 L89 68 C70 72 50 72 31 68 Z" fill="url(#g-gun)" ${OL}/>
<ellipse cx="60" cy="10" rx="26" ry="4" fill="#8a4a1e" ${OL}/>
<circle cx="52" cy="44" r="2.6" fill="#1a0e06"/><circle cx="68" cy="50" r="2.2" fill="#1a0e06"/>
<path d="M50 42 l-3 -3 M54 46 l3 2 M66 48 l-2 -3" stroke="#e8c48a" stroke-width=".8"/>
</g>`,
  whiskey: `<g filter="url(#f-sh)">
<path d="M48 6 h12 v4 h-12z" fill="#c8a070" ${OL}/>
<path d="M49 10 h10 v14 c0 5 12 8 12 20 v38 q0 4 -4 4 h-26 q-4 0 -4 -4 v-38 c0 -12 12 -15 12 -20 z" fill="url(#g-glass)" ${OL}/>
<rect x="40" y="46" width="28" height="22" rx="1.5" fill="#efe0bf" ${OL}/>
<text x="54" y="56" text-anchor="middle" font-family="Rye,serif" font-size="5.2" fill="#6b1d0e">WHISKEY</text>
<text x="54" y="64" text-anchor="middle" font-family="Rye,serif" font-size="6" fill="#3a1a08">XXX</text>
<path d="M44 30 c2 -3 4 -4 6 -5 v50" stroke="#fff" stroke-width="1.6" opacity=".45" fill="none"/>
<path d="M80 62 h18 l-2 22 h-14 z" fill="#e8eef2" opacity=".55" ${OL}/>
<path d="M81 70 h16 l-1.3 14 h-13.4 z" fill="#c8741e" opacity=".9"/>
</g>`,
  lagerfeuer: `<ellipse cx="60" cy="60" rx="46" ry="30" fill="url(#g-fire)" opacity=".7"/>
<g filter="url(#f-sh)">
<path d="M60 12 C70 26 82 34 80 54 C79 66 70 74 60 74 C48 74 40 66 40 54 C40 44 46 40 48 30 C52 36 54 40 56 44 C58 34 56 24 60 12 Z" fill="#e2521c"/>
<path d="M60 30 C66 40 72 46 71 58 C70 66 65 72 60 72 C53 72 49 66 49 58 C49 52 53 48 54 42 C56 46 57 48 58 52 C60 44 58 38 60 30 Z" fill="#ffb43a"/>
<path d="M60 48 C63 54 66 58 65 64 C64 68 62 71 60 71 C57 71 55 68 55 64 C55 60 58 56 60 48 Z" fill="#fff3b0"/>
<path d="M22 70 L92 82 L90 88 L20 77 Z" fill="url(#g-wood)" ${OL}/>
<path d="M98 70 L28 82 L30 88 L100 77 Z" fill="url(#g-wood)" ${OL}/>
<circle cx="21" cy="73.5" r="3.5" fill="#d9a066" ${OL}/><circle cx="99" cy="73.5" r="3.5" fill="#d9a066" ${OL}/>
</g>
<circle cx="78" cy="20" r="1.3" fill="#ffd15a"/><circle cx="44" cy="16" r="1" fill="#ffd15a"/><circle cx="70" cy="8" r="1" fill="#ffb43a"/>`,
  kugelhagel: [[22, 24], [64, 16], [100, 30], [36, 58], [80, 64]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${-12 + i * 5})" filter="url(#f-sh)">
<path d="M-30 0 h-12 M-28 4 h-16 M-30 -4 h-10" stroke="#8a6a46" stroke-width="1.2" opacity=".55"/>
<rect x="-14" y="-4.5" width="17" height="9" rx="1" fill="url(#g-brass)" ${OL}/>
<rect x="-16" y="-5" width="3" height="10" rx="1" fill="url(#g-brass)" ${OL}/>
<path d="M3 -4.5 C12 -4.5 16 -2 17 0 C16 2 12 4.5 3 4.5 Z" fill="url(#g-gun)" ${OL}/>
<path d="M-12 -2.5 h13" stroke="#fff" stroke-width=".8" opacity=".6"/></g>`).join(''),
  stampede: `<ellipse cx="20" cy="80" rx="20" ry="8" fill="#c9a77a" opacity=".5"/><ellipse cx="100" cy="82" rx="22" ry="8" fill="#c9a77a" opacity=".5"/>
<g filter="url(#f-sh)">
<path d="M42 30 C30 30 18 26 6 12 C8 24 18 36 40 40 Z" fill="url(#g-horn)" ${OL}/>
<path d="M78 30 C90 30 102 26 114 12 C112 24 102 36 80 40 Z" fill="url(#g-horn)" ${OL}/>
<path d="M40 26 C44 20 76 20 80 26 C84 36 80 46 74 56 C72 66 70 78 60 82 C50 78 48 66 46 56 C40 46 36 36 40 26 Z" fill="url(#g-hide)" ${OL}/>
<path d="M52 24 C56 30 64 30 68 24 C66 34 62 38 60 46 C58 38 54 34 52 24 Z" fill="#f0e2c4" opacity=".85"/>
<ellipse cx="48" cy="40" rx="3" ry="2.4" fill="#120804"/><ellipse cx="72" cy="40" rx="3" ry="2.4" fill="#120804"/>
<circle cx="47" cy="39" r=".8" fill="#fff"/><circle cx="71" cy="39" r=".8" fill="#fff"/>
<ellipse cx="60" cy="74" rx="11" ry="7" fill="#7a4a30" ${OL}/>
<ellipse cx="55.5" cy="74" rx="2.2" ry="3" fill="#1a0a04"/><ellipse cx="64.5" cy="74" rx="2.2" ry="3" fill="#1a0a04"/>
<path d="M36 28 c-6 -2 -8 2 -6 6 c3 1 5 0 7 -2z M84 28 c6 -2 8 2 6 6 c-3 1 -5 0 -7 -2z" fill="#5a3014" ${OL}/>
</g>`,
  showdown: `<g filter="url(#f-sh)">
<path d="M60 4 c-14 0 -14 10 0 10" fill="none" stroke="url(#g-gold)" stroke-width="2.4"/>
<path d="M68 10 C80 6 96 10 108 4" fill="none" stroke="url(#g-gold)" stroke-width="2" stroke-dasharray="3 1.5"/>
<rect x="55" y="10" width="10" height="7" rx="2" fill="url(#g-gold)" ${OL}/>
<circle cx="60" cy="50" r="34" fill="url(#g-gold)" ${OL}/>
<circle cx="60" cy="50" r="28" fill="#f7f0de" ${OL}/>
${Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6, r1 = i % 3 === 0 ? 21 : 24;
    return `<line x1="${60 + Math.sin(a) * r1}" y1="${50 - Math.cos(a) * r1}" x2="${60 + Math.sin(a) * 26}" y2="${50 - Math.cos(a) * 26}" stroke="#2a1a0c" stroke-width="${i % 3 === 0 ? 2 : 1}"/>`;
  }).join('')}
<text x="60" y="36" text-anchor="middle" font-family="Rye,serif" font-size="9" fill="#2a1a0c">XII</text>
<path d="M60 50 L60 27" stroke="#2a1a0c" stroke-width="2.6" stroke-linecap="round"/>
<path d="M60 50 L61 32" stroke="#8a1d10" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="60" cy="50" r="2.4" fill="#2a1a0c"/>
<path d="M38 34 a28 28 0 0 1 16 -11" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>
</g>`,
  taschendieb: `<g filter="url(#f-sh)">
<path d="M40 30 C30 40 24 56 28 70 C32 82 72 84 80 72 C86 60 80 40 70 30 Z" fill="url(#g-leather)" ${OL}/>
<path d="M40 30 C46 34 64 34 70 30 C66 24 62 20 55 20 C48 20 44 24 40 30 Z" fill="#8a5428" ${OL}/>
<path d="M40 32 C48 36 62 36 70 32" stroke="#e6c48a" stroke-width="2.2" fill="none"/>
<path d="M56 34 l-6 10 M56 34 l8 9" stroke="#e6c48a" stroke-width="1.8"/>
<path d="M36 58 C40 64 48 66 52 62" stroke="#3a1a08" stroke-width=".8" fill="none" opacity=".6"/>
<ellipse cx="86" cy="76" rx="10" ry="4" fill="url(#g-gold)" ${OL}/><ellipse cx="96" cy="70" rx="10" ry="4" fill="url(#g-gold)" ${OL}/>
<ellipse cx="90" cy="64" rx="10" ry="4" fill="url(#g-gold)" ${OL}/>
<ellipse cx="92" cy="84" rx="9" ry="3.6" fill="url(#g-gold)" ${OL}/>
<text x="90" y="66" text-anchor="middle" font-family="Rye,serif" font-size="5" fill="#6b4a05">$</text>
</g>`,
  lasso: `<g filter="url(#f-sh)" fill="none" stroke-linecap="round">
${[0, 1, 2, 3].map((i) => `<ellipse cx="${56 + i}" cy="${50 + i}" rx="${36 - i * 5}" ry="${24 - i * 3}" stroke="#6e4e22" stroke-width="7"/><ellipse cx="${56 + i}" cy="${50 + i}" rx="${36 - i * 5}" ry="${24 - i * 3}" stroke="url(#g-rope)" stroke-width="5"/><ellipse cx="${56 + i}" cy="${50 + i}" rx="${36 - i * 5}" ry="${24 - i * 3}" stroke="#8a6a36" stroke-width="5" stroke-dasharray="1.2 3"/>`).join('')}
<path d="M88 62 C96 72 104 78 112 86" stroke="#6e4e22" stroke-width="7"/><path d="M88 62 C96 72 104 78 112 86" stroke="url(#g-rope)" stroke-width="5"/>
<path d="M18 40 C10 30 12 18 22 14 C34 10 40 22 34 30" stroke="#6e4e22" stroke-width="6"/><path d="M18 40 C10 30 12 18 22 14 C34 10 40 22 34 30" stroke="url(#g-rope)" stroke-width="4"/>
</g>`,
  postkutsche: `<g filter="url(#f-sh)">
<path d="M28 20 h52 l-2 -6 h-46z" fill="#5a3014" ${OL}/>
<rect x="34" y="6" width="22" height="9" rx="1" fill="#8a6236" ${OL}/><rect x="58" y="8" width="16" height="7" rx="1" fill="#6e4a2a" ${OL}/>
<path d="M24 20 h60 c4 0 6 4 6 10 v18 c0 6 -4 8 -8 8 h-56 c-4 0 -8 -2 -8 -8 v-18 c0 -6 2 -10 6 -10z" fill="url(#g-coach)" ${OL}/>
<rect x="34" y="26" width="18" height="14" rx="2" fill="#2a1408" ${OL}/><rect x="58" y="26" width="18" height="14" rx="2" fill="#2a1408" ${OL}/>
<path d="M20 50 h72" stroke="url(#g-gold)" stroke-width="2"/>
<path d="M90 44 h20 l4 -8" stroke="#3a1a08" stroke-width="2.4" fill="none"/>
${[[32, 66, 17], [86, 70, 12]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3a1a08" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#c8952a" stroke-width="2.2"/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="#c8952a" stroke-width="1.6"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="3" fill="#3a1a08"/>`).join('')}
</g>`,
  goldfund: `<g filter="url(#f-sh)">
<ellipse cx="60" cy="58" rx="48" ry="22" fill="url(#g-steel)" ${OL}/>
<ellipse cx="60" cy="54" rx="38" ry="15" fill="#6b7078"/>
<ellipse cx="60" cy="56" rx="34" ry="11" fill="#8a8f96"/>
<path d="M44 52 l6 -6 l9 1 l3 7 l-8 4 z" fill="url(#g-gold)" ${OL}/>
<path d="M62 50 l7 -5 l8 3 l0 7 l-9 2 z" fill="url(#g-gold)" ${OL}/>
<path d="M52 60 l5 -4 l7 2 l-1 5 l-7 1 z" fill="url(#g-gold)" ${OL}/>
<circle cx="76" cy="58" r="2" fill="url(#g-gold)"/><circle cx="40" cy="58" r="1.6" fill="url(#g-gold)"/>
<path d="M88 26 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="#fff6c4"/>
<path d="M30 30 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4z" fill="#fff6c4"/>
</g>`,
  fesseln: `<g filter="url(#f-sh)">
<circle cx="34" cy="54" r="20" fill="none" stroke="#2c3036" stroke-width="9"/>
<circle cx="34" cy="54" r="20" fill="none" stroke="url(#g-steel)" stroke-width="6.5"/>
<circle cx="86" cy="54" r="20" fill="none" stroke="#2c3036" stroke-width="9"/>
<circle cx="86" cy="54" r="20" fill="none" stroke="url(#g-steel)" stroke-width="6.5"/>
<rect x="46" y="28" width="10" height="12" rx="2" fill="url(#g-steel)" ${OL}/><rect x="64" y="28" width="10" height="12" rx="2" fill="url(#g-steel)" ${OL}/>
${[0, 1, 2].map((i) => `<ellipse cx="${55 + i * 5}" cy="${26 - (i === 1 ? 2 : 0)}" rx="4" ry="2.6" fill="none" stroke="url(#g-steel)" stroke-width="2.2"/>`).join('')}
<circle cx="51" cy="34" r="1.4" fill="#2c3036"/><circle cx="69" cy="34" r="1.4" fill="#2c3036"/>
</g>`,
  dynamit: `<g filter="url(#f-sh)">
<path d="M66 18 C70 10 80 8 86 12 C92 16 94 10 98 8" fill="none" stroke="#3a2a1a" stroke-width="2.4"/>
<circle cx="99" cy="7.5" r="8" fill="url(#g-flash)"/>
<path d="M99 0 l1.5 5 l5 -3 l-3 5 l6 1 l-6 2 l3 5 l-5 -3 l-1.5 5 l-1.5 -5 l-5 3 l3 -5 l-6 -2 l6 -1 l-3 -5 l5 3z" fill="#fff3b0"/>
${[[34, 24], [52, 20], [70, 24]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="62" rx="3" fill="url(#g-dyn)" ${OL}/><ellipse cx="${x + 9}" cy="${y + 1}" rx="9" ry="2.6" fill="#e8d2a6" ${OL}/>`).join('')}
<rect x="30" y="40" width="62" height="6" fill="#c8a070" ${OL}/><rect x="30" y="66" width="62" height="6" fill="#c8a070" ${OL}/>
<text x="61" y="60" text-anchor="middle" font-family="Rye,serif" font-size="7" fill="#f7e8c8">TNT</text>
</g>`,
  pferd: `<g filter="url(#f-sh)">
<path d="M66 8 L70 2 L74 12 Z" fill="#5a2e12" ${OL}/>
<path d="M60 10 L62 2 L68 12 Z" fill="#6e3e1a" ${OL}/>
<path d="M70 12 C60 8 52 14 48 22 C42 32 34 42 26 54 C20 62 16 68 18 74 C20 80 28 82 34 79 C40 76 44 70 50 66 C56 62 62 64 64 72 L68 88 L104 88 C102 72 98 56 94 44 C90 30 82 18 70 12 Z" fill="url(#g-horse)" ${OL}/>
<path d="M72 12 C84 18 92 30 96 44 C100 56 104 72 106 88 L98 88 C96 72 92 56 88 44 C84 32 78 22 70 16 Z" fill="#2a1408"/>
<path d="M74 14 c-4 6 -2 10 2 12 m4 -6 c-3 6 -1 10 3 12 m2 -4 c-3 6 -1 10 3 12" stroke="#4a2410" stroke-width="1.4" fill="none"/>
<path d="M56 18 C58 20 58 24 56 26" stroke="#f0e2c4" stroke-width="3" fill="none" opacity=".8"/>
<ellipse cx="52" cy="32" rx="3.2" ry="2.6" fill="#120804"/><circle cx="51" cy="31" r=".9" fill="#fff"/>
<ellipse cx="24" cy="70" rx="2.6" ry="1.8" fill="#120804"/>
<path d="M20 76 C24 78 28 78 32 76" stroke="#2a1408" stroke-width="1.2" fill="none"/>
<path d="M30 60 L58 30 M30 60 C36 66 40 70 44 72 M58 30 L64 40 M44 72 L62 48" stroke="#2a1408" stroke-width="2.4" fill="none"/>
<circle cx="30" cy="60" r="2.6" fill="url(#g-brass)"/><circle cx="58" cy="30" r="2" fill="url(#g-brass)"/>
</g>`,
  fernglas: `<g filter="url(#f-sh)">
<rect x="26" y="20" width="26" height="40" rx="6" fill="#2a1e14" ${OL}/>
<rect x="68" y="20" width="26" height="40" rx="6" fill="#2a1e14" ${OL}/>
<path d="M28 26 h22 M28 34 h22 M28 42 h22 M70 26 h22 M70 34 h22 M70 42 h22" stroke="#4a3a2a" stroke-width="1.2"/>
<rect x="50" y="30" width="20" height="10" rx="2" fill="url(#g-brass)" ${OL}/>
<circle cx="60" cy="35" r="4" fill="url(#g-brass)" ${OL}/>
<rect x="22" y="56" width="34" height="12" rx="3" fill="url(#g-brass)" ${OL}/><rect x="64" y="56" width="34" height="12" rx="3" fill="url(#g-brass)" ${OL}/>
<ellipse cx="39" cy="76" rx="17" ry="10" fill="url(#g-brass)" ${OL}/><ellipse cx="81" cy="76" rx="17" ry="10" fill="url(#g-brass)" ${OL}/>
<ellipse cx="39" cy="76" rx="13" ry="7.5" fill="url(#g-lens)" ${OL}/><ellipse cx="81" cy="76" rx="13" ry="7.5" fill="url(#g-lens)" ${OL}/>
<path d="M31 73 q4 -3 8 -2 M73 73 q4 -3 8 -2" stroke="#fff" stroke-width="1.8" opacity=".8" fill="none"/>
<rect x="30" y="14" width="18" height="8" rx="2" fill="url(#g-brass)" ${OL}/><rect x="72" y="14" width="18" height="8" rx="2" fill="url(#g-brass)" ${OL}/>
</g>`,
  hufeisen: `<g filter="url(#f-sh)">
<path d="M36 14 C24 30 22 54 34 70 C44 84 76 84 86 70 C98 54 96 30 84 14 L70 14 C78 28 80 50 72 60 C66 68 54 68 48 60 C40 50 42 28 50 14 Z" fill="url(#g-steel)" ${OL}/>
<path d="M36 14 h14 M70 14 h14" stroke="#2c3036" stroke-width="3"/>
${[[34, 30], [31, 44], [34, 58], [86, 30], [89, 44], [86, 58]].map(([x, y]) => `<rect x="${x - 2}" y="${y - 1.5}" width="4" height="3" rx=".6" fill="#2c3036"/>`).join('')}
<path d="M40 24 C34 40 36 56 42 64" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/>
</g>`,
};

export function illustration(t: CardType) {
  return `<svg viewBox="0 0 120 90" aria-hidden="true">${ILL[t]}</svg>`;
}

// ---------------------------------------------------------------------------
// Karten
// ---------------------------------------------------------------------------
const CAT_NAME = { atk: 'Angriff', def: 'Abwehr', gut: 'Vorteil', eq: 'Ausrüstung' };

export function cardFace(t: CardType, extra = '', attrs = '') {
  const d = CARDS[t];
  return `<div class="card face cat-${d.cat} ${extra}" ${attrs}>
<div class="c-top"><span class="c-name"${d.n.length > 9 ? ' style="font-size:calc(var(--w) * .1)"' : ''}>${d.n}</span></div>
<div class="c-ill">${illustration(t)}</div>
<div class="c-cat">${CAT_NAME[d.cat]}</div>
<div class="c-txt">${d.sd}</div>
</div>`;
}

export function cardBack(extra = '') {
  return `<div class="card back ${extra}"><svg viewBox="0 0 60 84" aria-hidden="true">
<rect x="4" y="4" width="52" height="76" rx="4" fill="none" stroke="#e8c47a" stroke-width="1.2"/>
<rect x="7" y="7" width="46" height="70" rx="3" fill="none" stroke="#e8c47a" stroke-width=".5" stroke-dasharray="2 1.5"/>
${star(30, 42, 13, '#e8c47a', '#7a1d10')}
<text x="30" y="20" text-anchor="middle" font-family="Rye,serif" font-size="6" fill="#e8c47a">STAUB</text>
<text x="30" y="71" text-anchor="middle" font-family="Rye,serif" font-size="6" fill="#e8c47a">&amp; BLEI</text>
</svg></div>`;
}

export function star(cx: number, cy: number, r: number, fill = 'url(#g-gold)', inner = '#8a5d0a') {
  const pts: string[] = [];
  const balls: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    if (!(i % 2)) balls.push(`<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.13).toFixed(1)}" fill="${fill}"/>`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${inner}" stroke-width="${(r * 0.06).toFixed(2)}"/>${balls.join('')}<circle cx="${cx}" cy="${cy}" r="${(r * 0.3).toFixed(1)}" fill="none" stroke="${inner}" stroke-width="${(r * 0.06).toFixed(2)}"/>`;
}

export function badge() {
  return `<svg viewBox="0 0 40 40" class="badge" aria-hidden="true">${star(20, 21, 17)}</svg>`;
}

// ---------------------------------------------------------------------------
// Porträts
// ---------------------------------------------------------------------------
function hat(c: CharDef) {
  const shade = (d: string) => `<path d="${d}" fill="${c.hat}" stroke="#120804" stroke-width="1"/><path d="${d}" fill="url(#g-shade)"/>`;
  switch (c.hatType) {
    case 'sombrero':
      return shade('M4 42 C10 50 90 50 96 42 C92 34 70 36 50 36 C30 36 8 34 4 42 Z') +
        shade('M34 38 C32 24 38 10 50 8 C62 10 68 24 66 38 Z') +
        `<path d="M34 34 C44 37 56 37 66 34 L66.5 38 C56 41 44 41 33.5 38 Z" fill="#b3321b"/><path d="M6 42 C20 47 80 47 94 42" stroke="#e8d0a0" stroke-width="1.2" fill="none" stroke-dasharray="3 2"/>`;
    case 'bowler':
      return shade('M22 40 C26 44 74 44 78 40 C74 36 26 36 22 40 Z') + shade('M31 39 C30 20 40 14 50 14 C60 14 70 20 69 39 Z') +
        `<path d="M31 35 C44 38 56 38 69 35 L69 39 C56 42 44 42 31 39 Z" fill="#000" opacity=".45"/>`;
    case 'flat':
      return shade('M10 40 C20 45 80 45 90 40 C84 36 70 37 50 37 C30 37 16 36 10 40 Z') + shade('M30 38 L31 20 C40 17 60 17 69 20 L70 38 Z') +
        `<path d="M30.5 32 C44 34 56 34 69.5 32 L70 37 C56 39 44 39 30 37 Z" fill="#000" opacity=".35"/>`;
    default:
      return shade('M8 38 C6 32 10 30 14 34 C24 44 76 44 86 34 C90 30 94 32 92 38 C88 48 12 48 8 38 Z') +
        shade('M31 38 C29 26 32 16 40 13 C44 17 56 17 60 13 C68 16 71 26 69 38 C56 40 44 40 31 38 Z') +
        `<path d="M44 16 C47 24 53 24 56 16" stroke="#000" stroke-width="1" opacity=".35" fill="none"/>
<path d="M31 33 C44 36 56 36 69 33 L69.4 38 C56 41 44 41 30.6 38 Z" fill="#000" opacity=".4"/>
<circle cx="36" cy="36.5" r="1.3" fill="url(#g-brass)"/>`;
  }
}

export function portrait(i: number) {
  const c = CHARS[i];
  const dark = '#2a160a';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
<rect width="100" height="100" fill="${c.bg}"/><rect width="100" height="100" fill="url(#g-pbg)"/>
<path d="M50 104 L4 104 C6 86 20 76 36 74 L64 74 C80 76 94 86 96 104 Z" fill="${c.coat}" stroke="#120804" stroke-width="1"/>
<path d="M36 74 L50 92 L64 74" fill="#e8dcc4" stroke="#120804" stroke-width=".8"/>
<path d="M36 74 L44 100 M64 74 L56 100" stroke="#000" stroke-width="1.2" opacity=".35"/>
${c.scarf ? `<path d="M37 72 C44 78 56 78 63 72 L60 80 L50 94 L40 80 Z" fill="${c.scarf}" stroke="#120804" stroke-width=".8"/><path d="M42 78 l8 2 l8 -2" stroke="#000" opacity=".25" fill="none"/>` : ''}
<path d="M43 62 h14 v14 c-4 3 -10 3 -14 0 z" fill="${c.skin}"/><path d="M43 66 h14 v4 c-4 2 -10 2 -14 0z" fill="#000" opacity=".2"/>
${c.long ? `<path d="M30 40 C26 56 28 70 36 80 L64 80 C72 70 74 56 70 40 Z" fill="${c.hair}" stroke="#120804" stroke-width=".8"/>` : ''}
<ellipse cx="32.5" cy="53" rx="3" ry="5" fill="${c.skin}" stroke="#120804" stroke-width=".7"/><ellipse cx="67.5" cy="53" rx="3" ry="5" fill="${c.skin}" stroke="#120804" stroke-width=".7"/>
<path d="M33 46 C33 36 40 32 50 32 C60 32 67 36 67 46 C67 60 63 72 50 75 C37 72 33 60 33 46 Z" fill="${c.skin}" stroke="#120804" stroke-width="1"/>
<path d="M33 46 C33 36 40 32 50 32 C60 32 67 36 67 46 C67 60 63 72 50 75 C37 72 33 60 33 46 Z" fill="url(#g-face)"/>
${!c.long ? `<path d="M33 46 C33 40 34 38 36 37 L36 50 Z M67 46 C67 40 66 38 64 37 L64 50 Z" fill="${c.hair}"/>` : ''}
${c.stubble ? `<path d="M36 60 C38 70 44 74 50 74.5 C56 74 62 70 64 60 C60 66 56 68 50 68 C44 68 40 66 36 60 Z" fill="#000" opacity=".16"/>` : ''}
<path d="M38 45.5 q4.5 -2.6 9 -.6 M53 44.9 q4.5 -2 9 .6" stroke="${c.hair === '#d8d2c6' || c.hair === '#a8a29a' ? '#7a7066' : dark}" stroke-width="2" stroke-linecap="round" fill="none"/>
<ellipse cx="42.5" cy="50" rx="3.4" ry="2.1" fill="#f6efe2"/><ellipse cx="57.5" cy="50" rx="3.4" ry="2.1" fill="#f6efe2"/>
<circle cx="43" cy="50" r="1.6" fill="#3a2414"/><circle cx="58" cy="50" r="1.6" fill="#3a2414"/>
<circle cx="43.5" cy="49.5" r=".5" fill="#fff"/><circle cx="58.5" cy="49.5" r=".5" fill="#fff"/>
<path d="M39 48 q3.5 -1.6 7 0 M54 48 q3.5 -1.6 7 0" stroke="#120804" stroke-width=".8" fill="none" opacity=".7"/>
<path d="M50 50 C49 55 47 58 47.5 60 C48.5 61.5 51.5 61.5 52.5 60" stroke="#000" stroke-width="1" fill="none" opacity=".35"/>
<path d="M52 50 C54 55 54 58 52.5 60" fill="#000" opacity=".08"/>
${c.scar ? `<path d="M59 54 l4 8" stroke="#8a3a2a" stroke-width="1.2"/><path d="M59.8 56 l1.6 -.8 M61 58.4 l1.6 -.8 M62 60.6 l1.6 -.8" stroke="#8a3a2a" stroke-width=".6"/>` : ''}
${c.beard ? `<path d="M35 56 C36 70 42 80 50 81 C58 80 64 70 65 56 C62 64 58 66 55 64 C52 66 48 66 45 64 C42 66 38 64 35 56 Z" fill="${c.hair}" stroke="#120804" stroke-width=".7"/>` : ''}
${c.stache ? `<path d="M42 64.5 C45 61 48 61.5 50 63 C52 61.5 55 61 58 64.5 C56 66 53 65.5 50 64.5 C47 65.5 44 66 42 64.5 Z" fill="${c.hair === '#d8d2c6' ? '#c8c2b6' : c.hair}" stroke="#120804" stroke-width=".5"/>` : `<path d="M45.5 66 C48 67.5 52 67.5 54.5 66" stroke="#7a3a2a" stroke-width="1.3" stroke-linecap="round" fill="none"/>`}
${c.glasses ? `<g fill="none" stroke="#3a2a1a" stroke-width="1"><circle cx="42.5" cy="50" r="4.6"/><circle cx="57.5" cy="50" r="4.6"/><path d="M47 49.5 h6 M38 49 l-4.5 -1.5 M62 49 l4.5 -1.5"/></g><circle cx="41" cy="48.5" r="1.2" fill="#fff" opacity=".6"/>` : ''}
<ellipse cx="50" cy="40" rx="18" ry="3.5" fill="#000" opacity=".25"/>
${hat(c)}
</svg>`;
}

export function dice(v: number) {
  const pips: Record<number, [number, number][]> = {
    1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="18" fill="#f4ecdc" stroke="#3a2a1a" stroke-width="4"/>${pips[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${v === 1 ? '#b3261e' : '#2a1a0c'}"/>`).join('')}</svg>`;
}
