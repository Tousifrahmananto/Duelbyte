import { related, outcome } from "./game.js";

// Nearest-example intent classifier. Character trigrams tolerate misspellings.
const examples = {
  strategy:
    "what is the best possible strategy|how can i win|tips|which move should i play|what should i choose|how to win more often|best move|can i predict the computer|odds of winning|probability|advice|suggest a move",
  proof:
    "how does hmac work|fair play|does the computer cheat|verify the hash|secret key|how do i check fairness|is it fair|commitment",
  edit: "how to change names|add moves|reorder moves|settings|remove moves|drag and drop|rename a move",
  rules:
    "how do i play|what are the rules|show matchups|how does this work|what beats what|list moves|how does order work",
  counters:
    "what beats @|what move wins against @|how do i beat @|what defeats @|counter @|@ loses to what|who wins over @|what should i use against @|what can beat @|what is stronger than @|what is @ weak against",
  targets:
    "what does @ beat|what can @ defeat|what loses to @|who does @ win against|@ beats what|which moves are beaten by @|what is weaker than @|what is @ strong against|what can i beat with @",
};
function grams(s) {
  const t = " " + s + " ";
  return new Set(
    Array.from({ length: t.length - 2 }, (_, i) => t.slice(i, i + 3)),
  );
}
const model = Object.entries(examples).flatMap(([label, list]) =>
  list.split("|").map((s) => [label, grams(s)]),
);
function classify(s) {
  const v = grams(s);
  let score = 0.23,
    intent;
  for (const [label, w] of model) {
    const similarity =
      [...w].filter((g) => v.has(g)).length / Math.sqrt(v.size * w.size);
    if (similarity > score) {
      score = similarity;
      intent = label;
    }
  }
  return intent;
}
const escapeRE = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function answer(question, moves) {
  const ids = [];
  const pattern = [...moves]
    .sort((a, b) => b.length - a.length)
    .map(escapeRE)
    .join("|");
  const re = new RegExp(
    "(?<![\\p{L}\\p{N}])(?:" + pattern + ")(?![\\p{L}\\p{N}])",
    "giu",
  );
  const q = question
    .replace(re, (m) => {
      ids.push(moves.findIndex((x) => x.toLowerCase() === m.toLowerCase()));
      return " @ ";
    })
    .toLowerCase()
    .replace(/[?!.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const [a, b] = ids;
  const name = moves[a],
    other = moves[b];
  const intent = classify(q);
  if (ids.length === 2) {
    const r = outcome(a, b, moves.length);
    if (!r) return "That’s a draw. Both sides picked " + name + ".";
    const reverse = /lose|lost|weaker|beaten by|defeated by|weak against/.test(
      q,
    );
    const prefix = /^(does|do|will|can|is|would|could) /.test(q)
      ? (r === 1) !== reverse
        ? "Yes. "
        : "No. "
      : "";
    return (
      prefix +
      (r === 1 ? name + " beats " + other : other + " beats " + name) +
      "."
    );
  }
  if (intent === "strategy")
    return (
      "Every move has " +
      (moves.length - 1) / 2 +
      " winning and just as many losing matchups. The computer picks uniformly each round. No move has an edge. Pick randomly to stay unpredictable. Your draw chance is 1 in " +
      moves.length +
      "."
    );
  if (intent === "proof")
    return "The computer locks its move with a secret key before you play. Copy the HMAC, play a move, then open the proof to recompute it with the revealed key and move. The two values should match.";
  if (intent === "edit")
    return "Open Settings. Add two moves at a time, rename them, or drag the handles to change their order. Save to start a fresh round.";
  if (ids.length === 1) {
    const wins = name + " beats " + related(moves, a, 1).join(", ") + ".";
    const loses = name + " loses to " + related(moves, a, -1).join(", ") + ".";
    if (
      /what (does|can|will) @ (beat|defeat|win)|loses? to @|@ beats what/.test(
        q,
      )
    )
      return wins;
    return intent === "targets"
      ? wins
      : intent === "counters"
        ? loses
        : wins + " " + loses;
  }
  if (intent === "rules")
    return (
      "Each move beats the previous " +
      (moves.length - 1) / 2 +
      " in Settings, wrapping around. Identical moves draw. Current order is " +
      moves.join(" → ") +
      "."
    );
  return (
    "Ask about strategy, fairness or a matchup. Try “What beats " +
    moves[0] +
    "?” Your moves are " +
    moves.join(", ") +
    "."
  );
}
