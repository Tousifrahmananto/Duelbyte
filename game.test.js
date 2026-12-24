import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { defaults, commit, related, outcome, generate } from "./game.js";
import { answer } from "./coach.js";
test("standard game and balanced cyclic order", () => {
  assert.deepEqual(
    defaults.map((_, i) => related(defaults, i, 1)[0]),
    ["Scissors", "Rock", "Paper"],
  );
  for (let n = 3; n <= 101; n += 2)
    for (let i = 0; i < n; i++) {
      let wins = 0;
      for (let j = 0; j < n; j++) {
        const r = outcome(i, j, n);
        assert.equal(r + outcome(j, i, n), 0);
        assert.equal(r === 0, i === j);
        if (r === 1) wins++;
      }
      assert.equal(wins, (n - 1) / 2);
    }
});
test("independent HMAC verification with Unicode names", async () => {
  const names = ["☀️", "নাম", "Fire"];
  const keys = new Set();
  for (let i = 0; i < 32; i++) {
    const p = await commit(names);
    keys.add(p.key);
    assert.equal(
      p.hash,
      createHmac("sha256", Buffer.from(p.key, "hex"))
        .update(names[p.index])
        .digest("hex"),
    );
  }
  assert.equal(keys.size, 32);
});
test("new names stay unique beyond dictionary size", () => {
  const names = [...defaults];
  for (let i = 0; i < 120; i++) names.push(generate(names));
  assert.equal(new Set(names).size, names.length);
});
test("Byte uses live order, multiple words, punctuation and misspellings", () => {
  const names = [...defaults, "Osiris", "Blue [Fire]"];
  assert.equal(
    answer("What move wins against Osiris?", names),
    "Osiris loses to Rock, Blue [Fire].",
  );
  assert.equal(
    answer("Does Paper beat Rock?", names),
    "Yes. Paper beats Rock.",
  );
  assert.equal(
    answer("Does Paper beat Rock?", names.slice().reverse()),
    "No. Rock beats Paper.",
  );
  assert.match(
    answer("What is bets possible strategy?", names),
    /No move has an edge/,
  );
  assert.equal(
    answer("What does Blue [Fire] beat?", names),
    "Blue [Fire] beats Scissors, Osiris.",
  );
  assert.equal(
    answer("Does Rock lose to Paper?", defaults),
    "Yes. Paper beats Rock.",
  );
});
