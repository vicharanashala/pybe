// The opening story. No code and no technical words until the last scene.
window.INTRO = {
  // One page of last year's register: as written, then the same visit written properly.
  register: [
    ["Joel, store room, 7.40", "Joel D'Souza", 'Store room', '19:40'],
    ['Meher (sound) music rm 8.10', 'Meher Irani', 'Music room', '20:10'],
    ["J. D'Souza, store, 8:25 pm", "Joel D'Souza", 'Store room', '20:25'],
    ['Rukmini P. hall 7:55', 'Rukmini Pai', 'Main hall', '19:55'],
    ['Someone from lights. store? After dinner', 'Kabir Thapa', 'Store room', '20:50'],
    ['Tenzin, props, store, 6.30', 'Tenzin Norbu', 'Store room', '18:30'],
    ['Zoya M music rm 9:00', 'Zoya Merchant', 'Music room', '21:00'],
    ['Omkar store rm quarter past 9', 'Omkar Jadhav', 'Store room', '21:15'],
    ["D'Souza again, hall, 8:40", "Joel D'Souza", 'Main hall', '20:40'],
    ['Bhavna store room ten to 8', 'Bhavna Solanki', 'Store room', '19:50'],
    ['Harleen hall 8.05', 'Harleen Gill', 'Main hall', '20:05'],
    ['Ishwari B, store, 8:02', 'Ishwari Bhonsle', 'Store room', '20:02'],
  ],
  isAnswer: ([, , door, at]) => door === 'Store room' && at > '20:00',

  scenes: [
    {
      title: 'The empty shelf',
      art: true,
      text: [
        'It is the last night of Tarang, the college festival. In ten minutes the winners will be called to the stage and handed a big silver trophy.',
        'You are sent to fetch it from the music room. The shelf is empty.',
        'You ask the people nearby.',
      ],
      voices: [
        ['Zoya Merchant', 'It was there when we left. Nine o\'clock? Maybe ten past.'],
        ['Harleen Gill', 'So many people were in and out. I could not tell you who.'],
        ['Kabir Thapa', 'Ask the guard. The guard sees everybody.'],
      ],
      after: ['Everyone is trying to help, and nobody is sure. People forget. You need something that was written down at the time.'],
      go: 'Ask the guard',
    },
    {
      title: 'The guard\'s register',
      text: [
        'The guard sighs. "Last year a drum went missing. All we had was this register. Everybody wrote their own line, in their own way."',
        'The question last year was simple. <strong>Who went to the store room after eight?</strong>',
        'Try it. Tap every line that answers the question.',
      ],
      register: true,
      go: 'What did they change?',
    },
    {
      title: 'The same page, kept properly',
      text: [
        'After that night the college stopped using the register. Every door got a card reader, and every visit is now written down the same way: full name, which door, what time.',
        'Here is last year\'s page again, tidied up. This time do not search it. Ask it.',
      ],
      asking: true,
      go: 'So what is this called?',
    },
    {
      title: 'A record book that answers questions',
      text: [
        'A collection of records kept in order like this, so that you can ask it questions, is called a <strong>database</strong>.',
        'You use them all day. Your phone finds one name among hundreds of contacts. The library knows who has the book you want. The railway knows which seat is yours.',
        'They all need the same things the guard needed:',
      ],
      needs: [
        ['It remembers.', 'The records are still there tomorrow, even if the power goes.'],
        ['It finds things quickly.', 'Twelve lines or twelve lakh lines, you ask the same short question.'],
        ['It stays tidy.', 'Everyone writes in the same way, so Joel is never three different people.'],
      ],
      after: [
        'Some databases need a room full of machines. <strong>SQLite</strong> is a small one that fits in a single file, like one record book you can carry in your bag. Many of the apps on your phone keep their records in it.',
        'The doors in this hall do too. Tonight\'s whole evening is in one file.',
      ],
      go: 'How do we ask it?',
    },
    {
      title: 'This is how we do it in Python',
      text: [
        'You already know the steps, because you have just done them. Python only needs them written down.',
      ],
      bridge: [
        ['Fetch the helper who knows how to read the record book', 'import sqlite3'],
        ['Open the book', 'con = sqlite3.connect("evidence.db")'],
        ['Ask it a question', 'answer = con.execute("SELECT name FROM people")'],
        ['Collect the lines it hands back', 'rows = answer.fetchall()'],
      ],
      after: ['Do not try to remember these. You will use each one in a moment, on the real file. The trophy is still missing.'],
    },
  ],
};

