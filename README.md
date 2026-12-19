# Staub & Blei

## [Jetzt spielen: gplock2006.github.io/Bang](https://gplock2006.github.io/Bang/)

Ein Western-Kartenspiel mit geheimen Rollen: Marshal, Deputys, Gesetzlose und ein Einzelgänger
sitzen im Kreis um einen Tisch in Dry Creek. Wer überlebt, gewinnt für seine Seite.

- 3 bis 7 Spieler online (Lobby per Code oder Link) oder allein gegen den Computer
- Läuft im Browser auf Handy, Tablet und PC, ohne Installation

## Regeln

| Rolle | Ziel |
|---|---|
| Marshal (bekannt) | alle Gesetzlosen und den Einzelgänger erledigen |
| Deputy | den Marshal beschützen, gewinnt mit ihm |
| Gesetzloser | den Marshal erledigen |
| Einzelgänger | als Letzter übrig bleiben |

- Pro Zug 2 Karten ziehen, dann beliebig viele ausspielen, aber nur einen **Schuss**.
  Am Ende höchstens so viele Karten auf der Hand wie Leben.
- Entfernung wird um den Tisch gezählt. Ohne Waffe Reichweite 1; Revolver 2, Karabiner 3,
  Büffelflinte 5, Schrotflinte 1 (aber beliebig viele Schuss). Pferd und Fernglas verschieben die Entfernung.
- **Deckung** weicht einem Schuss aus, ein **Hufeisen** gibt vorher einen Würfelwurf (5–6 weicht aus).
- **Dynamit** liegt vor dir: Zu Zugbeginn würfeln, bei 1–2 explodiert es (3 Leben), sonst wandert es weiter.
- Wer einen Gesetzlosen erledigt, zieht 3 Karten. Erledigt der Marshal einen Deputy, verliert er alle Karten.

## Wie das Online-Spiel funktioniert

Wie bei PaperTanks gibt es keinen eigenen Server. Wer die Lobby erstellt, ist Gastgeber; die anderen
verbinden sich direkt mit ihm (WebRTC über PeerJS). Der Gastgeber prüft alle Züge, lässt die Computer
spielen und schickt jedem nur seine eigene Sicht: fremde Handkarten und Rollen bleiben geheim.
Verliert jemand die Verbindung, übernimmt ein Computer; mit demselben Namen kann man wieder einsteigen.

## Entwickeln

```bash
npm install
npm run dev        # Spiel im Browser unter http://localhost:5173
npm test           # Regeln und Computergegner testen
```

GitHub baut automatisch:
- **Testseite** für jeden Pull Request → `https://gplock2006.github.io/Bang/pr-preview/pr-<Nummer>/`
- **Web-Version** bei jedem Push auf `main` → GitHub Pages (Branch `gh-pages`)

## Aufbau

- `src/game/cards.ts` – Karten, Figuren, Rollen
- `src/game/rules.ts` – Regeln als Zustandsmaschine (Züge, Reaktionen, Dynamit, Sieg)
- `src/game/bot.ts` – Computergegner
- `src/net.ts` – Lobby und Online-Verbindung
- `src/art.ts` – Zeichnungen: Karten, Waffen, Porträts
- `src/game-view.ts` – Spieltisch, Handkarten, Animationen
- `src/main.ts` – Menüs und Lobby
