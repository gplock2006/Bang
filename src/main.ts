import '@fontsource/rye';
import '@fontsource/barlow-semi-condensed/400.css';
import '@fontsource/barlow-semi-condensed/600.css';
import '@fontsource/barlow-semi-condensed/700.css';
import './style.css';
import { ClientSession, HostSession, normalizeCode, prepareNetwork, relayInfo, type Session } from './net';
import { GameView } from './game-view';
import { esc, h } from './dom';
import { DEFS, badge, cardFace, portrait } from './art';
import { BACKDROP } from './backdrop';
import { rulesHTML } from './rules-text';
import { MAX_PLAYERS, MIN_PLAYERS, SETUP, ROLES } from './game/cards';

document.body.insertAdjacentHTML('afterbegin', DEFS + BACKDROP);
const app = document.getElementById('app')!;
const PUBLIC_URL: string = import.meta.env.VITE_PUBLIC_URL || (location.protocol.startsWith('http') ? location.origin + location.pathname : '');

let session: Session | null = null;
let view: GameView | null = null;

function screen(...kids: (Node | null)[]) {
  view?.destroy();
  view = null;
  app.replaceChildren(h('div', { class: 'screen' }, h('div', { class: 'poster' }, ...kids.filter((k): k is Node => k !== null))));
}

function getName() { try { return localStorage.getItem('sb-name') || ''; } catch { return ''; } }
function setName(n: string) { try { localStorage.setItem('sb-name', n); } catch { /* egal */ } }

function leave() {
  view?.destroy();
  view = null;
  session?.close();
  session = null;
  history.replaceState(null, '', location.pathname);
  menu();
}

// ---------------------------------------------------------------------------
// Hauptmenü
// ---------------------------------------------------------------------------
function menu(error = '') {
  const params = new URLSearchParams(location.search);
  const linkCode = normalizeCode(params.get('lobby') || '');
  const name = h('input', { type: 'text', id: 'name', maxLength: 16, placeholder: 'Dein Name', value: getName(), autocomplete: 'nickname' });
  const code = h('input', { type: 'text', id: 'code', class: 'code', maxLength: 6, placeholder: 'CODE', value: linkCode });
  const err = h('div', { class: 'error' }, error);
  const needName = () => {
    const n = name.value.trim();
    if (!n) { err.textContent = 'Bitte gib zuerst deinen Namen ein.'; name.focus(); return null; }
    setName(n);
    return n;
  };

  screen(
    h('div', { class: 'wanted' }, 'Willkommen in Dry Creek'),
    h('h1', {}, 'Staub & Blei'),
    h('div', { class: 'hero', html: `<div class="hp">${portrait(4)}</div>${cardFace('schuss', 'tilt-l')}${cardFace('dynamit', 'tilt-r')}<div class="hp">${portrait(0)}</div>` }),
    h('p', { class: 'sub' }, 'Ein Western-Kartenspiel mit geheimen Rollen für 3 bis 7 Leute'),
    h('label', { for: 'name' }, 'Dein Name'),
    name,
    linkCode
      ? h('div', {},
        h('p', { class: 'hint' }, 'Du wurdest in eine Lobby eingeladen:'),
        code,
        h('button', { class: 'btn pri wide', onClick: () => { const n = needName(); if (n) join(n, code.value, err); } }, 'Lobby beitreten'),
        h('button', { class: 'btn link wide', onClick: () => { history.replaceState(null, '', location.pathname); menu(); } }, 'Nein, zum Hauptmenü'))
      : h('div', {},
        h('button', { class: 'btn pri wide', onClick: () => { const n = needName(); if (n) single(n); } }, 'Gegen Computer spielen'),
        h('button', { class: 'btn wide', onClick: () => { const n = needName(); if (n) host(n, err); } }, 'Online-Lobby erstellen'),
        h('div', { class: 'divider' }, 'oder mit Code beitreten'),
        h('div', { class: 'row' }, code, h('button', { class: 'btn', onClick: () => { const n = needName(); if (n) join(n, code.value, err); } }, 'Beitreten')),
        h('button', { class: 'btn link wide', onClick: rules }, 'Spielregeln')),
    err,
    h('p', { class: 'legal' }, h('a', { href: './datenschutz.html' }, 'Datenschutz')),
  );
  if (!name.value) name.focus();
}

function rules() {
  const box = h('div', { html: rulesHTML });
  screen(box, h('button', { class: 'btn wide', onClick: () => menu() }, 'Zurück'));
}

