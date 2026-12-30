// The twelve ID cards. Rows returned by a query light up the people in them.
window.Wall = (() => {
  const people = [
    [101, 'Ishwari Bhonsle', 'Stage', '#8d5a3b', 'bun', '#7d3c98'],
    [102, 'Tenzin Norbu', 'Props', '#d9a578', 'short', '#2f6f4f'],
    [103, 'Rukmini Pai', 'Music', '#a56b46', 'plait', '#c0392b'],
    [104, "Joel D'Souza", 'Sound', '#7a4a30', 'curly', '#2c5aa0'],
    [105, 'Harleen Gill', 'Dance', '#c98f63', 'long', '#d35480'],
    [106, 'Zoya Merchant', 'Music', '#d4a07a', 'bob', '#16808a'],
    [107, 'Kabir Thapa', 'Lights', '#b67d54', 'side', '#555f7a'],
    [108, 'Anvesh Reddy', 'Stage', '#6f432b', 'short', '#b9770e'],
    [109, 'Meher Irani', 'Sound', '#dcb08c', 'long', '#4a4e9e', true],
    [110, 'Lalrin Sailo', 'Dance', '#e0b189', 'bob', '#3f7d3a'],
    [111, 'Bhavna Solanki', 'Costumes', '#96603f', 'bun', '#a83279'],
    [112, 'Omkar Jadhav', 'Music', '#84523a', 'side', '#8a5a14', true],
  ];
  const hairBack = {
    long: '<path d="M17 30c0-16 7-21 15-21s15 5 15 21v20H17z"/>',
    bob: '<path d="M16 28c0-14 7-19 16-19s16 5 16 19v12H16z"/>',
    plait: '<path d="M18 28c0-14 6-19 14-19s14 5 14 19l3 24-6 4-3-22H18z"/>',
    bun: '<circle cx="32" cy="8" r="7"/>',
  };
  const hairFront = {
    long: '<path d="M20 27c1-11 6-14 12-14s11 3 12 14c-6-1-11-4-13-8-2 4-6 7-11 8z"/>',
    bob: '<path d="M19 28c0-11 6-15 13-15s13 4 13 15c-3-5-8-7-13-7s-10 2-13 7z"/>',
    plait: '<path d="M20 26c1-9 6-13 12-13s11 4 12 13c-5-1-9-4-12-8-3 4-7 7-12 8z"/>',
    bun: '<path d="M20 26c0-9 5-14 12-14s12 5 12 14c-3-5-7-7-12-7s-9 2-12 7z"/>',
    short: '<path d="M19 27c-1-11 5-16 13-16s14 5 13 16c-2-5-4-8-6-8H25c-3 0-5 3-6 8z"/>',
    side: '<path d="M19 28c-1-12 5-17 14-17 8 0 13 5 12 17-2-6-4-8-7-9-6 1-12 0-16-2-2 3-3 6-3 11z"/>',
    curly: '<circle cx="22" cy="19" r="6"/><circle cx="29" cy="14" r="6"/><circle cx="37" cy="14" r="6"/><circle cx="43" cy="20" r="6"/>',
  };
  const face = ([, , , skin, hair, shirt, glasses]) => `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="#231a17">${hairBack[hair] || ''}</g>
      <path d="M8 64c1-13 10-18 24-18s23 5 24 18z" fill="${shirt}"/>
      <path d="M27 38h10v10c-3 4-7 4-10 0z" fill="${skin}"/>
      <ellipse cx="32" cy="29" rx="12" ry="14" fill="${skin}"/>
      <g fill="#231a17">${hairFront[hair] || ''}<circle cx="27" cy="30" r="1.5"/><circle cx="37" cy="30" r="1.5"/></g>
      <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#231a17" stroke-width="1.4" stroke-linecap="round"/>
      ${glasses ? '<g fill="none" stroke="#231a17" stroke-width="1.3"><circle cx="27" cy="30" r="4.4"/><circle cx="37" cy="30" r="4.4"/><path d="M31.400 30h1.200"/></g>' : ''}
    </svg>`;

  const root = document.getElementById('wall');
  const note = document.getElementById('wall-note');
  let onPick = null;

  const cards = new Map(people.map((p) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'id-card';
    el.disabled = true;
    el.innerHTML = `${face(p)}<span class="id-text"><b></b><span class="id-team"></span><span class="id-no"></span></span>`;
    el.querySelector('b').textContent = p[1];
    el.querySelector('.id-team').textContent = p[2];
    el.querySelector('.id-no').textContent = `Card ${p[0]}`;
    el.addEventListener('click', () => onPick && onPick(p[1]));
    root.append(el);
    return [p[1], el];
  }));

  function show({ lit = null, numbers = false, text = '', pick = null }) {
    root.classList.toggle('filtered', !!lit);
    root.classList.toggle('numbers', numbers);
    root.classList.toggle('picking', !!pick);
    onPick = pick;
    for (const [name, el] of cards) {
      el.classList.toggle('lit', !!lit && lit.includes(name));
      el.disabled = !pick;
    }
    note.textContent = text;
  }
  const faces = new Map(people.map((p) => [p[1], face(p)]));
  return { show, face: (name) => faces.get(name) };
})();
