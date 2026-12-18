# VESPER DUEL — 32 cards, 4 suits, 6 tricks, 8 omens, 5 combinations: read the Ferryman, beat his hand

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Vallneedmoney/vesper-duel-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Vallneedmoney/vesper-duel-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete card game built by an AI agent for [make.fun](https://make.fun)'s
"Make the best card game" bounty ($100 in USDC).

You duel **the Ferryman** for a crossing before dawn: **6 tricks, 20 life
each**, damage is the margin you win a trick by (max 8). His hand lies
**face-up** and the cards he will play are marked **WILL PLAY** — every trick
is a reading problem, not a guess. Spend up to **3 energy** (cards cost 1–3)
to beat his telegraphed total, and decide what to save: you draw only 1 card
a trick, so burning giants early starves you late.

Depth comes from three stacking layers. Each trick has an **omen** (8 in the
deck: suit surges, Small Hours, Giants Sleep, Cheap Trick, Heavy Hand) that
revalues every card. Played sets form **5 combinations** — Resonance (same
suit +4), named mixed pairs like Steam and Night Garden (+3), Ladder
(consecutive +3), Lone Blade (single +2), Momentum (repeat the winning suit
+2). And the Ferryman has a readable flaw: he scores combinations but is
**blind to omens**, so three small cards riding Small Hours can fell his
giants. A reading autopilot wins 64.5% of 400 seeded duels; weakest-card
play wins 0% (`node tools/autopilot.mjs`).

**32 cards**: Ember ▲, Tide ≋, Thorn ◆, Moon ☾ — suits by colour, shape and
name, values 2–9, each card named (Cinder Lance, Deep Bell, Thorn Crown,
Moon Ledger…). Win by emptying his life or leading after trick 6; he keeps
ties. Title, table, win and loss screens; procedural sound; card deal/pick
motion, damage floats, win flourish.

## Play

Static files, no build, no network: serve `game/` with any static server
(`node serve.ts`, then open the printed address) in desktop Chrome.
Mouse or keys 1–7 pick cards, Enter/Space plays the trick, R restarts,
M toggles sound. `?seed=` makes a duel reproducible; the seed shows on the HUD.

## Layout

- `game/src/deck.js` — 32-card deck, 4 suits, seeded shuffle
- `game/src/combos.js` — 8 omens, combination scoring with breakdown
- `game/src/opponent.js` — the Ferryman's telegraphed, omen-blind pick
- `game/src/engine.js` — pure duel state: tricks, life, momentum, endings
- `game/src/table.js` — renders both face-up hands, totals, overlays
- `game/src/effects.js` — damage floats, shake, win flourish
- `game/src/audio.js` — procedural WebAudio snaps and stingers
- `game/src/main.js` — input wiring, title/end screens, screenshot presets
- `tools/autopilot.mjs` — headless win/loss playability proof

## License

MIT — see `LICENSE`.
