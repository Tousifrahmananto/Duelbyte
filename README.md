# Duelbyte

A single-player browser game with configurable cyclic rules, a verifiable computer move and a built-in game assistant. No accounts, backend, API keys, cookies or saved game data. Reload to start with Rock, Paper and Scissors.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Web Crypto requires a secure context, so use localhost for local testing and HTTPS for a public deployment.

```sh
npm test
npm run build
npm run preview
```

For static hosting at the domain root, use the Vite preset with build command `npm run build` and publish directory `dist`.

## Rules

Open Settings to rename moves, add randomly named moves, remove moves or reorder them by dragging the handles or using the arrow buttons. Save accepts any odd count of at least three unique nonempty names. Saving starts a new game. Closing without saving discards edits.

For n moves each move defeats the preceding (n − 1) / 2 entries, wrapping around. The opposite half beats it. Identical moves draw. With Rock, Paper, Scissors, Osiris and Fire in that order, Rock beats Fire and Osiris. Open How to play for the active matchups.

## Verify a round

1. Before selecting a card, open Computer move locked and copy the full 64-character HMAC.
2. Play a card. Open Verify fair play for the computer's exact move and the 32-byte key in hexadecimal. Click Recompute HMAC.
3. To check independently, paste the two values into this Node.js example and compare the output with your original copy.

```js
const { createHmac } = require('node:crypto')
const keyHex = 'REPLACE_WITH_REVEALED_HEX'
const move = 'Rock'
console.log(createHmac('sha256', Buffer.from(keyHex, 'hex')).update(move, 'utf8').digest('hex'))
```

The browser selects an index using Web Crypto and rejection sampling, generates a fresh key and computes HMAC-SHA256 before enabling the cards. A matching commitment checks consistency with the earlier choice. It does not prove uniform randomness. Everything runs locally, so a player with developer tools can inspect the client state.

## Ask Byte

Byte runs locally. A nearest-neighbor text classifier uses character trigram similarity to match English questions to labeled examples. Move names are extracted from the current settings. The rules engine supplies matchup answers. Try “Does Paper beat Rock?”, “What move wins against Osiris?” after adding Osiris, or “What is the best possible strategy?”

The assistant covers game questions and has no general-purpose language model. Unusual phrasing or ambiguous names can lead to misclassification. Each question stands alone.

## Implementation

- Vanilla JavaScript, Vite, Bootstrap, SortableJS and Lucide
- Original SVG artwork and locally bundled Fontsource fonts
- Node test runner for cyclic balance, independent HMAC verification, generated names and assistant behavior
