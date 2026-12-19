// Regeln von Staub & Blei als reine Zustandsmaschine:
// applyAction(alter Zustand, Spieler, Aktion) -> neuer Zustand oder Fehler.
// Der Gastgeber prüft damit jeden Zug, die Mitspieler sehen nur viewFor(...).

import { CARDS, CHARS, ROLES, SETUP } from './cards';
import type { Action, Card, CardType, GameEvent, GameState, LogLine, Pending, Player, Result, Slot } from './types';

const LOG_MAX = 80;
const EV_MAX = 40;

// ---------------------------------------------------------------------------
// Zufall (im Zustand gespeichert, damit der Gastgeber alles nachvollziehbar würfelt)
// ---------------------------------------------------------------------------
function rand(s: GameState) {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rnd = (s: GameState, n: number) => Math.floor(rand(s) * n);
function shuffle<T>(s: GameState, a: T[]) {
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function roll(s: GameState, p: Player) {
  const v = 1 + rnd(s, 6);
  ev(s, { k: 'roll', p: p.id, v });
  return v;
}

// ---------------------------------------------------------------------------
// Hilfen
// ---------------------------------------------------------------------------
export const nm = (p: Player) => p.name;
function log(s: GameState, t: string, c?: LogLine['c']) {
  s.log.push(c ? { t, c } : { t });
  if (s.log.length > LOG_MAX) s.log.splice(0, s.log.length - LOG_MAX);
}
function ev(s: GameState, e: Omit<GameEvent, 'n'>) {
  s.ev.push({ ...e, n: ++s.evN });
  if (s.ev.length > EV_MAX) s.ev.splice(0, s.ev.length - EV_MAX);
}
export const alive = (s: GameState) => s.players.filter((p) => p.alive);
export function nextAlive(s: GameState, i: number) {
  const n = s.players.length;
  let j = i;
  do { j = (j + 1) % n; } while (!s.players[j].alive && j !== i);
  return j;
}
function draw(s: GameState, p: Player, n: number) {
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.deck = shuffle(s, s.disc); s.disc = []; }
    const c = s.deck.pop();
    if (!c) return;
    p.hand.push(c);
  }
  if (n > 0) ev(s, { k: 'draw', p: p.id, v: n });
}
function takeFromHand(p: Player, id: number) {
  const i = p.hand.findIndex((c) => c.id === id);
  return i < 0 ? null : p.hand.splice(i, 1)[0];
}

export function dist(s: GameState, a: Player, b: Player) {
  const al = alive(s);
  const i = al.indexOf(a), j = al.indexOf(b);
  if (i < 0 || j < 0) return 99;
  let d = Math.abs(i - j);
  d = Math.min(d, al.length - d);
  if (b.eq.horse) d++;
  if (b.char === 5) d++;
  if (a.eq.scope) d--;
  if (a.char === 6) d--;
  return Math.max(1, d);
}
export const range = (p: Player) => (p.eq.weapon ? CARDS[p.eq.weapon.t].range! : 1);
export const shotLimit = (p: Player) => (p.eq.weapon?.t === 'schrot' ? 99 : p.char === 0 ? 2 : 1);
const hasCards = (o: Player) => o.handCount > 0 || o.hand.length > 0 || Object.values(o.eq).some(Boolean);

/** Gültige Ziele einer Karte (oder null, wenn die Karte kein Ziel braucht). */
export function targets(s: GameState, p: Player, t: CardType): Player[] | null {
  const o = alive(s).filter((x) => x !== p);
  switch (CARDS[t].tg) {
    case 'range': return s.shots >= shotLimit(p) ? [] : o.filter((x) => dist(s, p, x) <= range(p));
    case 'any': return o;
    case 'near': return o.filter((x) => dist(s, p, x) <= 1 && hasCards(x));
    case 'cards': return o.filter(hasCards);
    case 'tie': return o.filter((x) => x.role !== 'marshal' && !x.tied);
  }
  return null;
}

/** Warum eine Karte gerade nicht spielbar ist (oder '' wenn doch). */
export function whyNot(s: GameState, p: Player, t: CardType): string {
  if (t === 'deckung') return 'Deckung spielst du, wenn auf dich geschossen wird.';
  if (t === 'whiskey' && p.life >= p.max) return 'Du hast schon volle Leben.';
  if (t === 'dynamit' && p.dyn) return 'Vor dir liegt schon Dynamit.';
  const tg = targets(s, p, t);
  if (tg && !tg.length) {
    if (t === 'schuss' && s.shots >= shotLimit(p)) return 'Du hast in diesem Zug schon geschossen.';
    if (t === 'schuss') return 'Niemand ist in deiner Reichweite.';
    return `${CARDS[t].n}: gerade kein gültiges Ziel.`;
  }
  return '';
}

