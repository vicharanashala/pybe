/* Interactive Python Storybook Engine — Conceptual Story -> 3 Games -> Finale */
(() => {
  const S = window.STORY;
  const app = document.getElementById('app');
  let sceneIdx = 0;
  let playing = false;
  let timer = null;
  let phase = 'cover'; // cover | story | games | finale

  function codeBlock(source, isCode) {
    const wrap = el('div', 'code-wrap'), pre = el('pre', 'code-block'), code = el('code', '');
    const rx = /(#.*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@\w+)|\b(from|import|class|def|with|as|return|if|else|for|in|while|try|except|finally|raise|True|False|None)\b|\b(\d+)\b/g;
    let last = 0;
    if (isCode) for (const m of source.matchAll(rx)) {
      const kind = ['com', 'str', 'dec', 'key', 'num'][m.slice(1).findIndex(x => x !== undefined)];
      code.append(source.slice(last, m.index), el('span', 'tok-' + kind, m[0]));
      last = m.index + m[0].length;
    }
    code.append(source.slice(last));
    pre.append(code);
    wrap.append(pre);
    if (isCode) {
      const copy = el('button', 'btn copy-btn', 'Copy code');
      copy.onclick = () => navigator.clipboard.writeText(source)
        .then(() => { copy.textContent = 'Copied'; })
        .catch(() => { copy.textContent = 'Select the code to copy'; });
      wrap.append(copy);
    }
    return wrap;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function stopAuto() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  function renderCover() {
    stopAuto();
    phase = 'cover';
    app.innerHTML = '';
    const shell = el('div', 'book-shell');
    const cover = el('div', 'book-cover');
    if (S.coverImage) {
      const img = document.createElement('img');
      img.src = S.coverImage;
      img.alt = S.title;
      img.className = 'cover-art';
      cover.append(img);
    }
    cover.append(
      el('div', 'cover-kicker', S.kicker),
      el('h1', '', S.title),
      el('p', 'subtitle', S.subtitle)
    );
    const playBtn = el('button', 'btn btn-primary', 'PLAY — Open the Storybook');
    playBtn.onclick = () => { sceneIdx = 0; renderStory(); };
    cover.append(playBtn);
    shell.append(cover);
    app.append(shell);
  }

  function renderStory() {
    phase = 'story';
    const sc = S.scenes[sceneIdx];
    app.innerHTML = '';

    const shell = el('div', 'book-shell');
    const spread = el('div', 'book-spread');

    // LEFT PAGE: Narration + Dialogue + Decision + Controls
    const left = el('div', 'page page-left');
    const top = el('div', '');

    const meta = el('div', 'scene-meta');
    meta.append(
      el('span', 'scene-pill', 'Scene ' + (sceneIdx + 1) + ' of ' + S.scenes.length),
      el('span', '', sc.setting || '')
    );
    const track = el('div', 'progress-track');
    const fill = el('div', 'progress-fill');
    fill.style.width = (((sceneIdx + 1) / S.scenes.length) * 100) + '%';
    track.append(fill);

    top.append(meta, track, el('h2', 'page-title', sc.title));
    if (sc.narration) top.append(el('p', 'narration', sc.narration));

    const dCard = el('div', 'dialogue-card');
    dCard.append(
      el('div', 'speaker-label', sc.speaker),
      el('p', 'dialogue-text', sc.dialogue)
    );
    top.append(dCard);

    if (sc.decision) {
      const box = el('div', 'decision-box');
      box.append(el('strong', '', sc.decision.prompt));
      const replyEl = el('div', 'decision-reply hidden', '');
      sc.decision.options.forEach(([label, reply]) => {
        const b = el('button', 'decision-btn', label);
        b.onclick = () => {
          replyEl.textContent = reply;
          replyEl.classList.remove('hidden');
        };
        box.append(b);
      });
      box.append(replyEl);
      top.append(box);
    }

    const bar = el('div', 'controls-bar');
    const prevBtn = el('button', 'btn', '← Previous');
    prevBtn.disabled = sceneIdx === 0;
    prevBtn.onclick = () => { stopAuto(); sceneIdx--; renderStory(); };

    const replayBtn = el('button', 'btn', '↺ Replay');
    replayBtn.onclick = () => { stopAuto(); renderStory(); };

    const nextBtn = el('button', 'btn btn-primary', sceneIdx < S.scenes.length - 1 ? 'Next Scene →' : 'Play the 3 Games →');
    nextBtn.onclick = () => {
      stopAuto();
      if (sceneIdx < S.scenes.length - 1) { sceneIdx++; renderStory(); }
      else { renderGames(); }
    };

    const sp = el('span', 'spacer');
    bar.append(prevBtn, replayBtn, sp, nextBtn);
    left.append(top, bar);

    // RIGHT PAGE: Character Expression Frame
    const right = el('div', 'page page-right');
    const frame = el('div', 'char-frame');
    window.CharacterFrame.renderPortrait(frame, sc.speaker, sc.mood, sc.palette);
    frame.append(el('div', 'speech-bubble', '“' + (sc.bubble || sc.dialogue) + '”'));
    if (sc.companion) {
      frame.append(el('div', 'companion-row', 'Also in this scene: ' + sc.companion));
    }
    right.append(frame);

    spread.append(left, right);
    shell.append(spread);
    app.append(shell);
    window.Voice.scene(sc, { left, frame, next: () => nextBtn.click(), last: sceneIdx === S.scenes.length - 1 });
  }

  function renderGames() {
    window.Voice.stop();
    stopAuto();
    phase = 'games';
    let gameStep = 0;

    function drawGame1() {
      app.innerHTML = '';
      const g = S.games.dragDrop;
      const card = el('div', 'section-card');
      card.append(el('div', 'section-kicker', 'Game 1 of 3 · Conceptual Drag & Drop'), el('h2', '', g.prompt));
      const zone = el('div', 'drop-zone');
      zone.textContent = 'Tap or drag items in order here:';
      const tray = el('div', 'chips-tray');
      const fb = el('div', 'feedback', '');
      const picked = [];

      const tryAdd = (item, chip) => {
        const expected = g.answer[picked.length];
        if (item !== expected) {
          fb.textContent = 'Not quite yet — ' + g.hint;
          return;
        }
        picked.push(item);
        chip.classList.add('used');
        if (picked.length === 1) zone.textContent = '';
        zone.append(el('span', 'chip', picked.length + '. ' + item));
        fb.textContent = 'Correct! (' + picked.length + '/' + g.answer.length + ')';
        if (picked.length === g.answer.length) {
          fb.textContent = g.win;
          const next = el('button', 'btn btn-primary', 'Continue to Game 2: Matching →');
          next.style.marginTop = '12px';
          next.onclick = drawGame2;
          card.append(next);
        }
      };

      zone.ondragover = e => e.preventDefault();
      zone.ondrop = e => {
        e.preventDefault();
        const val = e.dataTransfer.getData('text/plain');
        const chip = [...tray.children].find(c => c.dataset.val === val);
        if (chip) tryAdd(val, chip);
      };

      g.items.forEach(item => {
        const chip = el('button', 'chip', item);
        chip.type = 'button';
        chip.draggable = true;
        chip.dataset.val = item;
        chip.ondragstart = e => e.dataTransfer.setData('text/plain', item);
        chip.onclick = () => tryAdd(item, chip);
        tray.append(chip);
      });

      card.append(zone, tray, fb);
      app.append(card);
    }

    function drawGame2() {
      app.innerHTML = '';
      const g = S.games.match;
      const card = el('div', 'section-card');
      card.append(el('div', 'section-kicker', 'Game 2 of 3 · Conceptual Matching'), el('h2', '', g.prompt));
      const fb = el('div', 'feedback', 'Choose the matching meaning beside each idea.');
      const order = g.pairs.map((_, i) => i).sort(() => Math.random() - 0.5);
      let matched = 0;
      g.pairs.forEach(([l], idx) => {
        const row = el('label', 'match-row');
        const pick = el('select', '');
        pick.append(new Option('Choose…', ''));
        order.forEach(i => pick.append(new Option(g.pairs[i][1], i)));
        const full = el('small', 'match-full', '');
        pick.onchange = () => {
          if (pick.value === '') return;
          if (Number(pick.value) !== idx) {
            fb.textContent = 'Those two belong to different ideas. Try another pair!';
            pick.value = '';
            return;
          }
          pick.disabled = true;
          row.classList.add('matched');
          full.textContent = g.pairs[idx][1];
          fb.textContent = 'Great match! (' + (++matched) + '/' + g.pairs.length + ')';
          if (matched === g.pairs.length) {
            fb.textContent = g.win;
            const next = el('button', 'btn btn-primary', 'Continue to Game 3: Guess the Moral →');
            next.style.marginTop = '12px';
            next.onclick = drawGame3;
            card.append(next);
          }
        };
        const right = el('span', '');
        right.append(pick, full);
        row.append(el('span', '', l), right);
        card.append(row);
      });
      card.append(fb);
      app.append(card);
    }

    function drawGame3() { window.moralGame(app, renderFinale); }


    drawGame1();
  }

  function renderFinale() {
    phase = 'finale';
    app.innerHTML = '';
    const card = el('div', 'section-card');
    card.append(
      el('div', 'section-kicker', 'End of Chapter'),
      el('h2', '', 'You understood the WHY. Now choose what to open:'),
      el('p', '', 'Both sections stay hidden until you click their button.')
    );

    const btns = el('div', 'finale-buttons');
    const pyBtn = el('button', 'btn btn-primary', 'How Python Does It');
    const notesBtn = el('button', 'btn btn-sage', 'Quick Revision Notes');
    const panel = el('div', '');

    pyBtn.onclick = () => {
      panel.innerHTML = '';
      const fp = el('div', 'finale-panel');
      fp.append(
        el('h3', '', 'How Python Does It'),
        el('p', '', S.python.explanation),
        codeBlock(S.python.code, true),
        el('p', '', 'Output:'),
        codeBlock(S.python.output, false)
      );
      const ul = el('ul', 'notes-list');
      S.python.lineNotes.forEach(n => ul.append(el('li', '', n)));
      fp.append(ul);
      panel.append(fp);
    };

    notesBtn.onclick = () => {
      panel.innerHTML = '';
      const fp = el('div', 'finale-panel');
      fp.append(el('h3', '', 'Quick Revision Notes'));
      const ul = el('ul', 'notes-list');
      S.quickNotes.forEach(item => {
        const li = el('li', '');
        const strong = el('strong', '', item[0] + ': ');
        li.append(strong, document.createTextNode(item[1]));
        ul.append(li);
      });
      fp.append(ul);
      panel.append(fp);
    };

    const replay = el('button', 'btn', 'Read Story Again');
    replay.style.marginTop = '16px';
    replay.onclick = renderCover;

    btns.append(pyBtn, notesBtn);
    card.append(btns, panel, replay);
    app.append(card);
  }

  renderCover();
})();
