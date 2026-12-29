'use strict';

// A puzzle code contains a template followed by pairs of edits. Keep the
// text draft separate from the board until it has passed the game's parser.
window.BooplandPuzzleWorkshop = function ({
  initial, templates, t, applyRecipe, editorArt, tileCode, isPair, solvePath, play, describe,
}) {
  let code = initial;
  let draft = code;
  let selected = -1;
  let note = '';
  let verified = null;
  const templateOf = value => value.slice(0, value.lastIndexOf('-') + 1);
  const remembered = new Map();

  function remember(text = draft, message = note) {
    remembered.set(templateOf(code), { code, draft: text, selected, note: message, verified });
  }

  function mount(detail) {
    detail.innerHTML = `<p id="caption" role="status"></p>
      <svg id="craft" viewBox="0 0 420 380" stroke-linecap="round" stroke-linejoin="round"></svg>
      <div class="codeRow">
        <button id="clearEdits">↺</button>
        <button id="retract">↶</button>
        <input id="code" maxlength="136" autocomplete="off" spellcheck="false"
               autocapitalize="characters" enterkeyhint="done" aria-describedby="caption">
        <button id="copy">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 16H5a2 2 0 0 1-2-2L3.3 5a2 2 0 0 1 2-2l8.5-.2a2 2 0 0 1 2 2V6"/>
            <path d="M10.8 8.3l8 .2a2 2 0 0 1 2 2l.1 8.5a2 2 0 0 1-2 2l-8.1.2a2 2 0 0 1-2-2l-.2-8.9a2 2 0 0 1 2.2-2Z"/>
          </svg>
          <span></span>
        </button>
      </div>
      <div class="tools"><button id="verify"></button><button id="make" class="primary"></button></div>
      <p class="muted"></p>`;

    const header = detail.closest('.modal').querySelector('.title');
    const picker = document.createElement('select');
    picker.id = 'template';
    picker.setAttribute('aria-label', t('studio') + ' · ' + t('map'));
    header.querySelector('h2').after(picker);
    templates.forEach((list, set) => {
      const group = document.createElement('optgroup');
      group.label = t(set ? 'advanced' : 'classic');
      list.forEach((value, index) => {
        const option = new Option((set ? '◆ ' : '') + (index + 1) + ' / ' + list.length, value);
        group.append(option);
      });
      picker.append(group);
    });
    picker.onchange = () => {
      const value = picker.value;
      remember();
      const previous = remembered.get(value);
      if (!previous) return change(value);
      ({ code, draft, selected, note, verified } = previous);
      refresh();
    };

    const get = id => detail.querySelector('#' + id);
    const field = get('code');
    const board = get('craft');
    const caption = get('caption');
    const copy = get('copy');
    const verify = get('verify');
    for (const [id, key] of [['clearEdits', 'clearEdits'], ['retract', 'undo'], ['copy', 'copy']]) {
      const button = get(id);
      button.title = t(key);
      button.setAttribute('aria-label', t(key));
    }
    board.setAttribute('aria-label', t('studio'));
    field.setAttribute('aria-label', t('code'));
    copy.querySelector('span').textContent = t('copy');
    verify.textContent = t('check');
    get('make').textContent = t('play');
    detail.querySelector('.muted').textContent = t('share');

    function refresh(redraw = true) {
      const level = applyRecipe(code);
      if (redraw) board.innerHTML = editorArt(level);
      picker.value = templateOf(code);
      if (field.value !== draft) field.value = draft;
      const pending = selected >= 0 || draft !== code;
      const ready = !pending && verified?.code === code;
      get('make').disabled = copy.disabled = !ready;
      get('clearEdits').disabled = get('retract').disabled = !pending && code.endsWith('-');
      verify.disabled = selected >= 0;
      field.setAttribute('aria-invalid', String(note === 'invalid' || note === 'incomplete'));
      caption.className = ready ? 'good' : note && note !== 'check' ? 'warn' : '';
      caption.textContent = ready
        ? t('solved', { n: verified.par }) + (describe ? ' · ' + describe(level) : '')
        : t(note || (selected < 0 ? 'recipe' : 'second'));
    }

    function change(next) {
      code = draft = next;
      selected = -1;
      verified = null;
      note = '';
      refresh();
    }

    function edit(part) {
      if (draft !== code) {
        if (!note) note = 'check';
        refresh(false);
        return;
      }
      verified = null;
      note = '';
      if (isPair(part) && selected < 0) {
        selected = part;
        refresh();
        return;
      }
      const first = isPair(part) ? selected : part;
      selected = -1;
      if (code.length + 2 > field.maxLength) {
        note = 'limit';
      } else {
        const next = code + tileCode(first) + tileCode(part);
        const level = applyRecipe(next);
        if (level && JSON.stringify(level) !== JSON.stringify(applyRecipe(code))) {
          change(next);
          return;
        }
        note = 'keep';
      }
      refresh();
    }

    function check() {
      if (selected >= 0) return;
      draft = field.value.trim().toUpperCase();
      verified = null;
      const level = applyRecipe(draft);
      if (!level || (level.path && level.path.at(-1) !== level.cup)) {
        note = level?.path ? 'incomplete' : 'invalid';
      } else {
        if (templateOf(draft) !== templateOf(code)) remember(code, '');
        code = draft;
        const route = solvePath(level);
        if (route?.length) {
          verified = { code, par: route.length };
          note = 'solved';
        } else {
          note = route === undefined ? 'limit' : 'noPath';
        }
      }
      refresh();
    }

    field.oninput = () => {
      const redraw = selected >= 0;
      selected = -1;
      draft = field.value;
      note = 'check';
      verified = null;
      refresh(redraw);
    };
    field.onfocus = () => field.select();
    field.onkeydown = event => {
      if (event.key === 'Enter' && !event.repeat && !event.isComposing) {
        event.preventDefault();
        check();
        if (verified) get('make').focus({ preventScroll: true });
      }
    };
    board.onclick = event => {
      const part = event.target.closest('[data-part]')?.dataset.part;
      if (part !== undefined) edit(Number(part));
    };
    board.onkeydown = event => {
      const part = event.target.dataset.part;
      if (part === undefined || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      if (event.repeat) return;
      edit(Number(part));
      board.querySelector('[data-part="' + part + '"]')?.focus({ preventScroll: true });
    };
    get('clearEdits').onclick = () => change(templateOf(code));
    get('retract').onclick = () => {
      // Undo cancels a pending pair or pasted draft before removing a saved edit.
      change(selected >= 0 || draft !== code || code.endsWith('-') ? code : code.slice(0, -2));
    };
    copy.onclick = async () => {
      const requested = verified;
      if (!requested) return;
      field.focus();
      field.select();
      let result;
      try {
        await navigator.clipboard.writeText(requested.code);
        result = 'copied';
      } catch {
        result = 'manual';
      }
      if (caption.isConnected && requested === verified) caption.textContent = t(result);
    };
    verify.onclick = check;
    get('make').onclick = () => {
      if (verified && verified.code === code && draft === code && selected < 0) play(verified);
    };
    refresh();
  }
  return { mount, get selected() { return selected; } };
};