/** Mit welchen Karten kann der Spieler auf die offene Frage reagieren? */
export function options(p: Player, pd: Pending): Card[] {
  if (pd.kind === 'dodge') return p.hand.filter((c) => c.t === 'deckung' || (p.char === 8 && c.t === 'schuss'));
  return p.hand.filter((c) => c.t === 'schuss');
}

function rep(src: Player, t: Player) {
  if (src.role === 'marshal' || src === t) return;
  if (t.role === 'marshal') src.rep -= 4;
  else if (t.rep < 0) src.rep += 2;
  else if (t.rep > 0) src.rep -= 2;
  src.rep = Math.max(-20, Math.min(20, src.rep));
}

// ---------------------------------------------------------------------------
// Spielaufbau
// ---------------------------------------------------------------------------
export function createGame(seats: { name: string; kind: 'human' | 'bot' }[], seed: number): GameState {
  const s: GameState = {
    players: [], deck: [], deckCount: 0, disc: [], turn: 0, shots: 0, pending: null, winner: null,
    turnNo: 0, log: [], ev: [], evN: 0, rng: seed | 0,
  };
  const n = seats.length;
  const roles = shuffle(s, SETUP[n].slice());
  const chars = shuffle(s, [...CHARS.keys()]);
  let id = 0;
  for (const t of Object.keys(CARDS) as CardType[]) for (let i = 0; i < CARDS[t].k; i++) s.deck.push({ id: id++, t });
  shuffle(s, s.deck);
  s.players = seats.map((seat, i) => {
    const role = roles[i];
    const max = CHARS[chars[i]].life + (role === 'marshal' ? 1 : 0);
    return {
      id: i, name: seat.kind === 'bot' ? CHARS[chars[i]].sn : seat.name, kind: seat.kind, char: chars[i], role, life: max, max, hand: [], handCount: 0,
      eq: {}, tied: null, dyn: null, alive: true, revealed: role === 'marshal', rep: role === 'marshal' ? 50 : 0,
    };
  });
  for (const p of s.players) draw(s, p, p.life);
  s.ev = [];
  s.turn = s.players.findIndex((p) => p.role === 'marshal');
  log(s, `Neues Spiel mit ${n} Leuten. ${nm(s.players[s.turn])} ist der Marshal und beginnt.`);
  startTurn(s);
  settle(s);
  sync(s);
  return s;
}

function sync(s: GameState) {
  for (const p of s.players) p.handCount = p.hand.length;
  s.deckCount = s.deck.length;
}

// ---------------------------------------------------------------------------
// Ablauf
// ---------------------------------------------------------------------------
function startTurn(s: GameState) {
  for (let guard = 0; guard < 50 && !s.winner; guard++) {
    const p = s.players[s.turn];
    s.shots = 0;
    s.turnNo++;
    if (!p.alive) { s.turn = nextAlive(s, s.turn); continue; }
    if (p.dyn) {
      const r = roll(s, p);
      if (r <= 2) {
        log(s, `${nm(p)}: Dynamit-Wurf ${r} – BUMM! 3 Leben weg.`, 'hit');
        ev(s, { k: 'boom', p: p.id });
        s.disc.push(p.dyn);
        p.dyn = null;
        damage(s, p, null, 3);
        if (s.winner) return;
        if (!p.alive) { s.turn = nextAlive(s, s.turn); continue; }
      } else {
        let j = nextAlive(s, p.id);
        while (j !== p.id && s.players[j].dyn) j = nextAlive(s, j);
        if (j !== p.id) {
          s.players[j].dyn = p.dyn;
          p.dyn = null;
          log(s, `${nm(p)}: Dynamit-Wurf ${r} – die Lunte brennt weiter, ab zu ${nm(s.players[j])}.`);
          ev(s, { k: 'pass', p: p.id, to: j, card: 'dynamit' });
        } else log(s, `${nm(p)}: Dynamit-Wurf ${r} – Glück gehabt.`);
      }
    }
    if (p.tied) {
      const r = roll(s, p);
      s.disc.push(p.tied);
      p.tied = null;
      if (r <= 3) {
        log(s, `${nm(p)}: gefesselt, würfelt ${r} – setzt diese Runde aus.`);
        s.turn = nextAlive(s, s.turn);
        continue;
      }
      log(s, `${nm(p)}: würfelt ${r} und befreit sich aus den Fesseln.`);
    }
    draw(s, p, p.char === 3 ? 3 : 2);
    log(s, `${nm(p)} ist am Zug.`, p.kind === 'human' ? 'me' : undefined);
    return;
  }
}

