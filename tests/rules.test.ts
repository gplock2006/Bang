import { describe, expect, it } from 'vitest';
import { applyAction, createGame, viewFor, actor } from '../src/game/rules';
import { botAction } from '../src/game/bot';
import type { GameState } from '../src/game/types';
import { CARDS } from '../src/game/cards';
const TOTAL = Object.values(CARDS).reduce((n, c) => n + c.k, 0);

function playOut(n: number, seed: number) {
  let s: GameState = createGame(Array.from({ length: n }, (_, i) => ({ name: 'P' + i, kind: 'bot' as const })), seed);
  let steps = 0;
  while (!s.winner && steps < 5000) {
    const who = actor(s)!;
    const a = botAction(s, who);
    expect(a, `Bot ${who} hat keine Aktion`).not.toBeNull();
    const r = applyAction(s, who, a!);
    if (!r.ok) throw new Error(`Aktion abgelehnt (${r.error}): ${JSON.stringify(a)}`);
    s = r.state;
    steps++;
  }
  return { s, steps };
}

function cardCount(s: GameState) {
  return s.deck.length + s.disc.length + s.players.reduce((n, p) =>
    n + p.hand.length + Object.values(p.eq).filter(Boolean).length + (p.tied ? 1 : 0) + (p.dyn ? 1 : 0), 0);
}

describe('Staub & Blei', () => {
  it('Bots spielen viele Partien bis zum Ende', () => {
    const wins: Record<string, number> = {};
    for (let seed = 1; seed <= 150; seed++) {
      const n = 3 + (seed % 5);
      const { s } = playOut(n, seed);
      expect(s.winner, `Partie ${seed} ohne Sieger`).not.toBeNull();
      expect(cardCount(s)).toBe(TOTAL);
      wins[s.winner!] = (wins[s.winner!] ?? 0) + 1;
    }
    expect(Object.keys(wins).length).toBe(3);
  });

  it('Die Sicht eines Spielers verrät keine fremden Karten oder Rollen', () => {
    const s = createGame(Array.from({ length: 5 }, (_, i) => ({ name: 'P' + i, kind: 'bot' as const })), 7);
    const v = viewFor(s, 2);
    expect(v.deck.length).toBe(0);
    expect(v.deckCount).toBeGreaterThan(0);
    for (const p of v.players) {
      if (p.id === 2) expect(p.hand.length).toBeGreaterThan(0);
      else { expect(p.hand.length).toBe(0); expect(p.handCount).toBeGreaterThan(0); }
      if (p.id !== 2 && p.role !== 'marshal') expect(p.role).toBeNull();
    }
  });

  it('Falsche Aktionen werden abgelehnt', () => {
    const s = createGame(Array.from({ length: 4 }, (_, i) => ({ name: 'P' + i, kind: 'bot' as const })), 3);
    const other = (s.turn + 1) % 4;
    expect(applyAction(s, other, { type: 'end', discard: [] }).ok).toBe(false);
    const p = s.players[s.turn];
    expect(applyAction(s, s.turn, { type: 'play', card: 99999 }).ok).toBe(false);
    const dk = p.hand.find((c) => c.t === 'deckung');
    if (dk) expect(applyAction(s, s.turn, { type: 'play', card: dk.id }).ok).toBe(false);
  });

  it('Dynamit explodiert oder wandert weiter', () => {
    let seen = 0;
    for (let seed = 1; seed <= 150; seed++) {
      const { s } = playOut(4 + (seed % 3), seed * 17);
      seen += s.log.filter((l) => /Dynamit-Wurf/.test(l.t)).length;
    }
    expect(seen).toBeGreaterThan(0);
  });
});
