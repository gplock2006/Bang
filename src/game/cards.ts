import type { CardType, Role, Slot } from './types';

export interface CardDef {
  n: string;
  cat: 'atk' | 'def' | 'gut' | 'eq';
  sd: string; // kurzer Kartentext
  tg?: 'range' | 'any' | 'near' | 'cards' | 'tie';
  k: number; // Anzahl im Stapel
  slot?: Slot;
  range?: number;
  val?: number;
}

export const CARDS: Record<CardType, CardDef> = {
  schuss: { n: 'Schuss', cat: 'atk', sd: 'Ziel in Reichweite verliert 1 Leben.', tg: 'range', k: 24 },
  deckung: { n: 'Deckung', cat: 'def', sd: 'Reaktion: weicht einem Schuss aus.', k: 13 },
  whiskey: { n: 'Whiskey', cat: 'gut', sd: 'Du erhältst 1 Leben zurück.', k: 6 },
  lagerfeuer: { n: 'Lagerfeuer', cat: 'gut', sd: 'Alle Lebenden erhalten 1 Leben.', k: 1 },
  kugelhagel: { n: 'Kugelhagel', cat: 'atk', sd: 'Alle anderen: Deckung oder 1 Leben.', k: 1 },
  stampede: { n: 'Stampede', cat: 'atk', sd: 'Alle anderen: Schuss abwerfen oder 1 Leben.', k: 2 },
  showdown: { n: 'Showdown', cat: 'atk', sd: 'Abwechselnd Schuss abwerfen. Wer nicht kann, verliert 1.', tg: 'any', k: 3 },
  taschendieb: { n: 'Taschendieb', cat: 'gut', sd: 'Nimm eine Karte von Entfernung 1.', tg: 'near', k: 4 },
  lasso: { n: 'Lasso', cat: 'atk', sd: 'Ein Spieler deiner Wahl verliert eine Karte.', tg: 'cards', k: 4 },
  postkutsche: { n: 'Postkutsche', cat: 'gut', sd: 'Ziehe 2 Karten.', k: 3 },
  goldfund: { n: 'Goldfund', cat: 'gut', sd: 'Ziehe 3 Karten.', k: 1 },
  fesseln: { n: 'Fesseln', cat: 'atk', sd: 'Ziel würfelt zu Zugbeginn: 1–3 setzt aus. Nicht der Marshal.', tg: 'tie', k: 3 },
  dynamit: { n: 'Dynamit', cat: 'atk', sd: 'Vor dich legen. Zugbeginn: 1–2 gewürfelt explodiert es (3 Leben), sonst wandert es weiter.', k: 2 },
  revolver: { n: 'Revolver', cat: 'eq', slot: 'weapon', range: 2, val: 2, sd: 'Waffe: Reichweite 2.', k: 3 },
  karabiner: { n: 'Karabiner', cat: 'eq', slot: 'weapon', range: 3, val: 3, sd: 'Waffe: Reichweite 3.', k: 2 },
  bueffel: { n: 'Büffelflinte', cat: 'eq', slot: 'weapon', range: 5, val: 4, sd: 'Waffe: Reichweite 5.', k: 1 },
  schrot: { n: 'Schrotflinte', cat: 'eq', slot: 'weapon', range: 1, val: 2.5, sd: 'Reichweite 1, beliebig viele Schuss.', k: 2 },
  pferd: { n: 'Pferd', cat: 'eq', slot: 'horse', sd: 'Andere sehen dich 1 weiter entfernt.', k: 2 },
  fernglas: { n: 'Fernglas', cat: 'eq', slot: 'scope', sd: 'Du siehst andere 1 näher.', k: 2 },
  hufeisen: { n: 'Hufeisen', cat: 'eq', slot: 'charm', sd: 'Wirst du beschossen: 5–6 gewürfelt weicht aus.', k: 2 },
};

export interface CharDef {
  n: string; sn: string; life: number; a: string;
  skin: string; hat: string; hair: string; bg: string; coat: string;
  hatType: 'cowboy' | 'sombrero' | 'bowler' | 'flat';
  scarf?: string; beard?: boolean; stache?: boolean; glasses?: boolean; long?: boolean; stubble?: boolean; scar?: boolean;
}