function damage(s: GameState, t: Player, src: Player | null, n: number) {
  t.life -= n;
  ev(s, { k: 'hit', p: t.id, v: n, to: src?.id });
  log(s, `${nm(t)}: verliert ${n} Leben.`, 'hit');
  if (t.char === 4 && t.life > 0) { draw(s, t, n); log(s, `${nm(t)}: zieht nach dem Treffer ${n} Karte${n > 1 ? 'n' : ''}.`); }
  while (t.life <= 0 && alive(s).length > 2) {
    const w = t.hand.find((c) => c.t === 'whiskey');
    if (!w) break;
    t.hand.splice(t.hand.indexOf(w), 1);
    s.disc.push(w);
    t.life += t.char === 2 ? 2 : 1;
    ev(s, { k: 'heal', p: t.id, card: 'whiskey' });
    log(s, `${nm(t)}: rettet sich mit Whiskey!`, 'good');
  }
  if (t.life <= 0) die(s, t, src);
}

function die(s: GameState, t: Player, k: Player | null) {
  t.life = 0;
  t.alive = false;
  t.revealed = true;
  s.disc.push(...t.hand, ...(Object.values(t.eq).filter(Boolean) as Card[]));
  if (t.tied) s.disc.push(t.tied);
  if (t.dyn) s.disc.push(t.dyn);
  t.hand = []; t.eq = {}; t.tied = null; t.dyn = null;
  ev(s, { k: 'dead', p: t.id });
  log(s, `${nm(t)} ist ausgeschieden – war ${ROLES[t.role!].n}.`, 'dead');
  const w = winner(s);
  if (w) {
    s.winner = w;
    s.pending = null;
    for (const p of s.players) p.revealed = true;
    log(s, { law: 'Recht und Ordnung siegen!', outlaw: 'Die Gesetzlosen übernehmen die Stadt!', lone: 'Der Einzelgänger reitet allein davon!' }[w], 'dead');
    return;
  }
  if (k && k.alive && k !== t) {
    if (t.role === 'outlaw') { draw(s, k, 3); log(s, `${nm(k)}: Kopfgeld! 3 Karten.`, 'good'); }
    if (k.role === 'marshal' && t.role === 'deputy') {
      s.disc.push(...k.hand, ...(Object.values(k.eq).filter(Boolean) as Card[]));
      k.hand = []; k.eq = {};
      log(s, 'Der Marshal hat seinen eigenen Deputy erwischt und verliert alle Karten.', 'hit');
    }
  }
}

function winner(s: GameState): GameState['winner'] {
  const al = alive(s);
  const m = s.players.find((p) => p.role === 'marshal')!;
  if (!m.alive) return al.length === 1 && al[0].role === 'lone' ? 'lone' : 'outlaw';
  if (!al.some((p) => p.role === 'outlaw' || p.role === 'lone')) return 'law';
  return null;
}

/** Nach jeder Aktion: automatische Folgen abarbeiten, bis jemand entscheiden muss. */
function settle(s: GameState) {
  for (let guard = 0; guard < 200 && !s.winner; guard++) {
    const pd = s.pending;
    if (pd) {
      const t = s.players[pd.target];
      if (!t.alive) { nextInQueue(s); continue; }
      if (pd.kind === 'dodge' && !pd.rolled) {
        pd.rolled = true;
        const n = (t.eq.charm ? 1 : 0) + (t.char === 7 ? 1 : 0);
        let lucky = false;
        for (let i = 0; i < n && !lucky; i++) {
          const r = roll(s, t);
          lucky = r >= 5;
          log(s, `${nm(t)}: Hufeisen-Wurf ${r}${lucky ? ' – Glück gehabt!' : ''}`, lucky ? 'good' : undefined);
        }
        if (lucky) { ev(s, { k: 'dodge', p: t.id }); nextInQueue(s); continue; }
      }
      if (options(t, pd).length) return; // Spieler muss entscheiden
      if (pd.kind === 'give') log(s, `${nm(t)}: hat keinen Schuss zum Abwerfen.`);
      fail(s);
      continue;
    }
    const cur = s.players[s.turn];
    if (!cur.alive) { s.turn = nextAlive(s, s.turn); startTurn(s); continue; }
    return;
  }
}

