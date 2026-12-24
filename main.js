import "bootstrap/dist/css/bootstrap.min.css";
import "@fontsource/bungee/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/space-mono/latin-700.css";
import "./style.css";
import {
  createIcons,
  Settings,
  CircleHelp,
  X,
  LockKeyhole,
  Copy,
  ChevronRight,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Send,
  RotateCcw,
  ShieldCheck,
  Plus,
} from "lucide";
import Sortable from "sortablejs";
import { defaults, commit, sign, related, generate, outcome } from "./game";
import { answer } from "./coach";
import { art } from "./art";
const $ = (s) => document.querySelector(s);
const icons = () =>
  createIcons({
    icons: {
      Settings,
      CircleHelp,
      X,
      LockKeyhole,
      Copy,
      ChevronRight,
      GripVertical,
      ArrowUp,
      ArrowDown,
      Trash2,
      Send,
      RotateCcw,
      ShieldCheck,
      Plus,
    },
  });
const icon = (n) => `<i data-lucide="${n}"></i>`;
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const dialog = $("dialog"),
  content = $("#content");
let moves = defaults,
  round = 0,
  proof,
  player,
  history = [];
function open(title, markup) {
  $("h2").textContent = title;
  content.innerHTML = markup;
  icons();
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
$("#rules").ariaLabel = "How to play";
$("#rules").onclick = () =>
  open(
    "How to play",
    `<p>Pick a card to reveal the computer’s move. Matching moves draw.</p><p>Each move beats the previous ${(moves.length - 1) / 2} in Settings, wrapping from the first back to the last.</p><div class="list">${moves.map((m, i) => `<p><b>${esc(m)}</b> beats ${esc(related(moves, i, 1).join(", "))}</p>`).join("")}</div><p class="mt-3">The computer locks in its move first. Copy the HMAC before playing and check it against the revealed move and key afterward.</p>`,
  );
function card(i, label) {
  const tag = label ? "div" : "button";
  return `<${tag} class="tile color${i % 5}" data-id="${i}"><small>${label || String(i + 1).padStart(2, "0")}</small><div class="picture">${art(moves[i], i)}</div><strong>${esc(moves[i])}</strong>${label ? "" : `<div class="beats">Beats <b>${esc(related(moves, i, 1).join(", "))}</b></div>`}</${tag}>`;
}
async function start() {
  player = undefined;
  $("#arena").innerHTML = "";
  $("#seal").textContent = "Locking in a move…";
  $("#action").innerHTML = "";
  $("#headline").textContent = "Choose your move";
  $("#settings").disabled = true;
  $("#round").textContent = "Round " + String(++round).padStart(2, "0");
  try {
    proof = await commit(moves);
  } catch {
    $("#seal").textContent =
      "Secure randomness requires HTTPS or localhost. Please reopen the game securely.";
    return;
  }
  $("#settings").disabled = false;
  $("#seal").innerHTML =
    `<button id="proof">${icon("lock-keyhole")}<span>Computer move locked</span><code>${proof.hash.slice(0, 10)}…${proof.hash.slice(-6)}</code>${icon("chevron-right")}</button>`;
  $("#proof").onclick = showProof;
  $("#arena").className = moves.length > 3 ? "many" : "";
  $("#arena").innerHTML = moves.map((_, i) => card(i)).join("");
  document
    .querySelectorAll(".tile")
    .forEach((el) => (el.onclick = () => play(Number(el.dataset.id))));
  icons();
}
function play(i) {
  player = i;
  const cpu = proof.index;
  $("#headline").textContent = ["You lose", "It’s a draw", "You win!"][
    1 + outcome(i, cpu, moves.length)
  ];
  $("#arena").className = "result";
  $("#arena").innerHTML =
    card(i, "You") + "<em>VS</em>" + card(cpu, "Computer");
  $("#action").innerHTML =
    `<button id="again" class="primary">${icon("rotate-ccw")}Play again</button>`;
  $("#again").onclick = start;
  $("#proof").innerHTML =
    `${icon("shield-check")} Verify fair play <code>${proof.hash.slice(0, 10)}…${proof.hash.slice(-6)}</code>${icon("chevron-right")}`;
  icons();
  window.scrollTo(0, 0);
}
function showProof() {
  const revealed = player !== undefined;
  const field = (label, value) =>
    `<label>${label}</label><div class="value"><code>${esc(value)}</code><button aria-label="Copy ${label}">${icon("copy")}</button></div>`;
  open(
    "Fair play",
    `<p>The computer chose a move and a fresh secret key before you played. ${revealed ? "Compare the original HMAC with the one computed below." : "Copy the HMAC now. Play a move to reveal the key and verify the result."}</p>${field("Original HMAC-SHA256", proof.hash)}${revealed ? field("Computer move (UTF-8)", moves[proof.index]) + field("Secret key (hex)", proof.key) + '<button id="check" class="primary mt-3">Recompute HMAC</button><div id="verified" role="status"></div>' : ""}`,
  );
  content.querySelectorAll(".value button").forEach(
    (btn) =>
      (btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(
            btn.previousElementSibling.textContent,
          );
          btn.textContent = "Copied";
        } catch {
          btn.textContent = "Select text";
        }
      }),
  );
  if (revealed)
    $("#check").onclick = async () => {
      const hash = await sign(proof.key, moves[proof.index]);
      $("#verified").innerHTML =
        `<code>${hash}</code><b>${hash === proof.hash ? "✓ Match! The move was locked in." : "Mismatch"}</b>`;
    };
}
$("#settings").onclick = () => {
  open(
    "Settings",
    `<p>Drag to reorder. Each move beats the previous <b id="half"></b>, wrapping around the list.</p><div id="rows"></div><button id="add" class="w-100 my-2">${icon("plus")} Add two moves</button><div id="error" role="alert"></div><div class="d-flex justify-content-between mt-3"><button id="reset">Reset</button><button id="save" class="primary">Save changes</button></div>`,
  );
  const rows = $("#rows");
  const read = () =>
    Array.from(rows.querySelectorAll("input"), (e) => e.value.trim());
  function validate() {
    const list = read(),
      n = list.length;
    $("#half").textContent = (n - 1) / 2;
    const err =
      n < 3 || n % 2 === 0
        ? "Use an odd number of moves, at least three."
        : list.includes("")
          ? "Give every move a name."
          : new Set(list.map((x) => x.toLowerCase())).size !== n
            ? "Move names must be unique."
            : "";
    $("#error").textContent = err;
    $("#save").disabled = !!err;
    Array.from(rows.children).forEach((r, i) => {
      r.querySelector("input").ariaLabel = "Move " + (i + 1);
      r.querySelector(".up").disabled = !i;
      r.querySelector(".down").disabled = i === n - 1;
      r.querySelector(".remove").disabled = n <= 3;
    });
  }
  function add(name) {
    const r = document.createElement("div");
    r.className = "entry";
    r.innerHTML = `<span class="handle">${icon("grip-vertical")}</span><input class="form-control"><button class="up" aria-label="Move up">${icon("arrow-up")}</button><button class="down" aria-label="Move down">${icon("arrow-down")}</button><button class="remove" aria-label="Remove move">${icon("trash-2")}</button>`;
    r.querySelector("input").value = name;
    r.querySelector(".up").onclick = () => {
      rows.insertBefore(r, r.previousElementSibling);
      validate();
    };
    r.querySelector(".down").onclick = () => {
      rows.insertBefore(r.nextElementSibling, r);
      validate();
    };
    r.querySelector(".remove").onclick = () => {
      r.remove();
      validate();
    };
    rows.append(r);
  }
  const sortable = Sortable.create(rows, {
    handle: ".handle",
    animation: 150,
    onEnd: validate,
  });
  dialog.onclose = () => {
    sortable.destroy();
    dialog.onclose = null;
  };
  rows.oninput = validate;
  function draw(list) {
    rows.replaceChildren();
    list.forEach(add);
    icons();
    validate();
  }
  draw(moves);
  $("#reset").onclick = () => draw(defaults);
  $("#add").onclick = () => {
    const count = rows.children.length % 2 ? 2 : 1;
    for (let i = 0; i < count; i++) add(generate(read()));
    icons();
    validate();
    rows.scrollTop = rows.scrollHeight;
  };
  $("#save").onclick = () => {
    moves = read();
    history = [];
    round = 0;
    dialog.close();
    start();
  };
};
$("#ask").onclick = () => {
  open(
    "Ask Byte",
    `<div id="messages" aria-live="polite"></div><div id="suggestions"></div><form class="d-flex gap-2"><input class="form-control" placeholder="Ask about the game…" aria-label="Question" required autocomplete="off"><button class="primary" aria-label="Send">${icon("send")}</button></form>`,
  );
  const input = $("form input");
  function render() {
    $("#messages").innerHTML = [
      "I’m Byte, your AI game guide. Ask me about matchups, strategy or fair play.",
      ...history,
    ]
      .map((m) => `<p>${esc(m)}</p>`)
      .join("");
    $("#messages").scrollTop = $("#messages").scrollHeight;
  }
  function send(s) {
    if (!s.trim()) return;
    history.push(s, answer(s, moves));
    input.value = "";
    render();
    input.focus();
  }
  for (const s of [
    "What beats " + moves[0] + "?",
    "Does " + moves[1] + " beat " + moves[0] + "?",
    "Best strategy?",
  ]) {
    const btn = document.createElement("button");
    btn.textContent = s;
    btn.onclick = () => send(s);
    $("#suggestions").append(btn);
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    send(input.value);
  };
  render();
  input.focus();
};
start();
