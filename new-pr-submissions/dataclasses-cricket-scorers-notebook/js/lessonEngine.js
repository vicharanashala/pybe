// lessonEngine.js
// Reads window.LESSON (lessonData.js) and builds the notebook pages.
// Python is run through window.PyRunner (pyRunner.js).

(function () {
  'use strict';

  var lesson = window.LESSON;
  var runner = window.PyRunner;

  var railEl = document.getElementById('rail');
  var pageEl = document.getElementById('page');
  var statusEl = document.getElementById('py-status');

  // Everything the learner has done in this visit. Nothing is saved anywhere.
  var state = {
    current: 0,
    unlocked: 0,
    done: {},     // "stage-step" -> true
    drafts: {},   // "stage-step" -> code typed so far
    tries: {},    // "stage-step" -> failed runs
    hints: {}     // "stage-step" -> hints shown
  };

  // ---------------------------------------------------------------- helpers

  function el(tag, attrs, kids) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'class') node.className = attrs[k];
      else if (k === 'html') node.innerHTML = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (kid) { if (kid) node.appendChild(kid); });
    return node;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // `code` and **bold** inside a line of text
  function fmt(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  // Text that may contain ``` fenced blocks and blank-line paragraphs
  function richText(text, cls) {
    var box = el('div', { class: cls || 'prose' });
    String(text).split(/```/).forEach(function (part, i) {
      if (i % 2 === 1) {
        box.appendChild(el('pre', { class: 'pad pad-static' }, [el('code', { text: part.replace(/^\n|\n$/g, '') })]));
      } else {
        part.split(/\n\n+/).forEach(function (p) {
          if (p.trim()) box.appendChild(el('p', { html: fmt(p.trim()) }));
        });
      }
    });
    return box;
  }

  function countLines(code) {
    return code.split('\n').filter(function (l) { return l.trim() !== ''; }).length;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function bringIntoView(node) {
    if (node && node.scrollIntoView) {
      node.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  function keyFor(stageIdx, stepIdx) { return stageIdx + '-' + stepIdx; }

  // ----------------------------------------------------------------- python status

  runner.onStatus(function (s) {
    var text = { loading: 'Python is getting ready', ready: 'Python is ready', error: "Python couldn't load. Check your internet connection." }[s];
    statusEl.textContent = text;
    statusEl.setAttribute('data-state', s);
  });

  // ----------------------------------------------------------------- stage index

  function renderRail() {
    railEl.innerHTML = '';
    lesson.stages.forEach(function (stage, i) {
      var locked = i > state.unlocked;
      var finished = isStageDone(i);
      var btn = el('button', { type: 'button', class: 'rail-btn' });
      btn.appendChild(el('span', { class: 'rail-num', text: String(i + 1) }));
      btn.appendChild(el('span', { class: 'rail-title', text: stage.title }));
      if (finished) btn.appendChild(el('span', { class: 'sr-only', text: ' (finished)' }));
      if (locked) btn.disabled = true;
      if (i === state.current) btn.setAttribute('aria-current', 'step');
      if (finished) btn.classList.add('is-done');
      btn.addEventListener('click', function () { showStage(i); });
      railEl.appendChild(el('li', {}, [btn]));
    });
  }

  function isStageDone(i) {
    return lesson.stages[i].steps.every(function (_, j) { return state.done[keyFor(i, j)]; });
  }

  // ----------------------------------------------------------------- stage

  function showStage(i) {
    state.current = i;
    var stage = lesson.stages[i];
    pageEl.innerHTML = '';

    var heading = el('h2', { class: 'stage-title', tabindex: '-1', text: stage.title });
    pageEl.appendChild(el('p', { class: 'stage-count', text: 'Stage ' + (i + 1) + ' of ' + lesson.stages.length }));
    pageEl.appendChild(heading);
    stage.story.forEach(function (p) { pageEl.appendChild(el('p', { class: 'story', html: fmt(p) })); });

    var stepsBox = el('div', { class: 'steps' });
    pageEl.appendChild(stepsBox);
    var footer = el('div', { class: 'stage-footer' });
    pageEl.appendChild(footer);

    renderRail();
    renderNextStep(i, stepsBox, footer, false);
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // Draws every step that is already done, plus the first one that is not.
  function renderNextStep(stageIdx, stepsBox, footer, animate) {
    var stage = lesson.stages[stageIdx];
    for (var j = 0; j < stage.steps.length; j++) {
      var key = keyFor(stageIdx, j);
      if (stepsBox.querySelector('[data-step="' + j + '"]')) continue;
      var done = !!state.done[key];
      var node = buildStep(stage.steps[j], stageIdx, j, stepsBox, footer);
      node.setAttribute('data-step', String(j));
      stepsBox.appendChild(node);
      if (animate) bringIntoView(node);
      if (!done) return;
    }
    finishStage(stageIdx, footer, animate);
  }

  function finishStage(stageIdx, footer, animate) {
    var stage = lesson.stages[stageIdx];
    state.unlocked = Math.max(state.unlocked, stageIdx + 1);
    renderRail();
    footer.innerHTML = '';

    if (stage.finale) {
      var f = stage.finale;
      var box = el('section', { class: 'finale' }, [el('h3', { text: f.title })]);
      f.text.forEach(function (t) { box.appendChild(el('p', { html: fmt(t) })); });
      var ul = el('ul');
      f.points.forEach(function (p) { ul.appendChild(el('li', { html: fmt(p) })); });
      box.appendChild(ul);
      var again = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Read from the start' });
      again.addEventListener('click', function () { showStage(0); });
      box.appendChild(again);
      footer.appendChild(box);
    } else {
      var next = lesson.stages[stageIdx + 1];
      var btn = el('button', { type: 'button', class: 'btn', text: 'Next stage: ' + next.title });
      btn.addEventListener('click', function () { showStage(stageIdx + 1); });
      footer.appendChild(btn);
    }
    if (animate) bringIntoView(footer);
  }

  // Called by every step type when the learner gets it right.
  function completeStep(stageIdx, stepIdx, node, stepsBox, footer) {
    var key = keyFor(stageIdx, stepIdx);
    var firstTime = !state.done[key];
    state.done[key] = true;
    var reveal = node.querySelector('.reveal');
    if (reveal) reveal.hidden = false;
    node.classList.add('is-done');
    if (firstTime) renderNextStep(stageIdx, stepsBox, footer, true);
  }

  function buildStep(step, stageIdx, stepIdx, stepsBox, footer) {
    var key = keyFor(stageIdx, stepIdx);
    var node = el('section', { class: 'step step-' + step.type });
    var finish = function () { completeStep(stageIdx, stepIdx, node, stepsBox, footer); };

    if (step.type === 'choice' || step.type === 'multi') buildChoice(step, node, finish);
    else if (step.type === 'demo') buildDemo(step, node, finish);
    else if (step.type === 'compare') buildCompare(step, node, finish);
    else if (step.type === 'code') buildCode(step, key, node, finish);

    if (step.reveal) node.appendChild(buildReveal(step.reveal));

    if (state.done[key]) {
      node.classList.add('is-done');
      var r = node.querySelector('.reveal');
      if (r) r.hidden = false;
    }
    return node;
  }

  function buildReveal(r) {
    var box = el('div', { class: 'reveal' + (r.coach ? ' coach' : '') });
    box.hidden = true;
    if (r.coach) box.appendChild(el('p', { class: 'coach-name', text: 'Coach Rao writes in the margin:' }));
    r.text.forEach(function (t) { box.appendChild(el('p', { html: fmt(t) })); });
    if (r.preview) {
      var dl = el('dl');
      r.preview.rows.forEach(function (row) {
        dl.appendChild(el('dt', { text: row[0] }));
        dl.appendChild(el('dd', { text: row[1] }));
      });
      box.appendChild(el('div', { class: 'card-preview' }, [el('p', { class: 'card-title', text: r.preview.title }), dl]));
    }
    return box;
  }

  // ----------------------------------------------------------------- choice / multi

  var groupCounter = 0;

  function buildChoice(step, node, finish) {
    var multi = step.type === 'multi';
    var name = 'choice-' + (++groupCounter);
    var fieldset = el('fieldset', { class: 'choices' });
    var legend = el('legend');
    legend.appendChild(richText(step.prompt, 'prose'));
    fieldset.appendChild(legend);

    var inputs = [];
    step.options.forEach(function (opt, i) {
      var input = el('input', { type: multi ? 'checkbox' : 'radio', name: name, id: name + '-' + i });
      var label = el('label', { for: name + '-' + i, text: opt.text });
      inputs.push(input);
      fieldset.appendChild(el('div', { class: 'choice' }, [input, label]));
    });
    node.appendChild(fieldset);

    var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
    var check = el('button', { type: 'button', class: 'btn', text: 'Check' });
    check.addEventListener('click', function () {
      var chosen = inputs.map(function (inp, i) { return inp.checked ? i : -1; }).filter(function (i) { return i >= 0; });
      feedback.innerHTML = '';
      if (!chosen.length) {
        feedback.className = 'feedback is-wrong';
        feedback.textContent = multi ? 'Tick at least one before you check.' : 'Pick one answer first.';
        return;
      }
      var wrongPicks = chosen.filter(function (i) { return !step.options[i].correct; });
      var missing = step.options.some(function (o, i) { return o.correct && chosen.indexOf(i) === -1; });

      if (!wrongPicks.length && !missing) {
        feedback.className = 'feedback is-right';
        feedback.innerHTML = fmt(step.right);
        inputs.forEach(function (inp) { inp.disabled = true; });
        check.disabled = true;
        finish();
      } else {
        feedback.className = 'feedback is-wrong';
        wrongPicks.forEach(function (i) {
          feedback.appendChild(el('p', { html: '<strong>' + esc(step.options[i].text) + '.</strong> ' + fmt(step.options[i].why || 'Not this one.') }));
        });
        if (missing && step.missing) feedback.appendChild(el('p', { html: fmt(step.missing) }));
      }
    });
    node.appendChild(el('div', { class: 'actions' }, [check]));
    node.appendChild(feedback);
  }

  // ----------------------------------------------------------------- demo (run once, read the output)

  function showRunResult(res, outEl) {
    outEl.innerHTML = '';
    if (res.timedOut) {
      outEl.appendChild(el('p', { class: 'run-error', text: 'This took longer than 6 seconds, so it was stopped. Look for a loop that never ends.' }));
      return;
    }
    if (res.output) outEl.appendChild(el('pre', { class: 'run-output', text: res.output }));
    if (res.error) {
      var where = res.error.line ? 'Python stopped on line ' + res.error.line + '. ' : 'Python stopped. ';
      outEl.appendChild(el('p', { class: 'run-error' }, [
        el('span', { text: where }),
        el('code', { text: res.error.type + ': ' + res.error.message })
      ]));
    }
    if (!res.output && !res.error) outEl.appendChild(el('p', { class: 'run-quiet', text: 'The code ran and printed nothing.' }));
  }

  function runFailed(outEl, err) {
    outEl.innerHTML = '';
    outEl.appendChild(el('p', { class: 'run-error', text: "Python couldn't start (" + (err && err.message ? err.message : 'unknown problem') + '). Check your internet connection and press Run again.' }));
  }

  function buildDemo(step, node, finish) {
    node.appendChild(richText(step.prompt, 'prose'));
    node.appendChild(el('pre', { class: 'pad pad-static' }, [el('code', { text: step.code })]));
    var out = el('div', { class: 'run-out', 'aria-live': 'polite' });
    var btn = el('button', { type: 'button', class: 'btn', text: 'Run it' });
    btn.addEventListener('click', function () {
      btn.disabled = true;
      out.textContent = 'Running...';
      runner.run(step.code, '').then(function (res) {
        showRunResult(res, out);
        if (!res.timedOut) finish();
      }).catch(function (err) {
        runFailed(out, err);
      }).then(function () { btn.disabled = false; });
    });
    node.appendChild(el('div', { class: 'actions' }, [btn]));
    node.appendChild(out);
  }

  // ----------------------------------------------------------------- compare

  function buildCompare(step, node, finish) {
    var cols = el('div', { class: 'compare' });
    [step.left, step.right].forEach(function (side) {
      var n = countLines(side.code);
      cols.appendChild(el('figure', {}, [
        el('figcaption', { text: side.title + ' (' + n + ' lines)' }),
        el('pre', { class: 'pad pad-static' }, [el('code', { text: side.code })])
      ]));
    });
    node.appendChild(cols);
    node.appendChild(el('p', { class: 'story', html: fmt(step.note) }));
    var btn = el('button', { type: 'button', class: 'btn', text: 'Try it myself' });
    btn.addEventListener('click', function () { btn.disabled = true; finish(); });
    node.appendChild(el('div', { class: 'actions' }, [btn]));
  }

  // ----------------------------------------------------------------- code step

  function buildCode(step, key, node, finish) {
    node.appendChild(richText(step.prompt, 'prose'));

    var area = el('textarea', {
      class: 'pad pad-edit',
      spellcheck: 'false',
      autocapitalize: 'off',
      autocomplete: 'off',
      'aria-label': step.label || 'Python code',
      rows: String(Math.max(8, step.starter.split('\n').length + 1))
    });
    area.value = state.drafts[key] != null ? state.drafts[key] : step.starter;
    area.addEventListener('input', function () { state.drafts[key] = area.value; });

    // Tab writes four spaces. Press Esc first if you want Tab to move on.
    var leaveNext = false;
    area.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { leaveNext = true; return; }
      if (e.key === 'Tab' && !e.shiftKey && !leaveNext) {
        e.preventDefault();
        var s = area.selectionStart;
        area.value = area.value.slice(0, s) + '    ' + area.value.slice(area.selectionEnd);
        area.selectionStart = area.selectionEnd = s + 4;
        state.drafts[key] = area.value;
      } else if (e.key !== 'Shift' && e.key !== 'Tab') {
        leaveNext = false;
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
    });
    node.appendChild(area);
    node.appendChild(el('p', { class: 'pad-tip', text: 'Tab adds spaces. Press Esc then Tab to leave the box. Ctrl+Enter runs your code.' }));

    var out = el('div', { class: 'run-out', 'aria-live': 'polite' });
    var checksBox = el('div', { class: 'checks', 'aria-live': 'polite' });
    var helpBox = el('div', { class: 'help' });

    var runBtn = el('button', { type: 'button', class: 'btn', text: 'Run and check' });
    var resetBtn = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Start over' });
    var hintBtn = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Give me a hint' });
    var answerBtn = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Show an answer' });
    answerBtn.hidden = true;

    runBtn.addEventListener('click', run);

    resetBtn.addEventListener('click', function () {
      area.value = step.starter;
      state.drafts[key] = area.value;
      area.focus();
    });

    hintBtn.addEventListener('click', function () {
      var shown = state.hints[key] || 0;
      if (shown < step.hints.length) {
        helpBox.appendChild(el('p', { class: 'hint', html: '<strong>Hint ' + (shown + 1) + ':</strong> ' + fmt(step.hints[shown]) }));
        state.hints[key] = shown + 1;
      }
      if (state.hints[key] >= step.hints.length) hintBtn.disabled = true;
    });

    answerBtn.addEventListener('click', function () {
      if (helpBox.querySelector('.answer')) return;
      helpBox.appendChild(el('div', { class: 'answer' }, [
        el('p', { text: 'One way to write it. Try to type it out yourself rather than pasting.' }),
        el('pre', { class: 'pad pad-static' }, [el('code', { text: step.solution })])
      ]));
      answerBtn.disabled = true;
    });

    node.appendChild(el('div', { class: 'actions' }, [runBtn, hintBtn, answerBtn, resetBtn]));
    node.appendChild(out);
    node.appendChild(checksBox);
    node.appendChild(helpBox);

    // put back any hints already shown if the learner returns to this stage
    for (var h = 0; h < (state.hints[key] || 0); h++) {
      helpBox.appendChild(el('p', { class: 'hint', html: '<strong>Hint ' + (h + 1) + ':</strong> ' + fmt(step.hints[h]) }));
    }
    if (state.hints[key] >= step.hints.length) hintBtn.disabled = true;
    if ((state.tries[key] || 0) >= 3) answerBtn.hidden = false;

    function run() {
      if (runBtn.disabled) return;
      runBtn.disabled = true;
      checksBox.innerHTML = '';
      out.textContent = 'Running...';

      runner.run(area.value, step.checks).then(function (res) {
        showRunResult(res, out);
        if (res.timedOut) return;
        var allPassed = !res.error && res.checks.length > 0 && res.checks.every(function (c) { return c.ok; });

        if (res.checks.length) {
          var ul = el('ul', { class: 'check-list' });
          res.checks.forEach(function (c) {
            var li = el('li', { class: c.ok ? 'ok' : 'fail' });
            li.appendChild(el('span', { class: 'check-mark', 'aria-hidden': 'true', text: c.ok ? '\u2713' : '\u2717' }));
            li.appendChild(el('span', { class: 'sr-only', text: c.ok ? 'Passed: ' : 'Not yet: ' }));
            li.appendChild(el('span', { text: c.label }));
            if (!c.ok && c.hint) li.appendChild(el('span', { class: 'check-hint', text: c.hint }));
            ul.appendChild(li);
          });
          checksBox.appendChild(ul);
        }

        if (allPassed) {
          checksBox.appendChild(el('p', { class: 'feedback is-right', text: 'All checks pass.' }));
          finish();
        } else {
          state.tries[key] = (state.tries[key] || 0) + 1;
          if (state.tries[key] >= 3) answerBtn.hidden = false;
        }
      }).catch(function (err) {
        runFailed(out, err);
      }).then(function () { runBtn.disabled = false; });
    }
  }

  // ----------------------------------------------------------------- start

  document.getElementById('lesson-title').textContent = lesson.title;
  runner.start();
  showStage(0);
})();
