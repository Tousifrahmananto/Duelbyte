const rock = `<path fill="#9e98b8" d="M19 102 29 61 63 29 110 34 139 67 145 103 118 128 53 131Z"/>
<path fill="#d9d6eb" d="m29 61 34-32 47 5-25 31-39 15Z"/>
<path fill="#77718f" d="m85 65 25-31 29 33-23 21-16 33-20-20Z"/>
<path fill="#585471" d="m19 102 33 5 28-6 36-13 23-21 6 36-27 25-65 3Z"/>
<path d="m46 80 6 27m64-19 2 40M64 45l-15 14" fill="none"/>
<path stroke="#fff" d="m52 60 16-15 13 1"/>`;
const paper = `<path fill="#b9b4d4" d="m29 35 76-16 26 101-78 21Z"/>
<path fill="#fffdf6" d="m47 15 62 7 22 29-12 91-87-11Z"/>
<path fill="#a7a5c2" d="m109 22-4 27 26 2Z"/>
<path stroke="#8783a2" d="m63 58 27 3M60 74l47 6m-49 10 47 6m-49 10 32 4"/>`;
const scissors = `<path fill="#bbbdd7" d="M61 112 100 18Q104 9 110 19Q119 34 105 66L79 119Z"/>
<path fill="#f6f5ff" d="M55 103 137 48Q146 44 143 56Q141 71 118 81L69 121Z"/>
<path fill="#ff6755" fill-rule="evenodd" d="M70 105Q97 95 106 116C121 154 56 161 60 122L50 112C14 126 0 69 36 66Q59 65 61 92ZM34 79C18 83 30 106 42 97Q54 84 34 79M80 117C65 126 84 145 94 130Q99 114 80 117Z"/>
<circle cx="83" cy="86" r="6" fill="#77718f"/>`;
const custom = [
  `<path fill="#987bff" d="M14 61 43 28H117L146 61 80 139Z"/><path fill="#d6caff" d="M14 61H146L117 28H43Z"/><path fill="none" d="M80 139 53 61 80 28 107 61Z"/>`,
  `<path fill="#ff7449" d="M78 140Q5 132 40 57L55 77Q80 52 70 13Q105 29 111 69L124 53Q156 136 78 140Z"/><path fill="#ffe650" d="M78 140Q43 129 78 83Q121 130 78 140Z"/>`,
  `<path fill="#ffda45" d="m80 14 21 42 46 7-33 33 8 46-42-22-42 22 8-46L13 63l46-7Z"/>`,
];
export function art(name, i) {
  const shape = { rock, paper, scissors }[name.toLowerCase()];
  return `<svg class="art" aria-hidden="true" viewBox="0 0 160 160" stroke="#211d2b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${typeof shape === "string" ? shape : custom[i % 3]}</svg>`;
}