function nextInQueue(s: GameState) {
  const pd = s.pending!;
  while (pd.queue.length) {
    const nx = pd.queue.shift()!;
    if (s.players[nx].alive) { pd.target = nx; pd.rolled = false; return; }
  }
  s.pending = null;
}

function fail(s: GameState) {
  const pd = s.pending!;
  const t = s.players[pd.target];
  if (pd.cause === 'showdown') {
    s.pending = null;
    damage(s, t, s.players[pd.other], 1);
    return;
  }
  damage(s, t, s.players[pd.src], 1);
  if (s.pending === pd) nextInQueue(s);
}

// ---------------------------------------------------------------------------
// Aktionen
// ---------------------------------------------------------------------------
export function applyAction(prev: GameState, who: number, a: Action): Result {
  if (prev.winner) return { ok: false, error: 'Das Spiel ist vorbei.' };
  const s: GameState = structuredClone(prev);
  const p = s.players[who];
  if (!p) return { ok: false, error: 'Unbekannter Spieler.' };
  const err = a.type === 'respond' ? respond(s, p, a.card) : a.type === 'play' ? play(s, p, a) : end(s, p, a.discard);
  if (err) return { ok: false, error: err };
  settle(s);
  sync(s);
  return { ok: true, state: s };
}

function respond(s: GameState, p: Player, cardId: number | null): string | null {
  const pd = s.pending;
  if (!pd || pd.target !== p.id) return 'Du musst gerade nicht reagieren.';
  if (cardId === null) { fail(s); return null; }
  const c = options(p, pd).find((x) => x.id === cardId);
  if (!c) return 'Diese Karte passt hier nicht.';
  takeFromHand(p, c.id);
  s.disc.push(c);
  if (pd.kind === 'dodge') {
    ev(s, { k: 'dodge', p: p.id, card: c.t });
    log(s, `${nm(p)}: ${CARDS[c.t].n} – ausgewichen.`, 'good');
    nextInQueue(s);
  } else {
    ev(s, { k: 'play', p: p.id, card: c.t });
    log(s, `${nm(p)}: wirft einen Schuss ab.`);
    if (pd.cause === 'showdown') { const o = pd.other; pd.other = pd.target; pd.target = o; }
    else nextInQueue(s);
  }
  return null;
}

