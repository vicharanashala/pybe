// Drawings only. Each function returns an SVG string made from fixed values,
// never from anything the learner types.
const PEOPLE = {
  Bittu: { skin: "#a86b45", cloth: "#1f6b4a", hair: "short" },
  Zoya: { skin: "#c98d62", cloth: "#5b2a86", hair: "scarf" },
  Lucky: { skin: "#8a5534", cloth: "#d9480f", hair: "turban" },
  Pinky: { skin: "#b97a50", cloth: "#0b7285", hair: "bun" },
  Golu: { skin: "#9c613d", cloth: "#2b4c9b", hair: "curly" },
  Nani: { skin: "#b97a50", cloth: "#b3125a", hair: "plait" },
  Biji: { skin: "#a86b45", cloth: "#6c7a1f", hair: "grey" },
};

const HAIR = {
  short: '<path d="M27 38c-3-26 49-26 46 0-7-12-39-12-46 0z" fill="#26150f"/>',
  curly: '<g fill="#26150f"><circle cx="29" cy="31" r="8"/><circle cx="37" cy="21" r="9"/><circle cx="50" cy="17" r="10"/><circle cx="63" cy="21" r="9"/><circle cx="71" cy="31" r="8"/><path d="M29 32q21-14 42 0V20H29z"/></g>',
  scarf: '<path fill-rule="evenodd" d="M50 13c-25 0-31 19-29 37 1 14-3 24-8 32 20 14 54 14 74 0-5-8-9-18-8-32 2-18-4-37-29-37zM50 25c13 0 19 9 19 20s-8 19-19 19-19-8-19-19 6-20 19-20z" fill="#e58fb4"/>',
  turban: '<path d="M23 36C14 2 86 2 77 36 66 27 57 25 50 20 43 25 34 27 23 36z" fill="#f2c230"/><path d="M24 28Q42 24 58 10M76 28Q58 24 42 10M30 15Q44 17 50 20" stroke="#c98f12" stroke-width="2.5" fill="none"/>',
  bun: '<circle cx="50" cy="12" r="9" fill="#26150f"/><path d="M26 42c-4-32 52-32 48 0-5-14-14-18-24-18s-19 4-24 18z" fill="#26150f"/>',
  plait: '<path d="M26 44c-5-36 53-36 48 0-5-15-14-20-24-20s-19 5-24 20z" fill="#d8d3cf"/><path d="M73 40c8 12 4 26 5 42" stroke="#d8d3cf" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="78" cy="84" r="5" fill="#f2c230"/>',
  grey: '<path d="M26 42c-4-32 52-32 48 0-5-14-14-18-24-18s-19 4-24 18z" fill="#d8d3cf"/>',
};

function person(name, mood = "happy") {
  const p = PEOPLE[name];
  const mouth = mood === "sad" ? "M42 59q8-7 16 0" : "M42 54q8 7 16 0";
  const glasses = name === "Biji"
    ? '<g fill="none" stroke="#3a1230" stroke-width="2"><circle cx="41" cy="43" r="6"/><circle cx="59" cy="43" r="6"/><path d="M47 43h6"/></g>'
    : "";
  return `<svg class="person" viewBox="0 0 100 120" aria-hidden="true">
    <path d="M12 120c0-34 16-47 38-47s38 13 38 47z" fill="${p.cloth}"/>
    <path d="M36 75q14 16 28 0" fill="none" stroke="#f2c230" stroke-width="4"/>
    <path d="M43 60h14v14q-7 7-14 0z" fill="${p.skin}"/>
    <circle cx="50" cy="42" r="23" fill="${p.skin}"/>
    ${HAIR[p.hair]}
    <circle cx="41" cy="43" r="2.6" fill="#26150f"/><circle cx="59" cy="43" r="2.6" fill="#26150f"/>
    ${glasses}
    <path d="${mouth}" fill="none" stroke="#26150f" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

const GIFT_ART = {
  "ladoo box": '<path d="M8 34h64v28H8z" fill="#b3125a"/><path d="M8 34h64v8H8z" fill="#8c0d46"/><g fill="#f2a516"><circle cx="24" cy="27" r="10"/><circle cx="40" cy="24" r="10"/><circle cx="56" cy="27" r="10"/></g>',
  "silver coin": '<circle cx="40" cy="38" r="25" fill="#aab4bd"/><circle cx="40" cy="38" r="19" fill="#dfe5ea"/><path d="M40 25l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z" fill="#8b98a3"/>',
  "bangles": '<g fill="none" stroke-width="6"><ellipse cx="31" cy="38" rx="17" ry="22" stroke="#1f6b4a"/><ellipse cx="41" cy="38" rx="17" ry="22" stroke="#d9480f"/><ellipse cx="51" cy="38" rx="17" ry="22" stroke="#b3125a"/></g>',
  "diary": '<path d="M18 12h42a4 4 0 0 1 4 4v46H18z" fill="#2b4c9b"/><path d="M18 12h8v50h-8z" fill="#1c3370"/><path d="M34 24h22v10H34z" fill="#fff"/><path d="M52 34v28l-5-5-5 5V34" fill="#f2c230"/>',
  "shawl": '<path d="M10 22h60v14H10z" fill="#5b2a86"/><path d="M10 36h60v14H10z" fill="#7d48ab"/><path d="M10 50h60v8H10z" fill="#5b2a86"/><path d="M14 58v8m8-8v8m8-8v8m8-8v8m8-8v8m8-8v8m8-8v8" stroke="#f2c230" stroke-width="3"/>',
};

function gift(name) {
  return `<svg class="gift-art" viewBox="0 0 80 70" aria-hidden="true">${GIFT_ART[name]}</svg>`;
}

function flower() {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((a) => `<ellipse cx="20" cy="9" rx="7" ry="8" transform="rotate(${a} 20 20)"/>`)
    .join("");
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="petals">${petals}</g><circle class="heart" cx="20" cy="20" r="7"/></svg>`;
}
