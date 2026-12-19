// Spieltisch: alle sitzen im Kreis, die eigene Hand liegt unten als Fächer,
// ausgespielte Karten fliegen in die Tischmitte.

import { HostSession, type Session } from './net';
import { CARDS, CHARS, ROLES } from './game/cards';
import { dist, options, range, shotLimit, targets, whyNot } from './game/rules';
import type { Card, GameEvent, GameState, Player, Slot } from './game/types';
import { badge, cardBack, cardFace, dice, illustration, portrait } from './art';
import { esc, h } from './dom';
import { rulesHTML } from './rules-text';

const CAUSE: Record<string, string> = { schuss: 'Schuss', kugelhagel: 'Kugelhagel', stampede: 'Stampede', showdown: 'Showdown' };
const SLOT_NAME: Record<Slot, string> = { weapon: 'Waffe', horse: 'Pferd', scope: 'Fernglas', charm: 'Glücksbringer' };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function bullets(p: Player) {
  let s = '';
  for (let i = 0; i < p.max; i++) {
    s += `<svg viewBox="0 0 10 24" class="${i < p.life ? '' : 'gone'}"><rect x="1" y="9" width="8" height="14" rx="1" fill="url(#g-brass)" stroke="#2a160a" stroke-width=".8"/><path d="M1 9 C1 3 4 1 5 1 C6 1 9 3 9 9Z" fill="url(#g-gun)" stroke="#2a160a" stroke-width=".8"/></svg>`;
  }
  return `<span class="lives" title="${p.life} von ${p.max} Leben">${s}</span>`;
}

function gear(p: Player) {
  const items = (Object.values(p.eq).filter(Boolean) as Card[]).map((c) => `<span class="tok" title="${esc(CARDS[c.t].n + ': ' + CARDS[c.t].sd)}">${illustration(c.t)}</span>`);
  if (p.dyn) items.push(`<span class="tok dyn" title="Dynamit! Explodiert bei 1–2 zu Zugbeginn.">${illustration('dynamit')}</span>`);
  if (p.tied) items.push(`<span class="tok tied" title="Gefesselt: würfelt zu Zugbeginn, 1–3 setzt aus.">${illustration('fesseln')}</span>`);
  return items.join('');
}

export class GameView {
  private root: HTMLDivElement;
  private seatsEl: HTMLDivElement;
  private centerEl: HTMLDivElement;
  private handEl: HTMLDivElement;
  private barEl: HTMLDivElement;
  private fxEl: HTMLDivElement;
  private logEl: HTMLDivElement;
  private toastEl: HTMLDivElement;
  private modalEl: HTMLDivElement;
  private topRole: HTMLSpanElement;
  private sel: number | null = null;
  private discard: Set<number> | null = null;
  private lastEv = -1;
  private prevActor: number | null = null;
  private toastTimer = 0;
  private overShown = false;
  private onResize = () => this.update();

