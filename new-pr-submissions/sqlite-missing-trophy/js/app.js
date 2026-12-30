(() => {
  const KEY = 'pybe-missing-trophy-2';
  const stage = document.getElementById('stage');
  const nav = document.getElementById('chapters');
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private window */ }
  const state = { at: 0, done: [], code: {}, ...saved };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };

  // Small element builder. Strings starting with html: are our own markup; anything else is plain text.
  function el(tag, props = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'html') node.innerHTML = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k in node) node[k] = v;
      else node.setAttribute(k, v);
    }
    node.append(...kids.filter((x) => x !== null && x !== undefined));
    return node;
  }

  const unlocked = (i) => i === 0 || state.done.includes(CHAPTERS[i - 1].id) || state.done.includes(CHAPTERS[i].id);

  function drawNav() {
    nav.replaceChildren(...CHAPTERS.map((c, i) => el('li', {},
      el('button', {
        type: 'button', disabled: !unlocked(i),
        className: state.done.includes(c.id) ? 'done' : '',
        'aria-current': i === state.at ? 'step' : 'false',
        onclick: () => open(i),
      }, c.title))));
  }

  function open(i) {
    state.at = i; save(); drawNav(); render(CHAPTERS[i], i);
    window.scrollTo({ top: 0 });
    stage.querySelector('h2').focus({ preventScroll: true });
  }

  function table(rows) {
    if (!rows.length) return el('p', { className: 'empty' }, 'No rows came back.');
    return el('div', { className: 'table-wrap' }, el('table', {}, el('tbody', {},
      ...rows.map((r) => el('tr', {}, ...r.map((v) => el('td', {}, String(v))))))));
  }

  function choice(question, options, after) {
    const reply = el('p', { className: 'reply', role: 'status' });
    const buttons = options.map(([text, why, best]) => el('button', {
      type: 'button', className: 'option',
      onclick: (e) => {
        buttons.forEach((b) => b.classList.remove('chosen', 'best'));
        e.currentTarget.classList.add('chosen');
        if (best) e.currentTarget.classList.add('best');
        reply.textContent = why;
        after();
      },
    }, text));
    return el('section', { className: 'ask' }, el('h3', {}, question), el('div', { className: 'options' }, ...buttons), reply);
  }

  function finish(c, i) {
    if (!state.done.includes(c.id)) state.done.push(c.id);
    open(i + 1);
  }

  function render(c, i) {
    document.body.classList.toggle('intro', !!c.intro);
    if (c.intro) {
      renderIntro(stage, { el, finished: state.done.includes(c.id), finish: () => finish(c, i), nextTitle: CHAPTERS[i + 1].title });
      return;
    }
    const work = el('div', { className: 'work' });
    const result = el('div', { className: 'result', 'aria-live': 'polite' });
    const learned = el('div');
    const isDone = state.done.includes(c.id);
    Wall.show({ text: i > 1 ? 'The wall changes when your query runs.' : 'Everyone who had a card for the hall that night.' });

    const reveal = () => { work.hidden = false; };
    const intro = c.accuse ? accuse(c, reveal) : choice(c.ask, c.options, reveal);
    work.hidden = !isDone;

    const editor = el('textarea', {
      className: 'code', id: 'code', spellcheck: false, autocapitalize: 'off', autocomplete: 'off',
      value: state.code[c.id] ?? c.code, rows: c.code.split('\n').length + 1,
      oninput: () => { state.code[c.id] = editor.value; save(); },
      onkeydown: (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runIt(); }
      },
    });
    const button = el('button', { type: 'button', className: 'run', onclick: () => runIt() }, 'Run query');
    const hint = el('p', { className: 'hint', hidden: true }, c.hint);

    async function runIt() {
      button.disabled = true;
      button.textContent = 'Running';
      result.replaceChildren(el('p', { className: 'waiting' }, 'Running. The first run also downloads Python, which can take a minute.'));
      try {
        const r = await Runner.call('run', c.id, editor.value);
        showResult(r);
      } catch (e) {
        result.replaceChildren(el('p', { className: 'message bad' }, e.message));
      }
      button.disabled = false;
      button.textContent = 'Run query';
    }

    function showResult(r) {
      const parts = [];
      if (r.error) parts.push(el('pre', { className: 'error' }, r.error));
      if (r.out.trim()) parts.push(el('h3', {}, 'Printed'), el('pre', { className: 'printed' }, r.out.trimEnd()));
      if (r.rows) parts.push(el('h3', {}, 'rows'), table(r.rows));
      if (!r.ok) parts.unshift(el('p', { className: 'message bad' }, r.message));
      result.replaceChildren(...parts);
      const names = (r.rows || []).map((x) => x[0]).filter((x) => typeof x === 'string');
      if (!r.ok) {
        Wall.show({ lit: names.length ? names : null, numbers: i > 2, text: 'Not there yet. Read the note above your results.' });
        return;
      }
      Wall.show({ ...c.wall, lit: c.wall.lit === 'rows' ? names : c.wall.lit });
      if (!state.done.includes(c.id)) state.done.push(c.id);
      save(); drawNav();
      showLearned();
    }

    function showLearned() {
      const [title, points] = c.learned;
      const next = CHAPTERS[i + 1];
      learned.replaceChildren(el('section', { className: 'learned' },
        el('h3', {}, title),
        ...points.map((p) => el('p', { html: p })),
        c.lab ? lab() : null,
        next ? el('button', { type: 'button', className: 'next', onclick: () => open(i + 1) }, `Next: ${next.title}`) : ending(c)));
    }

    work.append(
      el('p', { className: 'task', html: c.task }),
      el('label', { htmlFor: 'code', className: 'code-label' }, 'case.py'),
      editor,
      el('div', { className: 'actions' }, button,
        el('button', { type: 'button', onclick: () => { hint.hidden = !hint.hidden; } }, 'Hint'),
        el('button', { type: 'button', onclick: () => {
          let code = c.code;
          for (const [from, to] of c.answer) code = code.replace(from, () => to);
          editor.value = state.code[c.id] = code; save();
        } }, 'Show the answer'),
        el('button', { type: 'button', onclick: () => { delete state.code[c.id]; editor.value = c.code; save(); } }, 'Start over')),
      hint, result);

    stage.replaceChildren(
      el('p', { className: 'time' }, c.time),
      el('h2', { tabIndex: -1 }, c.title),
      ...c.story.map((s) => el('p', { html: s })),
      ...(c.quotes || []).map(([who, said]) => el('blockquote', {}, el('b', {}, who), el('p', {}, said))),
      intro, work, learned);
    if (isDone) showLearned();
  }

  function accuse(c, reveal) {
    const reply = el('p', { className: 'reply', role: 'status' });
    const pick = (name) => {
      const right = name === c.accuse.culprit;
      reply.textContent = `${name}. ${right ? c.accuse.right : c.accuse.wrong[name] || c.accuse.other}`;
      Wall.show({ lit: [name], numbers: true, pick: right ? null : pick, text: right ? 'Now put it on record.' : 'Pick someone else.' });
      if (right) reveal();
    };
    Wall.show({ pick, numbers: true, text: c.accuse.ask });
    return el('section', { className: 'ask' }, el('h3', {}, c.accuse.ask), reply);
  }

  // The same search built two ways, so the danger of pasting text into SQL can be seen.
  function lab() {
    const box = el('input', { id: 'search', value: "x' OR '1'='1", spellcheck: false, autocomplete: 'off' });
    const out = el('div', { className: 'compare', 'aria-live': 'polite' });
    const side = (title, rows, error) => el('div', {}, el('h4', {}, title),
      error ? el('pre', { className: 'error' }, error) : el('p', { className: 'count' }, rows.length === 1 ? '1 statement' : `${rows.length} statements`),
      error || !rows.length ? null : table(rows));
    const search = async () => {
      out.replaceChildren(el('p', { className: 'waiting' }, 'Searching'));
      try {
        const r = await Runner.call('compare', box.value);
        out.replaceChildren(
          el('p', {}, 'The f-string sends SQLite this:'), el('pre', { className: 'printed' }, r.sql),
          side('With the f-string', r.pasted || [], r.pasted_error), side('With ?', r.passed));
      } catch (e) { out.replaceChildren(el('p', { className: 'message bad' }, e.message)); }
    };
    return el('form', { className: 'lab', onsubmit: (e) => { e.preventDefault(); search(); } },
      el('h3', {}, 'Now try to break it'),
      el('p', {}, 'Security wants a search box for statements. A visitor types this instead of a name. It is called SQL injection.'),
      el('label', { htmlFor: 'search' }, 'Search by name'),
      el('div', { className: 'search-row' }, box, el('button', { type: 'submit' }, 'Search both ways')),
      out);
  }

  function ending(c) {
    return el('div', { className: 'ending' },
      ...c.ending.map((p) => el('p', {}, p)),
      el('h3', {}, 'Keep these'),
      el('dl', {}, ...CHEATS.flatMap(([what, how]) => [el('dt', {}, what), el('dd', {}, el('code', {}, how))])));
  }

  document.getElementById('reset').addEventListener('click', () => {
    Object.assign(state, { at: 0, done: [], code: {} }); save(); open(0);
  });
  drawNav();
  render(CHAPTERS[state.at] || CHAPTERS[0], state.at);
  Runner.start().catch(() => { /* the message is shown when a query is run */ });
})();
