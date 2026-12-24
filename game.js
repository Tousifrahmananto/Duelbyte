export const defaults = ["Rock", "Paper", "Scissors"];
export function outcome(a, b, n) {
  const d = (a - b + n) % n;
  return d === 0 ? 0 : d <= (n - 1) / 2 ? 1 : -1;
}
export function related(moves, i, result) {
  return moves.filter((_, j) => outcome(i, j, moves.length) === result);
}
export function pick(n) {
  const limit = 2 ** 32 - (2 ** 32 % n);
  let x;
  do {
    x = crypto.getRandomValues(new Uint32Array(1))[0];
  } while (x >= limit);
  return x % n;
}
export function generate(existing) {
  const words =
    "Osiris Ember Frost Cosmos Titan Echo Nova Phoenix Storm Bolt Hydra Lotus Raven Comet Onyx Fang Coral Ash Zephyr Luna Flint Spark Jade Wolf Orion Viper Mist Blaze Thorn Dawn".split(
      " ",
    );
  const used = new Set(existing.map((x) => x.trim().toLowerCase()));
  let name = "";
  do {
    name = (name + " " + words[pick(words.length)]).trim();
  } while (used.has(name.toLowerCase()));
  return name;
}
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
export async function sign(key, message) {
  const raw = Uint8Array.from(key.match(/../g), (v) => parseInt(v, 16));
  const k = await crypto.subtle.importKey(
    "raw",
    raw,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(
    await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(message)),
  );
}
export async function commit(moves) {
  const index = pick(moves.length);
  const key = hex(crypto.getRandomValues(new Uint8Array(32)));
  return Object.freeze({ index, key, hash: await sign(key, moves[index]) });
}