  constructor(private app: HTMLElement, private s: Session, private onLeave: () => void) {
    this.seatsEl = h('div', { class: 'seats' });
    this.centerEl = h('div', { class: 'center' });
    this.handEl = h('div', { class: 'hand' });
    this.barEl = h('div', { class: 'bar' });
    this.fxEl = h('div', { class: 'fx' });
    this.logEl = h('div', { class: 'log' });
    this.toastEl = h('div', { class: 'toast' });
    this.modalEl = h('div', { class: 'modal' });
    this.topRole = h('span', { class: 'myrole' });
    const top = h('div', { class: 'topbar' },
      h('span', { class: 'brand' }, 'Staub & Blei'),
      this.topRole,
      h('span', { class: 'sp' }),
      h('button', { class: 'tb', onClick: () => this.logEl.classList.toggle('open') }, 'Verlauf'),
      h('button', { class: 'tb', onClick: () => this.modal(rulesHTML, [{ l: 'Verstanden', pri: true }]) }, 'Regeln'),
      h('button', { class: 'tb', onClick: () => this.modal('<h2>Spiel verlassen?</h2><p>Online übernimmt ein Computer deinen Platz.</p>', [{ l: 'Verlassen', pri: true, fn: () => this.onLeave() }, { l: 'Weiterspielen' }]) }, 'Verlassen'),
    );
    const table = h('div', { class: 'table' }, h('div', { class: 'felt' }), this.centerEl, this.seatsEl);
    const hud = h('div', { class: 'hud' }, this.barEl, this.handEl);
    this.root = h('div', { class: 'game' }, top, h('div', { class: 'arena' }, table), hud, this.logEl, this.fxEl, this.toastEl, this.modalEl);
    app.replaceChildren(this.root);

    this.seatsEl.addEventListener('click', (e) => this.clickSeat(e));
    this.handEl.addEventListener('click', (e) => this.clickCard(e));
    this.handEl.addEventListener('dblclick', (e) => {
      const b = (e.target as HTMLElement).closest('.hc') as HTMLElement | null;
      if (b && this.sel === +b.dataset.cid! && !CARDS[this.card(this.sel)!.t].tg) this.playSel();
    });
    window.addEventListener('resize', this.onResize);
    document.addEventListener('keydown', this.onKey);
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onKey);
    clearTimeout(this.toastTimer);
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (this.modalEl.classList.contains('on')) this.closeModal();
    else if (this.sel !== null || this.discard) { this.sel = null; this.discard = null; this.update(); }
  };

  private get st(): GameState | null { return this.s.state; }
  private get me(): Player | null { const s = this.st; return s && this.s.mySlot !== null ? s.players[this.s.mySlot] : null; }
  private card(id: number | null) { return id === null ? undefined : this.me?.hand.find((c) => c.id === id); }
  private myTurn() { const s = this.st, m = this.me; return !!(s && m && m.alive && !s.winner && !s.pending && s.turn === m.id); }

  toast(msg: string) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('on'), 2600);
  }

  private act(a: Parameters<Session['act']>[0]) {
    const err = this.s.act(a);
    if (err) this.toast(err);
  }

  // -------------------------------------------------------------------------
  // Darstellung
  // -------------------------------------------------------------------------
  update() {
    const s = this.st;
    if (!s) return;
    const m = this.me;
    if (this.sel !== null && (!this.card(this.sel) || !this.myTurn())) this.sel = null;
    if (this.discard && !this.myTurn()) this.discard = null;

    this.topRole.innerHTML = m ? `${m.role === 'marshal' ? badge() : ''}<b>${ROLES[m.role!].n}</b><span>${esc(ROLES[m.role!].goal)}</span>` : 'Zuschauer';
    this.renderSeats(s);
    this.renderCenter(s);
    this.renderHand(s);
    this.renderBar(s);
    this.logEl.innerHTML = `<h3>Verlauf</h3>` + [...s.log].reverse().map((l) => `<p class="${l.c ?? ''}">${esc(l.t)}</p>`).join('');

    // Animationen für neue Ereignisse
    const fresh = s.ev.filter((e) => e.n > this.lastEv);
    if (this.lastEv >= 0 && fresh.length && !reduced()) void this.animate(fresh);
    this.lastEv = s.evN;

    const act = s.winner ? null : s.pending ? s.pending.target : s.turn;
    if (m && act === m.id && this.prevActor !== m.id) this.toast(s.pending ? 'Du musst reagieren!' : 'Du bist dran!');
    this.prevActor = act;

    if (s.winner && !this.overShown) { this.overShown = true; setTimeout(() => this.showEnd(), 1400); }
    if (!s.winner) this.overShown = false;
  }

  private order(s: GameState) {
    const n = s.players.length, me = this.s.mySlot ?? 0;
    return Array.from({ length: n }, (_, k) => s.players[(me + k) % n]);
  }

  private renderSeats(s: GameState) {
    const m = this.me;
    const tg = this.selTargets();
    const list = this.order(s);
    const n = list.length;
    const r = this.seatsEl.getBoundingClientRect();
    const tall = r.height > r.width * 1.1;
    const rx = tall ? 40 : 44, ry = tall ? 41 : 39;
    const act = s.winner ? null : s.pending ? s.pending.target : s.turn;
    this.seatsEl.innerHTML = list.map((p, k) => {
      const a = Math.PI / 2 + (k * 2 * Math.PI) / n;
      const x = 50 + Math.cos(a) * rx, y = 50 + Math.sin(a) * ry;
      const ch = CHARS[p.char];
      const isMe = m && p.id === m.id;
      const role = p.role && (p.revealed || isMe) ? ROLES[p.role].n : '';
      const d = m && !isMe && p.alive && m.alive ? dist(s, m, p) : null;
      const cls = ['seat', isMe ? 'me' : '', act === p.id ? 'turn' : '', tg.includes(p) ? 'tg' : '', p.alive ? '' : 'dead', y < 30 ? 'up' : ''].join(' ');
      return `<button class="${cls}" data-pid="${p.id}" style="left:${x}%;top:${y}%" aria-label="${esc(p.name)}, ${esc(ch.n)}, ${p.life} Leben${tg.includes(p) ? ', als Ziel wählen' : ''}">
<span class="medal">${portrait(p.char)}${p.role === 'marshal' ? badge() : ''}${!p.alive ? '<span class="rip">Erledigt</span>' : ''}</span>
<span class="plate"><b>${esc(p.name)}</b><i>${esc(role || ch.n)}</i></span>
${bullets(p)}
<span class="meta">${isMe ? '' : `<span class="mini">${p.handCount}</span>`}${d !== null ? `<span class="dst" title="Entfernung">↔ ${d}</span>` : ''}${p.kind === 'bot' && !isMe ? '<span class="bot">KI</span>' : ''}</span>
<span class="gear">${gear(p)}</span>
</button>`;
    }).join('');
  }

  private renderCenter(s: GameState) {
    const top = s.disc.slice(-3);
    const last = [...s.log].reverse().find((l) => l.c !== 'me') ?? s.log[s.log.length - 1];
    this.centerEl.innerHTML = `
<div class="piles">
  <div class="pile deck">${cardBack()}${s.deckCount > 1 ? cardBack('under') : ''}<span class="cnt">${s.deckCount}</span></div>
  <div class="pile disc">${top.map((c, i) => `<div class="dc" style="--r:${((c.id * 37) % 22) - 11}deg;z-index:${i}">${cardFace(c.t)}</div>`).join('') || '<div class="empty"></div>'}</div>
</div>
<div class="say">${last ? esc(last.t) : ''}</div>`;
  }

  private renderHand(s: GameState) {
    const m = this.me;
    if (!m) { this.handEl.innerHTML = ''; return; }
    const pd = s.pending;
    const reactIds = pd && pd.target === m.id ? options(m, pd).map((c) => c.id) : [];
    const mine = this.myTurn();
    const n = m.hand.length;
    const W = this.handEl.clientWidth || 600;
    const cw = W < 520 ? 78 : innerHeight < 820 ? 100 : 112;
    const step = n > 1 ? Math.min(cw + 6, (W - cw - 16) / (n - 1)) : 0;
    this.handEl.style.setProperty('--cw', cw + 'px');
    this.handEl.innerHTML = m.hand.map((c, i) => {
      const off = i - (n - 1) / 2;
      const rot = off * Math.min(5, 36 / Math.max(n, 1));
      const lift = Math.abs(off) ** 2 * (n > 6 ? 1.2 : 2);
      let cls = '';
      if (this.discard) cls = this.discard.has(c.id) ? 'pick' : '';
      else if (this.sel === c.id) cls = 'sel';
      else if (reactIds.includes(c.id)) cls = 'react';
      else if (mine && whyNot(s, m, c.t)) cls = 'no';
      else if (!mine) cls = 'idle';
      return `<button class="hc ${cls}" data-cid="${c.id}" style="--rot:${rot}deg;--lift:${lift}px;margin-left:${i ? step - cw : 0}px;z-index:${i + 1}" aria-label="${esc(CARDS[c.t].n + ': ' + CARDS[c.t].sd)}">${cardFace(c.t)}</button>`;
    }).join('') || '<span class="empty-hand">Keine Karten auf der Hand</span>';
  }

  private renderBar(s: GameState) {
    const m = this.me;
    const pd = s.pending;
    let html = '';
    const btns: { l: string; cls?: string; fn: () => void; dis?: boolean }[] = [];
    if (s.winner) html = 'Spiel vorbei.';
    else if (!m) html = 'Du schaust zu.';
    else if (!m.alive) html = 'Du bist ausgeschieden. Die anderen spielen es aus.';
    else if (pd && pd.target === m.id) {
      const src = s.players[pd.cause === 'showdown' ? pd.other : pd.src];
      const opts = options(m, pd);
      const what = pd.kind === 'dodge'
        ? `<b>${esc(src.name)}</b>: ${CAUSE[pd.cause]} auf dich! Deckung spielen?`
        : pd.cause === 'showdown' ? `Showdown mit <b>${esc(src.name)}</b>: wirf einen Schuss ab, sonst verlierst du 1 Leben.` : `<b>${esc(src.name)}</b>: Stampede! Wirf einen Schuss ab, sonst verlierst du 1 Leben.`;
      html = `<span class="alert">${what}</span>`;
      const dk = opts.find((c) => c.t === 'deckung');
      const sh = opts.find((c) => c.t === 'schuss');
      if (pd.kind === 'dodge') {
        if (dk) btns.push({ l: 'Deckung spielen', cls: 'pri', fn: () => this.act({ type: 'respond', card: dk.id }) });
        if (sh) btns.push({ l: 'Schuss als Deckung', cls: dk ? '' : 'pri', fn: () => this.act({ type: 'respond', card: sh.id }) });
        btns.push({ l: 'Treffer nehmen', fn: () => this.act({ type: 'respond', card: null }) });
      } else {
        if (sh) btns.push({ l: 'Schuss abwerfen', cls: 'pri', fn: () => this.act({ type: 'respond', card: sh.id }) });
        btns.push({ l: '1 Leben verlieren', fn: () => this.act({ type: 'respond', card: null }) });
      }
    } else if (pd) html = `Warte auf <b>${esc(s.players[pd.target].name)}</b> …`;
    else if (s.turn !== m.id) html = `<b>${esc(s.players[s.turn].name)}</b> ist am Zug …`;
    else if (this.discard) {
      const need = Math.max(0, m.hand.length - m.life);
      html = `Du hast mehr Karten als Leben: wähle <b>${need}</b> zum Abwerfen (${this.discard.size}/${need}).`;
      btns.push({ l: 'Abwerfen', cls: 'pri', dis: this.discard.size !== need, fn: () => { const ids = [...this.discard!]; this.discard = null; this.act({ type: 'end', discard: ids }); } });
      btns.push({ l: 'Abbrechen', fn: () => { this.discard = null; this.update(); } });
    } else if (this.sel !== null) {
      const c = this.card(this.sel)!;
      const d = CARDS[c.t];
      html = `<span class="cinfo"><b>${d.n}</b> – ${esc(d.sd)}</span> ${d.tg ? '<span class="hint">Tippe auf ein leuchtendes Ziel am Tisch.</span>' : ''}`;
      if (!d.tg) btns.push({ l: d.slot ? 'Ausrüsten' : 'Ausspielen', cls: 'pri', fn: () => this.playSel() });
      btns.push({ l: 'Abbrechen', fn: () => { this.sel = null; this.update(); } });
    } else {
      html = `Dein Zug – Reichweite ${range(m)}, Schuss ${s.shots}/${shotLimit(m) > 9 ? '∞' : shotLimit(m)}. Tippe eine Karte an.`;
      btns.push({ l: 'Zug beenden', cls: 'pri', fn: () => this.endTurn() });
    }
    this.barEl.replaceChildren(
      h('div', { class: 'msg', html }),
      h('div', { class: 'btns' }, ...btns.map((b) => h('button', { class: 'btn ' + (b.cls ?? ''), disabled: !!b.dis, onClick: b.fn }, b.l))),
    );
  }

  private selTargets(): Player[] {
    const s = this.st, m = this.me, c = this.card(this.sel);
    if (!s || !m || !c || !this.myTurn()) return [];
    return targets(s, m, c.t) ?? [];
  }

  // -------------------------------------------------------------------------
  // Eingaben
  // -------------------------------------------------------------------------
  private clickCard(e: Event) {
    const b = (e.target as HTMLElement).closest('.hc') as HTMLElement | null;
    const s = this.st, m = this.me;
    if (!b || !s || !m) return;
    const id = +b.dataset.cid!;
    const c = m.hand.find((x) => x.id === id);
    if (!c) return;
    const pd = s.pending;
    if (pd && pd.target === m.id) {
      if (options(m, pd).some((x) => x.id === id)) this.act({ type: 'respond', card: id });
      else this.toast(pd.kind === 'dodge' ? 'Damit kannst du nicht ausweichen.' : 'Du brauchst einen Schuss.');
      return;
    }
    if (!this.myTurn()) { this.toast(`${CARDS[c.t].n}: ${CARDS[c.t].sd}`); return; }
    if (this.discard) {
      const need = Math.max(0, m.hand.length - m.life);
      if (this.discard.has(id)) this.discard.delete(id);
      else if (this.discard.size < need) this.discard.add(id);
      this.update();
      return;
    }
    if (this.sel === id) { this.sel = null; this.update(); return; }
    const why = whyNot(s, m, c.t);
    if (why) { this.toast(why); return; }
    this.sel = id;
    this.update();
  }

  private playSel() {
    const c = this.card(this.sel);
    if (!c) return;
    this.sel = null;
    this.act({ type: 'play', card: c.id });
  }

  private clickSeat(e: Event) {
    const b = (e.target as HTMLElement).closest('.seat') as HTMLElement | null;
    const s = this.st;
    if (!b || !s) return;
    const p = s.players[+b.dataset.pid!];
    const c = this.card(this.sel);
    if (c && this.selTargets().includes(p)) {
      this.sel = null;
      if (c.t === 'taschendieb' || c.t === 'lasso') return this.pickFrom(c, p);
      this.act({ type: 'play', card: c.id, target: p.id });
      return;
    }
    this.info(p);
  }

  private pickFrom(c: Card, t: Player) {
    const opts: { l: string; fn: () => void; pri?: boolean }[] = [];
    if (t.handCount) opts.push({ l: `Zufällige Handkarte (${t.handCount})`, pri: true, fn: () => this.act({ type: 'play', card: c.id, target: t.id, pick: 'hand' }) });
    for (const k of Object.keys(t.eq) as Slot[]) {
      const e = t.eq[k];
      if (e) opts.push({ l: `${CARDS[e.t].n} (${SLOT_NAME[k]})`, fn: () => this.act({ type: 'play', card: c.id, target: t.id, pick: k }) });
    }
    opts.push({ l: 'Abbrechen', fn: () => this.update() });
    this.modal(`<h2>${CARDS[c.t].n}</h2><p>Welche Karte von <b>${esc(t.name)}</b>?</p>`, opts);
  }

  private endTurn() {
    const m = this.me;
    if (!m) return;
    const need = m.hand.length - m.life;
    if (need > 0) { this.discard = new Set(); this.sel = null; this.update(); return; }
    this.act({ type: 'end', discard: [] });
  }

  private info(p: Player) {
    const ch = CHARS[p.char];
    const eq = (Object.values(p.eq).filter(Boolean) as Card[]).map((c) => `<li><b>${CARDS[c.t].n}</b> – ${esc(CARDS[c.t].sd)}</li>`).join('');
    this.modal(`<div class="info"><div class="ip">${portrait(p.char)}</div><div>
<h2>${esc(p.name)}</h2><p class="sub">${esc(ch.n)}${p.role && (p.revealed || p.id === this.s.mySlot) ? ' · ' + ROLES[p.role].n : ' · Rolle unbekannt'}</p>
<p><b>Fähigkeit:</b> ${esc(ch.a)}</p>
<p><b>Leben:</b> ${p.life}/${p.max} · <b>Handkarten:</b> ${p.handCount}</p></div></div>
${eq || p.dyn || p.tied ? `<ul>${eq}${p.dyn ? '<li><b>Dynamit</b> – explodiert bei 1–2 zu Zugbeginn.</li>' : ''}${p.tied ? '<li><b>Gefesselt</b> – würfelt zu Zugbeginn, 1–3 setzt aus.</li>' : ''}</ul>` : '<p>Keine Ausrüstung.</p>'}`, [{ l: 'Schließen', pri: true }]);
  }

  modal(html: string, btns: { l: string; pri?: boolean; fn?: () => void }[]) {
    this.modalEl.innerHTML = '';
    const box = h('div', { class: 'mbox', html });
    box.append(h('div', { class: 'btns' }, ...btns.map((b) => h('button', { class: 'btn ' + (b.pri ? 'pri' : ''), onClick: () => { this.closeModal(); b.fn?.(); } }, b.l))));
    this.modalEl.append(box);
    this.modalEl.classList.add('on');
    (box.querySelector('.btns button') as HTMLButtonElement | null)?.focus();
  }
  private closeModal() { this.modalEl.classList.remove('on'); }

  private showEnd() {
    const s = this.st;
    if (!s || !s.winner) return;
    const m = this.me;
    const team = { law: ['marshal', 'deputy'], outlaw: ['outlaw'], lone: ['lone'] }[s.winner];
    const title = { law: 'Recht und Ordnung siegen', outlaw: 'Die Gesetzlosen übernehmen die Stadt', lone: 'Der Einzelgänger reitet allein davon' }[s.winner];
    const won = m && team.includes(m.role!);
    const roster = s.players.map((p) => `<div class="ros ${team.includes(p.role!) ? 'w' : ''}">${portrait(p.char)}<span><b>${esc(p.name)}</b><br>${ROLES[p.role!].n}${p.alive ? '' : ' †'}</span></div>`).join('');
    const btns: { l: string; pri?: boolean; fn?: () => void }[] = [];
    if (this.s instanceof HostSession) {
      const hs = this.s;
      btns.push({ l: 'Nochmal spielen', pri: true, fn: () => { hs.backToLobby(); hs.start(); } });
      if (hs.lobby.code) btns.push({ l: 'Zur Lobby', fn: () => hs.backToLobby() });
    }
    btns.push({ l: 'Tisch ansehen' });
    btns.push({ l: 'Hauptmenü', fn: () => this.onLeave() });
    this.modal(`<h2>${title}</h2>${m ? `<p class="${won ? 'win' : 'lose'}">${won ? 'Du hast gewonnen!' : 'Du hast verloren.'}</p>` : ''}<div class="roster">${roster}</div>${this.s instanceof HostSession ? '' : '<p>Der Gastgeber kann eine neue Runde starten.</p>'}`, btns);
  }

  // -------------------------------------------------------------------------
  // Animationen
  // -------------------------------------------------------------------------
  private seatRect(pid: number) {
    const el = this.seatsEl.querySelector(`[data-pid="${pid}"] .medal`) as HTMLElement | null;
    return el?.getBoundingClientRect() ?? null;
  }
  private center(r: DOMRect | null) { return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }

  private fly(html: string, from: { x: number; y: number }, to: { x: number; y: number }, ms = 520, cls = '') {
    const el = h('div', { class: 'fly ' + cls, html });
    el.style.left = from.x + 'px';
    el.style.top = from.y + 'px';
    this.fxEl.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.3,1), opacity 200ms ${ms - 120}ms`;
      el.style.transform = `translate(${to.x - from.x}px, ${to.y - from.y}px) rotate(${(Math.random() * 30 - 15).toFixed(0)}deg)`;
      el.style.opacity = '0.2';
    }));
    setTimeout(() => el.remove(), ms + 200);
  }

  private pop(pid: number, text: string, cls: string) {
    const c = this.center(this.seatRect(pid));
    if (!c) return;
    const el = h('div', { class: 'pop ' + cls }, text);
    el.style.left = c.x + 'px';
    el.style.top = c.y + 'px';
    this.fxEl.append(el);
    setTimeout(() => el.remove(), 1300);
  }

  private flash(pid: number, cls: string) {
    const el = this.seatsEl.querySelector(`[data-pid="${pid}"]`);
    el?.classList.remove(cls);
    void (el as HTMLElement | null)?.offsetWidth;
    el?.classList.add(cls);
  }

  private async animate(evs: GameEvent[]) {
    const pile = this.center(this.centerEl.querySelector('.disc')?.getBoundingClientRect() ?? null);
    const deck = this.center(this.centerEl.querySelector('.deck')?.getBoundingClientRect() ?? null);
    const hand = this.center(this.handEl.getBoundingClientRect());
    const me = this.s.mySlot;
    let i = 0;
    for (const e of evs) {
      if (i++ > 0) await sleep(260);
      const from = e.p === me && e.k === 'play' && hand ? hand : this.center(this.seatRect(e.p));
      switch (e.k) {
        case 'play': {
          if (!from || !e.card) break;
          const d = CARDS[e.card];
          const toSeat = d.slot || e.card === 'dynamit' ? e.p : e.card === 'fesseln' ? e.to : null;
          const to = toSeat !== null && toSeat !== undefined ? this.center(this.seatRect(toSeat)) : pile;
          if (to) this.fly(cardFace(e.card), from, to, 560, 'face');
          if (e.to !== undefined && e.card === 'schuss') {
            const t = this.center(this.seatRect(e.to));
            if (t) setTimeout(() => this.fly('<span class="bullet"></span>', from, t, 260, 'shot'), 200);
          }
          break;
        }
        case 'draw': {
          const to = e.p === me && hand ? hand : from;
          if (deck && to) for (let k = 0; k < Math.min(e.v ?? 1, 3); k++) setTimeout(() => this.fly(cardBack(), deck, to, 450, 'back'), k * 90);
          break;
        }
        case 'hit': this.flash(e.p, 'hit'); this.pop(e.p, `−${e.v ?? 1}`, 'dmg'); break;
        case 'heal': this.pop(e.p, '+1', 'heal'); break;
        case 'dodge': this.pop(e.p, 'Ausgewichen!', 'ok'); break;
        case 'dead': this.pop(e.p, 'Erledigt!', 'dead'); break;
        case 'boom': this.flash(e.p, 'boom'); this.pop(e.p, 'BUMM!', 'boomt'); break;
        case 'roll': {
          const c = this.center(this.seatRect(e.p));
          if (c && e.v) {
            const el = h('div', { class: 'die', html: dice(e.v) });
            el.style.left = c.x + 'px';
            el.style.top = c.y + 'px';
            this.fxEl.append(el);
            setTimeout(() => el.remove(), 1500);
          }
          await sleep(400);
          break;
        }
        case 'steal': {
          const a = this.center(this.seatRect(e.to!)), b = e.p === me && hand ? hand : from;
          if (a && b) this.fly(cardBack(), a, b, 500, 'back');
          break;
        }
        case 'pass': {
          const a = from, b = this.center(this.seatRect(e.to!));
          if (a && b) this.fly(`<span class="tok dyn">${illustration('dynamit')}</span>`, a, b, 700, 'tokfly');
          break;
        }
      }
    }
  }
}