function play(s: GameState, p: Player, a: Extract<Action, { type: 'play' }>): string | null {
  if (s.turn !== p.id) return 'Du bist nicht am Zug.';
  if (s.pending) return 'Erst muss jemand reagieren.';
  if (!p.alive) return 'Du bist ausgeschieden.';
  const c = p.hand.find((x) => x.id === a.card);
  if (!c) return 'Diese Karte hast du nicht.';
  const d = CARDS[c.t];
  const why = whyNot(s, p, c.t);
  if (why) return why;
  let t: Player | null = null;
  if (d.tg) {
    t = a.target === undefined ? null : s.players[a.target] ?? null;
    if (!t || !targets(s, p, c.t)!.includes(t)) return 'Ungültiges Ziel.';
  }
  if ((c.t === 'taschendieb' || c.t === 'lasso') && t) {
    const pick = a.pick ?? 'hand';
    if (pick === 'hand' ? !t.hand.length : !t.eq[pick]) return 'Diese Karte gibt es dort nicht.';
  }
  takeFromHand(p, c.id);
  ev(s, { k: 'play', p: p.id, to: t?.id, card: c.t });

  if (d.slot) {
    const old = p.eq[d.slot];
    if (old) s.disc.push(old);
    p.eq[d.slot] = c;
    log(s, `${nm(p)}: rüstet ${d.n} aus.`);
    return null;
  }
  if (c.t === 'fesseln') {
    t!.tied = c; rep(p, t!);
    log(s, `${nm(p)}: legt ${nm(t!)} Fesseln an.`, 'atk');
    return null;
  }
  if (c.t === 'dynamit') {
    p.dyn = c;
    log(s, `${nm(p)}: legt eine Stange Dynamit vor sich. Die Lunte brennt!`, 'atk');
    return null;
  }
  s.disc.push(c);
  switch (c.t) {
    case 'schuss':
      s.shots++; rep(p, t!);
      log(s, `${nm(p)}: Schuss auf ${nm(t!)}.`, 'atk');
      s.pending = { kind: 'dodge', target: t!.id, src: p.id, cause: 'schuss', queue: [], other: p.id };
      break;
    case 'whiskey': {
      const h = p.char === 2 ? 2 : 1;
      p.life = Math.min(p.max, p.life + h);
      ev(s, { k: 'heal', p: p.id, card: 'whiskey' });
      log(s, `${nm(p)}: Whiskey, +${h} Leben.`, 'good');
      break;
    }
    case 'lagerfeuer':
      for (const o of alive(s)) { o.life = Math.min(o.max, o.life + 1); ev(s, { k: 'heal', p: o.id }); }
      log(s, `${nm(p)}: Lagerfeuer – alle erhalten 1 Leben.`, 'good');
      break;
    case 'kugelhagel':
    case 'stampede': {
      log(s, `${nm(p)}: ${d.n}!`, 'atk');
      const q: number[] = [];
      for (let j = nextAlive(s, p.id); j !== p.id; j = nextAlive(s, j)) { q.push(j); rep(p, s.players[j]); }
      const first = q.shift()!;
      s.pending = { kind: c.t === 'kugelhagel' ? 'dodge' : 'give', target: first, src: p.id, cause: c.t, queue: q, other: p.id };
      break;
    }
    case 'showdown':
      rep(p, t!);
      log(s, `${nm(p)}: Showdown mit ${nm(t!)}! Wer zuerst keinen Schuss mehr hat, verliert.`, 'atk');
      s.pending = { kind: 'give', target: t!.id, src: p.id, cause: 'showdown', queue: [], other: p.id };
      break;
    case 'taschendieb':
    case 'lasso': {
      rep(p, t!);
      const pick = a.pick ?? 'hand';
      let got: Card;
      if (pick === 'hand') got = t!.hand.splice(rnd(s, t!.hand.length), 1)[0];
      else { got = t!.eq[pick]!; delete t!.eq[pick]; }
      const what = pick === 'hand' ? 'eine Handkarte' : CARDS[got.t].n;
      if (c.t === 'taschendieb') {
        p.hand.push(got);
        ev(s, { k: 'steal', p: p.id, to: t!.id });
        log(s, `${nm(p)}: Taschendieb – nimmt ${what} von ${nm(t!)}.`, 'atk');
      } else {
        s.disc.push(got);
        log(s, `${nm(p)}: Lasso – ${nm(t!)} verliert ${what}${pick === 'hand' ? ` (${CARDS[got.t].n})` : ''}.`, 'atk');
      }
      break;
    }
    case 'postkutsche': draw(s, p, 2); log(s, `${nm(p)}: Postkutsche, 2 Karten.`); break;
    case 'goldfund': draw(s, p, 3); log(s, `${nm(p)}: Goldfund, 3 Karten.`); break;
  }
  return null;
}

function end(s: GameState, p: Player, discard: number[]): string | null {
  if (s.turn !== p.id) return 'Du bist nicht am Zug.';
  if (s.pending) return 'Erst muss jemand reagieren.';
  const need = Math.max(0, p.hand.length - p.life);
  const ids = [...new Set(discard)];
  if (ids.length !== need) return need ? `Wirf genau ${need} Karte${need > 1 ? 'n' : ''} ab.` : 'Du musst nichts abwerfen.';
  for (const id of ids) if (!p.hand.some((c) => c.id === id)) return 'Diese Karte hast du nicht.';
  for (const id of ids) s.disc.push(takeFromHand(p, id)!);
  if (ids.length) log(s, `${nm(p)}: wirft ${ids.length} Karte${ids.length > 1 ? 'n' : ''} ab.`);
  s.turn = nextAlive(s, s.turn);
  startTurn(s);
  return null;
}

// ---------------------------------------------------------------------------
// Sicht eines Spielers: fremde Handkarten, verdeckte Rollen und der Stapel bleiben geheim.
// ---------------------------------------------------------------------------
export function viewFor(s: GameState, viewer: number | null): GameState {
  const v: GameState = structuredClone(s);
  for (const p of v.players) {
    p.handCount = p.hand.length;
    if (p.id !== viewer) {
      p.hand = [];
      if (!p.revealed) p.role = null;
      p.rep = 0;
    }
  }
  v.deck = [];
  v.disc = v.disc.slice(-6);
  v.rng = 0;
  return v;
}

/** Wer muss gerade handeln? */
export function actor(s: GameState): number | null {
  if (s.winner) return null;
  return s.pending ? s.pending.target : s.turn;
}

export { CARDS, CHARS, ROLES };
export type { Slot };