// ---------------------------------------------------------------------------
// Lobby
// ---------------------------------------------------------------------------
function single(name: string) {
  const s = new HostSession(name, false);
  for (let i = 0; i < 4; i++) s.addBot();
  session = s;
  wire(s);
  lobbyScreen();
}

function host(name: string, err: HTMLElement) {
  err.textContent = 'Lobby wird erstellt …';
  void prepareNetwork().then(() => {
    const s = new HostSession(name, true, (e) => {
      if (e) { err.textContent = e; s.close(); session = null; return; }
      lobbyScreen();
    });
    session = s;
    wire(s);
  });
}

function join(name: string, rawCode: string, err: HTMLElement) {
  const code = normalizeCode(rawCode);
  if (code.length < 4) { err.textContent = 'Bitte gib den Lobby-Code ein.'; return; }
  err.textContent = 'Verbinde …';
  void prepareNetwork().then(() => {
    const s = new ClientSession(code, name, (e) => {
      if (e) { err.textContent = e; session = null; return; }
      lobbyScreen();
    });
    session = s;
    wire(s);
  });
}

function wire(s: Session) {
  s.onChange = () => {
    if (session !== s) return;
    if (s.state) {
      if (!view) view = new GameView(app, s, leave);
      view.update();
    } else if (s.lobby) lobbyScreen();
  };
  s.onError = (m) => { if (view) view.toast(m); };
  s.onClosed = (m) => { view?.destroy(); view = null; session = null; history.replaceState(null, '', location.pathname); menu(m); };
}

function lobbyScreen() {
  const s = session;
  if (!s || s.state) return;
  const lobby = s.lobby;
  if (!lobby) { screen(h('h2', {}, 'Verbinde …'), h('button', { class: 'btn wide', onClick: leave }, 'Abbrechen')); return; }
  const isHost = s instanceof HostSession;
  const online = !!lobby.code;
  const link = PUBLIC_URL ? `${PUBLIC_URL}?lobby=${lobby.code}` : '';
  const n = lobby.members.length;
  const err = h('div', { class: 'error' });

  const members = h('ul', { class: 'members' }, ...lobby.members.map((m) => h('li', {},
    h('span', { class: 'name' }, m.name, m.id === s.myId ? ' (du)' : ''),
    h('span', { class: 'tag' }, m.kind === 'bot' ? 'Computer' : m.connected ? '' : 'getrennt'),
    isHost && m.id !== 'host' ? h('button', { class: 'btn small', 'aria-label': `${m.name} entfernen`, onClick: () => (s as HostSession).removeMember(m.id) }, '✕') : null,
  )));

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Staub & Blei', text: `Spiel mit mir Staub & Blei! Code: ${lobby.code}`, url: link || undefined });
      else { await navigator.clipboard.writeText(link || lobby.code); err.textContent = 'Kopiert!'; }
    } catch { /* abgebrochen */ }
  };
  const roles = SETUP[Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, n))];

  screen(
    h('h2', {}, online ? 'Online-Lobby' : 'Gegen Computer'),
    online ? h('div', {},
      h('div', { class: 'hint' }, 'Lobby-Code für deine Freunde:'),
      h('div', { class: 'codebox' }, lobby.code),
      h('div', { class: 'row' },
        link ? h('button', { class: 'btn', onClick: async () => { try { await navigator.clipboard.writeText(link); err.textContent = 'Link kopiert!'; } catch { err.textContent = link; } } }, 'Link kopieren') : null,
        h('button', { class: 'btn', onClick: share }, 'Teilen')),
      h('div', { class: 'tech' }, relayInfo())) : null,
    h('label', {}, `Am Tisch (${n}/${MAX_PLAYERS})`),
    members,
    isHost && n < MAX_PLAYERS ? h('button', { class: 'btn wide', onClick: () => (s as HostSession).addBot() }, '+ Computer hinzufügen') : null,
    n >= MIN_PLAYERS ? h('p', { class: 'hint', html: `Rollen bei ${n} Spielern: ${roles.map((r) => (r === 'marshal' ? badge() : '') + esc(ROLES[r].n)).join(', ')}` }) : h('p', { class: 'hint' }, `Es braucht mindestens ${MIN_PLAYERS} Spieler.`),
    isHost
      ? h('button', { class: 'btn pri wide', disabled: n < MIN_PLAYERS, onClick: () => { const e = (s as HostSession).start(); if (e) err.textContent = e; } }, 'Spiel starten')
      : h('p', { class: 'hint' }, 'Warte, bis der Gastgeber das Spiel startet …'),
    h('button', { class: 'btn link wide', onClick: leave }, 'Lobby verlassen'),
    err,
  );
}

window.addEventListener('beforeunload', () => session?.close());
menu();
