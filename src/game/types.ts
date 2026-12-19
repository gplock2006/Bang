// Grundtypen von Staub & Blei.

export type CardType =
  | 'schuss' | 'deckung' | 'whiskey' | 'lagerfeuer' | 'kugelhagel' | 'stampede' | 'showdown'
  | 'taschendieb' | 'lasso' | 'postkutsche' | 'goldfund' | 'fesseln' | 'dynamit'
  | 'revolver' | 'karabiner' | 'bueffel' | 'schrot' | 'pferd' | 'fernglas' | 'hufeisen';

export type Slot = 'weapon' | 'horse' | 'scope' | 'charm';
export type Role = 'marshal' | 'deputy' | 'outlaw' | 'lone';

export interface Card { id: number; t: CardType }

export interface Player {
  id: number; // Sitzplatz (0..n-1), im Uhrzeigersinn
  name: string;
  kind: 'human' | 'bot';
  char: number;
  role: Role | null; // null = für diesen Betrachter verborgen
  life: number;
  max: number;
  hand: Card[]; // für andere Betrachter leer
  handCount: number;
  eq: Partial<Record<Slot, Card>>;
  tied: Card | null;
  dyn: Card | null;
  alive: boolean;
  revealed: boolean;
  rep: number; // wie freundlich jemand bisher zum Marshal war (für die Bots)
}

/** Worauf das Spiel gerade wartet, wenn jemand außerhalb seines Zuges reagieren muss. */
export interface Pending {
  kind: 'dodge' | 'give'; // dodge: Deckung spielen, give: Schuss abwerfen
  target: number;
  src: number;
  cause: 'schuss' | 'kugelhagel' | 'stampede' | 'showdown';
  queue: number[]; // weitere Betroffene (Kugelhagel / Stampede)
  other: number; // beim Showdown: der Gegenüber
  rolled?: boolean; // Hufeisen schon gewürfelt
}

export interface GameEvent {
  n: number;
  k: 'play' | 'hit' | 'roll' | 'boom' | 'dead' | 'heal' | 'dodge' | 'draw' | 'pass' | 'steal';
  p: number; // wer
  to?: number; // auf wen
  card?: CardType;
  v?: number; // Würfelzahl o. Ä.
}

export interface LogLine { t: string; c?: 'atk' | 'hit' | 'dead' | 'good' | 'me' }

export interface GameState {
  players: Player[];
  deck: Card[]; // für Mitspieler leer, nur deckCount zählt
  deckCount: number;
  disc: Card[]; // nur die obersten Karten
  turn: number;
  shots: number;
  pending: Pending | null;
  winner: 'law' | 'outlaw' | 'lone' | null;
  turnNo: number;
  log: LogLine[];
  ev: GameEvent[];
  evN: number;
  rng: number;
}

export type Action =
  | { type: 'play'; card: number; target?: number; pick?: 'hand' | Slot }
  | { type: 'respond'; card: number | null }
  | { type: 'end'; discard: number[] };

export type Result = { ok: true; state: GameState } | { ok: false; error: string };