export const CHARS: CharDef[] = [
  { n: 'Rosie Quickdraw', sn: 'Rosie', life: 4, a: 'Darf zwei Schuss pro Zug spielen.', skin: '#e9b896', hat: '#6e2a1c', hair: '#a8441f', scarf: '#d89a2a', bg: '#c98a4a', coat: '#5b3a24', hatType: 'cowboy', long: true },
  { n: 'Old Tom Whitlock', sn: 'Old Tom', life: 5, a: 'Zäh wie Leder: startet mit 5 Leben.', skin: '#d9a47c', hat: '#3b2a20', hair: '#d8d2c6', beard: true, stache: true, bg: '#9a6a44', coat: '#4a3a2a', hatType: 'cowboy' },
  { n: 'Doc Hargrove', sn: 'Doc', life: 4, a: 'Whiskey heilt bei ihm 2 Leben.', skin: '#ebc2a0', hat: '#1e1e22', hair: '#4a3626', stache: true, glasses: true, bg: '#6c7f8e', coat: '#2a2a30', hatType: 'bowler' },
  { n: 'Silent Mae', sn: 'Mae', life: 3, a: 'Zieht zu Zugbeginn 3 statt 2 Karten.', skin: '#c48a60', hat: '#3f3548', hair: '#1d1512', scarf: '#7d2030', bg: '#8e5a5a', coat: '#3a2a2a', hatType: 'flat', long: true },
  { n: 'Coyote Reyes', sn: 'Coyote', life: 4, a: 'Wird er getroffen, zieht er 1 Karte.', skin: '#b07450', hat: '#b98d48', hair: '#1b1310', stache: true, stubble: true, bg: '#c7a060', coat: '#6a3a1e', hatType: 'sombrero' },
  { n: 'Iron Bess', sn: 'Bess', life: 3, a: 'Andere sehen sie 1 weiter entfernt.', skin: '#e2b08a', hat: '#5a5a60', hair: '#3a2418', scarf: '#2f5d8a', bg: '#8a7a6a', coat: '#3c3c44', hatType: 'cowboy', long: true },
  { n: 'Abner Falkenauge', sn: 'Abner', life: 4, a: 'Sieht alle anderen 1 näher.', skin: '#d39c74', hat: '#5c3b1e', hair: '#7a5a3a', beard: true, scar: true, bg: '#a7844e', coat: '#5a4026', hatType: 'cowboy' },
  { n: 'Lucky Lou', sn: 'Lou', life: 4, a: 'Trägt immer ein Hufeisen: 5–6 gewürfelt weicht aus.', skin: '#efc6a4', hat: '#8e2b1a', hair: '#d9a740', scarf: '#e8dcc0', stubble: true, bg: '#c49a5a', coat: '#4e3220', hatType: 'cowboy' },
  { n: 'Ma Delgado', sn: 'Ma', life: 4, a: 'Kann einen Schuss als Deckung verwenden.', skin: '#a26a44', hat: '#2e2a26', hair: '#a8a29a', scarf: '#b3321b', bg: '#9a6a50', coat: '#3a2a20', hatType: 'flat', long: true },
];

export const ROLES: Record<Role, { n: string; goal: string }> = {
  marshal: { n: 'Marshal', goal: 'Schalte alle Gesetzlosen und den Einzelgänger aus.' },
  deputy: { n: 'Deputy', goal: 'Beschütze den Marshal. Ihr gewinnt zusammen.' },
  outlaw: { n: 'Gesetzloser', goal: 'Schalte den Marshal aus.' },
  lone: { n: 'Einzelgänger', goal: 'Bleib als Letzter übrig – den Marshal zuletzt.' },
};

export const SETUP: Record<number, Role[]> = {
  3: ['marshal', 'outlaw', 'lone'],
  4: ['marshal', 'outlaw', 'outlaw', 'lone'],
  5: ['marshal', 'deputy', 'outlaw', 'outlaw', 'lone'],
  6: ['marshal', 'deputy', 'outlaw', 'outlaw', 'outlaw', 'lone'],
  7: ['marshal', 'deputy', 'deputy', 'outlaw', 'outlaw', 'outlaw', 'lone'],
};
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 7;
