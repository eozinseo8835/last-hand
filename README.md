# LAST HAND

**A first-person horror card game. Blackjack decides who loses. The loser pulls the trigger.**

### ▶ [Play now: main.last-hand-986.pages.dev](https://main.last-hand-986.pages.dev)

Free in the browser. Best on a laptop in Chrome, with sound on. No install or account.

> **Content warning (18+):** fictional, stylized gun violence. No real money or betting.

![Title screen](docs/screenshots/title.jpg)

## What it is

Eight guests wake up in an underground room. They play one-on-one blackjack across four tables while a masked Host deals and a secret audience watches the live stream. Whoever loses the hand takes one shared six-chamber revolver. Only one guest walks out.

| Online room | At the table |
| --- | --- |
| ![Online lobby with a 1v1 room code](docs/screenshots/online-lobby.jpg) | ![A hand of blackjack at the table](docs/screenshots/table.jpg) |

## How to play

1. Get close to 21 without going over. **HIT** takes a card; **STAND** keeps your hand.
2. The lower hand loses. The loser **holds the trigger for three seconds**. Wait too long and the Host does it for you.
3. **FOLD** skips a hand (three per room). **SPIN** resets the cylinder once per room.
4. Drag the mouse or use **WASD** to look around and read your opponent.

## Modes

**Story Mode (single player).** Enter your name and watch the opening, then survive three rooms against three computer opponents, each with their own play style, tells and breakdown. The Host narrates and the live odds move as you play. Two endings.

**Online.** Play against real people:
- **Find a match:** join the queue; empty seats are filled by computer guests.
- **Private room:** choose **1v1, 4 or 8 guests**, share the four-letter code, and start when everyone is in.
- Larger rooms play a bracket: 8 → 4 → 2 → 1. Players who are out watch the other tables on the CCTV wall.
- The server deals every card and holds the bullet, so no one can see hidden information.

## Built with

- **Game:** React, TypeScript, three.js (procedural low-poly 3D; no image, model or audio files), Vite
- **Online server:** Cloudflare Workers + Durable Objects (WebSockets)
- **Hosting:** Cloudflare Pages
- **Tests:** Vitest, 470+ automated tests
- **AI coding agents:** Codex and Claude wrote and tested most of the code; the team played every build and directed the fixes.

## Run it locally

Requires Node.js 22+.

```sh
npm ci
npm run dev        # game at http://localhost:5173
npm test           # run the tests
```

Online play needs the room server:

```sh
cd server
npm install
npx wrangler dev   # server at http://localhost:8787
```

Then create `.env.local` in the project folder with `VITE_SERVER_URL=http://localhost:8787` and restart `npm run dev`.

## Project layout

| Path | What it holds |
| --- | --- |
| `src/game.ts`, `src/useGame.ts` | Blackjack rules, revolver and the story-mode game flow |
| `src/campaign.ts`, `src/storyBeats.ts` | Opponents, rooms and story text |
| `src/Scene.tsx`, `src/scene/` | The 3D room, characters, cards and revolver |
| `src/audio.ts` | Generated sound: gunshots, heartbeat, room tone |
| `src/online/` | Online rooms, matchmaking and the shared protocol |
| `server/` | The Cloudflare room server |
| `docs/` | Design notes and the [development log](docs/development-notes.md) |

## Team

Made for OPIM 3203 (Analytics for Business Intelligence) at the University of Connecticut, Fall 2026.

- **Austin (Eozin) Seo:** project lead and developer
- **Augustine Teage:** QA and game-testing lead
- **Lian Ong:** story direction and game-testing sub-lead
