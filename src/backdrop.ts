// Hintergrund: Westernstadt im Abendrot, davor die Prärie.
export const BACKDROP = `<svg class="backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#1c1030"/><stop offset=".35" stop-color="#5a2340"/><stop offset=".6" stop-color="#c2502c"/><stop offset=".75" stop-color="#f0a14a"/><stop offset="1" stop-color="#f6c66e"/></linearGradient>
<radialGradient id="b-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c0"/><stop offset=".25" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
<linearGradient id="b-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3e22"/><stop offset=".4" stop-color="#5a2414"/><stop offset="1" stop-color="#1e0c06"/></linearGradient>
<linearGradient id="b-mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8564a"/><stop offset="1" stop-color="#7a3036"/></linearGradient>
</defs>
<rect width="1600" height="1000" fill="url(#b-sky)"/>
<g fill="#fff" opacity=".7"><circle cx="120" cy="80" r="1.4"/><circle cx="300" cy="140" r="1"/><circle cx="520" cy="60" r="1.2"/><circle cx="840" cy="110" r="1"/><circle cx="1100" cy="50" r="1.5"/><circle cx="1380" cy="130" r="1"/><circle cx="1500" cy="70" r="1.2"/><circle cx="700" cy="30" r="1"/></g>
<circle cx="1050" cy="560" r="360" fill="url(#b-sun)"/>
<circle cx="1050" cy="560" r="96" fill="#ffe2a0"/>
<path d="M0 560 L120 560 L150 470 L330 470 L360 560 L700 560 L730 500 L820 492 L850 560 L1600 560 L1600 640 L0 640Z" fill="url(#b-mesa)" opacity=".75"/>
<path d="M1180 560 L1210 440 L1250 430 L1270 470 L1400 470 L1430 560Z" fill="#9a4048" opacity=".85"/>
<g fill="#2a0f0e">
<path d="M80 600 v-70 h60 v-20 h50 v20 h20 v70z"/>
<path d="M230 600 v-90 l40 -20 l40 20 v90z"/>
<path d="M330 600 v-60 h90 v-14 h40 v74z"/>
<path d="M480 600 v-110 h14 v-18 h12 v18 h14 v110z"/>
<path d="M540 600 v-56 h70 v-22 h46 v78z"/>
<path d="M1300 600 v-80 h56 v-16 h40 v96z"/>
<path d="M1420 600 v-50 h80 v-20 h40 v70z"/>
<g transform="translate(700 600)"><path d="M0 0 l12 -120 h8 l12 120z M-6 -120 h44 l-6 -36 h-32z"/><path d="M16 -156 v-14" stroke="#2a0f0e" stroke-width="3"/></g>
<g transform="translate(1520 600)"><path d="M-3 0 l3 -150 l3 150z"/><g transform="translate(0 -150)">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0 L${(Math.cos((i * Math.PI) / 6) * 34).toFixed(1)} ${(Math.sin((i * Math.PI) / 6) * 34).toFixed(1)}" stroke="#2a0f0e" stroke-width="4"/>`).join('')}<circle r="6"/></g></g>
</g>
<path d="M0 600 Q400 580 800 598 T1600 590 V1000 H0Z" fill="url(#b-ground)"/>
<g fill="#160806">
<path d="M90 820 V700 q0-16 15-16 q15 0 15 16 V820Z M120 760 h22 q12 0 12 -12 v-30 q0-10 10-10 q10 0 10 10 v36 q0 28 -28 28 h-26Z M90 780 h-20 q-22 0 -22 -22 v-24 q0-10 10-10 q10 0 10 10 v20 q0 6 6 6 h16Z"/>
<path d="M1480 840 V740 q0-12 12-12 q12 0 12 12 V840Z M1504 790 h16 q10 0 10 -10 v-22 q0-8 8-8 q8 0 8 8 v28 q0 22 -22 22 h-20Z"/>
<path d="M1340 700 q30 -14 60 0 q-30 10 -60 0z M300 720 q20 -10 40 0 q-20 8 -40 0z" opacity=".6"/>
</g>
</svg>`;
