# Kurukshetra Yuddh — game plan

Browser 1v1 fighting game in the style of Sansad Showdown (fightkaro.com), themed on the Mahabharata: Pandavas vs Kauravas. Every warrior has a signature divine weapon that is summoned for their finisher (super move).

## Why Mahabharata (not MCU)
- Public-domain epic: free to use, monetise and promote. MCU characters are Disney/Marvel IP (takedown risk).
- Don't copy designs/music/actor likenesses from TV serials; original look only.
- Krishna and other deities are never playable or shown as figures — divine presence only as light/symbols.
- Tone: epic and heroic, no gore. Dushasana avoids any reference to the Draupadi episode.

## Roster (14) and finishers
| Side | Fighter | Weapon | Finisher |
|---|---|---|---|
| Pandava | Arjuna | Gandiva bow | Pashupatastra |
| Pandava | Bhima | Gada | Gada Prahar |
| Pandava | Yudhishthira | Spear | Dharma Shakti |
| Pandava | Nakula | Sword | Ashva Vegam |
| Pandava | Sahadeva | Sword / star chart | Trikal Drishti |
| Pandava | Abhimanyu | Sword / chariot wheel | Chakravyuha Bhed |
| Pandava | Ghatotkacha | Spiked club / maya | Maya Vistar |
| Kaurava | Duryodhana | Golden gada | Vajra Deh |
| Kaurava | Karna | Vijaya bow / Vasavi Shakti | Vasavi Shakti |
| Kaurava | Bhishma | Bow | Shar Varsha |
| Kaurava | Dronacharya | Bow | Brahmastra |
| Kaurava | Ashwatthama | Sword / Narayanastra | Narayanastra |
| Kaurava | Shakuni | Dice / dagger | Pasha Ka Khel |
| Kaurava | Dushasana | Iron club | Krodh Pakad |

## Core mechanics (prototype v0.1)
- Best of 3 rounds, 60 s timer, equal damage for all fighters (stats differ only in speed/jump/health ±20%).
- Punch, kick, grab, forward+punch weapon strike (archers shoot arrows), forward+kick lunge, down+kick sweep, jump attacks, combos, block (crouch-block beats sweeps), grabs beat block.
- SHAKTI meter fills on hits → cinematic finisher (blockable by holding back on the ground).
- CPU AI with easy/normal/hard. Stages: Kurukshetra, Hastinapur Sabha, Forest of Exile.
- Astra Gallery mode to watch any warrior's finisher.

## Architecture
- Prototype: Canvas 2D (`engine.js` + one file per fighter in `fighters/<id>.js` via `Game.register`). Procedural rigged characters, no image assets.

## Hosting
- Static site: GitHub Pages (free, `<user>.github.io/kurukshetra-yuddh`), optional free subdomain via is-a.dev, or a cheap `.in` domain later.

## Roadmap
1. Prototype — done (v0.1): engine, 14 fighters, CPU mode, gallery.
2. Online friend rooms (4-letter code) — Cloudflare Workers + Durable Objects.
3. Google sign-in, ranked "Faction War" (Pandava vs Kaurava weekly scoreboard), leaderboard (D1).
4. Story mode "Kurukshetra: 18 Din" — chapter duels, Krishna as narrator (voice/text only).
5. Daily challenge, cosmetic skins (coins), PWA install.
6. Art upgrade (3D or hand-drawn sprites), sound design, launch on own domain, ads + coin packs (Razorpay/PayU).