window.renderIntro = (stage, { el, finish, finished, nextTitle }) => {
  const { register, isAnswer, scenes } = INTRO;
  const total = register.filter(isAnswer).length;
  const words = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];

  const shelf = `<svg class="shelf" viewBox="0 0 560 170" role="img" aria-label="A shelf with a tabla, a gap where the trophy stood, and a tanpura">
    <rect y="138" width="560" height="12" fill="#6b4a33"/><rect y="150" width="560" height="6" fill="#4b3323"/>
    <g><path d="M52 138c-12-18-10-44 2-54h52c12 10 14 36 2 54z" fill="#8a5a3a"/><ellipse cx="80" cy="84" rx="27" ry="8" fill="#f3ead9"/><ellipse cx="80" cy="84" rx="10" ry="3.500" fill="#231a17"/>
    <path d="M126 138c-14-14-14-36-2-46h66c12 10 12 32-2 46z" fill="#a9b4bd"/><ellipse cx="157" cy="92" rx="34" ry="9" fill="#f3ead9"/><ellipse cx="164" cy="92" rx="11" ry="3.500" fill="#231a17"/></g>
    <g fill="none" stroke="#f5ab00" stroke-width="2.500" stroke-dasharray="6 6" stroke-linejoin="round"><path d="M268 34h64c0 40-10 58-26 62v18h16v10h16v14h-76v-14h16v-10h16V96c-16-4-26-22-26-62z"/><path d="M268 44c-22-2-22 32 8 34M332 44c22-2 22 32-8 34"/></g>
    <g><ellipse cx="450" cy="108" rx="34" ry="30" fill="#a86a3a"/><path d="M476 92l70-64 5 6-66 68z" fill="#7d4b28"/><circle cx="450" cy="108" r="9" fill="#5d371c"/><path d="M440 114l104-82" stroke="#f3ead9" stroke-width="1"/></g>
  </svg>`;

  function paper(done) {
    const picked = new Set();
    const reply = el('div', { className: 'reply', role: 'status' });
    const lines = register.map((r, i) => el('button', {
      type: 'button', className: 'scrawl', 'aria-pressed': 'false',
      style: `--tilt:${[-.6, .5, -.2, .8, -.9, .3][i % 6]}deg; --shift:${[0, 14, 4, 22, 9, 2][i % 6]}px`,
      onclick: (e) => {
        picked.has(i) ? picked.delete(i) : picked.add(i);
        e.currentTarget.setAttribute('aria-pressed', String(picked.has(i)));
      },
    }, r[0]));
    const check = el('button', {
      type: 'button', className: 'run', onclick: () => {
        const right = [...picked].filter((i) => isAnswer(register[i])).length;
        const extra = picked.size - right;
        lines.forEach((b, i) => b.classList.toggle('answer', isAnswer(register[i])));
        const score = right === total && !extra
          ? 'You found all four. It took careful reading, and this is only one page.'
          : `There were four. You found ${words[right]}${extra ? `, and ${words[extra] || extra} of your lines did not belong` : ''}.`;
        reply.replaceChildren(
          el('p', {}, `${score} The right lines are now marked.`),
          el('p', {}, 'Look at what made it hard. Joel is written three ways. One person has no name at all. Every time is written differently. And a real register has hundreds of pages.'));
        done();
      },
    }, 'That is everyone');
    return el('div', {}, el('div', { className: 'paper' }, ...lines), el('div', { className: 'actions' }, check), reply);
  }

  function asking(done) {
    const want = { door: '', late: false };
    const tidy = [...register].sort((a, b) => a[3].localeCompare(b[3]));
    const rows = tidy.map((r) => el('tr', {}, ...r.slice(1).map((v) => el('td', {}, v))));
    const count = el('p', { className: 'reply', role: 'status' }, 'All twelve lines are showing.');
    const refresh = () => {
      let n = 0;
      tidy.forEach((r, i) => {
        const keep = (!want.door || r[2] === want.door) && (!want.late || r[3] > '20:00');
        rows[i].classList.toggle('away', !keep);
        n += keep;
      });
      const solved = want.door === 'Store room' && want.late;
      count.textContent = solved
        ? 'Four lines, and the other eight step aside. You asked once and got exactly what you asked for.'
        : `${n === 12 ? 'All twelve lines are' : n === 1 ? 'One line is' : `${n} lines are`} showing. The question was: who went to the store room after eight?`;
      if (solved) done();
    };
    const group = (label, options, key) => {
      const buttons = options.map(([text, value], i) => el('button', {
        type: 'button', 'aria-pressed': String(i === 0),
        onclick: (e) => {
          want[key] = value;
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
          refresh();
        },
      }, text));
      return el('div', { className: 'picker', role: 'group', 'aria-label': label }, el('span', {}, label), ...buttons);
    };
    return el('div', {},
      group('Which door?', [['Any', ''], ['Main hall', 'Main hall'], ['Music room', 'Music room'], ['Store room', 'Store room']], 'door'),
      group('When?', [['Any time', false], ['After eight', true]], 'late'),
      count, el('table', { className: 'tidy' }, el('tbody', {}, ...rows)));
  }

  function scene(i) {
    const s = scenes[i];
    const last = i === scenes.length - 1;
    const go = el('button', {
      type: 'button', className: 'next',
      onclick: () => {
        if (last) return finish();
        go.remove();
        const following = scene(i + 1);
        stage.append(following);
        following.querySelector('h2').focus({ preventScroll: true });
        following.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      },
    }, last ? `Next: ${nextTitle}` : s.go);
    const show = () => { go.hidden = false; };
    go.hidden = !!(s.register || s.asking) && !finished;
    const p = (t) => el('p', { html: t });
    return el('section', { className: 'scene' },
      el('h2', { tabIndex: -1 }, s.title),
      s.art ? el('div', { html: shelf }) : null,
      ...s.text.map(p),
      s.voices ? el('div', { className: 'voices' }, ...s.voices.map(([who, said]) =>
        el('figure', {}, el('div', { html: Wall.face(who) }), el('blockquote', {}, el('p', {}, said), el('b', {}, who))))) : null,
      s.register ? paper(show) : null,
      s.asking ? asking(show) : null,
      s.needs ? el('dl', { className: 'needs' }, ...s.needs.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])) : null,
      s.bridge ? el('dl', { className: 'bridge' }, ...s.bridge.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, el('code', {}, b))])) : null,
      ...(s.after || []).map(p),
      go);
  }
  stage.replaceChildren(scene(0));
};
