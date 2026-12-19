// Computergegner: entscheidet immer genau eine Aktion.
// Er nutzt nur, was ein echter Spieler wissen kann: die eigene Rolle, offene Rollen
// und wie sich die anderen bisher verhalten haben (rep).

import { CARDS } from './cards';
import { alive, options, targets, whyNot } from './rules';
import type { Action, Card, GameState, Player } from './types';

function want(s: GameState, b: Player, o: Player): number {
  if (o === b || !o.alive) return -1;
  const m = o.role === 'marshal' && o.revealed;
  const r = b.role;
  if (r === 'marshal' || r === 'deputy') {
    if (m) return -1;
    if (o.revealed && o.role === 'deputy') return -1;
    if (o.revealed && (o.role === 'outlaw' || o.role === 'lone')) return 20;
    if (o.rep < 0) return 10 - o.rep;
    return r === 'marshal' && s.turnNo > alive(s).length * 2 && o.rep === 0 ? 1 : -1;
  }
  if (r === 'outlaw') {
    if (m) return 100;
    if (o.revealed && o.role === 'outlaw') return -1;
    return o.rep > 0 ? 5 + o.rep : -1;
  }
  // Einzelgänger: erst alle anderen, den Marshal zuletzt
  const others = alive(s).filter((x) => x !== b && x.role !== 'marshal').length;
  if (m) return others ? -1 : 100;
  return 5 + Math.abs(o.rep) + (o.rep < 0 ? 3 : 0);
}

function worth(p: Player, c: Card): number {
  const d = CARDS[c.t];
  if (d.slot) {
    const cur = p.eq[d.slot];
    return cur && (d.slot !== 'weapon' || CARDS[cur.t].val! >= d.val!) ? 0 : 5;
  }
  const v: Partial<Record<Card['t'], number>> = {
    whiskey: p.life < p.max ? 9 : 7, deckung: 8, schuss: 7, goldfund: 6, postkutsche: 5, kugelhagel: 6,
    stampede: 5, lagerfeuer: 4, showdown: 4, lasso: 4, taschendieb: 4, fesseln: 3, dynamit: 3,
  };
  return v[c.t] ?? 2;
}

export function botAction(s: GameState, id: number): Action | null {
  const p = s.players[id];
  if (!p || !p.alive || s.winner) return null;

  if (s.pending) {
    if (s.pending.target !== id) return null;
    const opts = options(p, s.pending);
    const pick = opts.find((c) => c.t === 'deckung') ?? opts[0];
    return { type: 'respond', card: pick ? pick.id : null };
  }
  if (s.turn !== id) return null;

  const H = p.hand;
  const has = (t: Card['t']) => H.find((c) => c.t === t && !whyNot(s, p, c.t));
  const best = (l: Player[] | null) =>
    (l ?? []).filter((o) => want(s, p, o) > 0).sort((a, b) => want(s, p, b) - a.life * 0.5 - (want(s, p, a) - b.life * 0.5))[0];
  const playOn = (c: Card, t?: Player): Action => {
    const a: Action = { type: 'play', card: c.id, target: t?.id };
    if (t && (c.t === 'taschendieb' || c.t === 'lasso')) {
      const slot = (['weapon', 'charm', 'horse', 'scope'] as const).find((k) => t.eq[k]);
      a.pick = slot ?? 'hand';
      if (!slot && !t.hand.length) a.pick = 'hand';
    }
    return a;
  };

  for (const c of H) {
    const d = CARDS[c.t];
    if (!d.slot) continue;
    const cur = p.eq[d.slot];
    if (d.slot === 'weapon' ? !cur || CARDS[cur.t].val! < d.val! : !cur) return playOn(c);
  }
  const w = has('whiskey');
  if (w && p.life < p.max) return playOn(w);
  const lf = has('lagerfeuer');
  if (lf && p.life < p.max) return playOn(lf);
  for (const t of ['goldfund', 'postkutsche'] as const) { const c = has(t); if (c) return playOn(c); }
  const dy = has('dynamit');
  if (dy && p.life >= 3 && p.role !== 'marshal') return playOn(dy);

  const enemies = alive(s).filter((o) => want(s, p, o) > 0);
  if (enemies.length) {
    for (const t of ['kugelhagel', 'stampede'] as const) {
      const c = has(t);
      if (c && (p.role === 'outlaw' || p.role === 'lone' || enemies.length >= Math.ceil((alive(s).length - 1) / 2))) return playOn(c);
    }
    for (const k of ['fesseln', 'lasso', 'taschendieb', 'showdown', 'schuss'] as const) {
      const c = has(k);
      if (!c) continue;
      if (k === 'showdown' && !H.some((x) => x.t === 'schuss')) continue;
      const t = best(targets(s, p, k));
      if (t) {
        if ((k === 'taschendieb' || k === 'lasso') && !t.hand.length && !Object.values(t.eq).some(Boolean)) continue;
        return playOn(c, t);
      }
    }
  }

  // Zug beenden, überzählige Karten abwerfen
  const need = Math.max(0, H.length - p.life);
  const sorted = [...H].sort((a, b) => worth(p, a) - worth(p, b));
  return { type: 'end', discard: sorted.slice(0, need).map((c) => c.id) };
}
