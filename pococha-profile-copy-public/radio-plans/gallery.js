// Registration numbers stay stable across nickname changes and local edits.
(() => {
  const cast = new Map([
    ['161', ['アラン', 'alan']],
    ['162', ['お餅ちゃん', 'mochi']],
    ['163', ['ガヤさん', 'gaya']],
    ['164', ['ケンティー', 'kenty']],
    ['195', ['レオン', 'leon']],
    ['196', ['シオン', 'shion']]
  ]);
  const plans = [
    ['おやチケ🎫', 'ticket'], ['計画マイナス', 'minus'], ['プラマイ目標', 'even'],
    ['プラ1目標', 'plus1'], ['プラ2目標', 'plus2']
  ];
  const yoshiGoals = new Map([
    ['even', 'プラマイ狙い40K目標'],
    ['plus1', 'プラ１狙い40K目標'],
    ['plus2', 'プラ２狙い60K目標']
  ]);
  const goals = new Map([
    ['even', 'プラマイ狙い３K目標'],
    ['plus1', 'プラ１狙い９K目標'],
    ['plus2', 'プラ２狙い20K目標']
  ]);
  const rows = document.querySelector('#names');
  if (!rows || typeof openImage !== 'function') return;

  const standalone = [['Yoshi1012', 'yoshi1012', yoshiGoals]];

  function attach(row) {
    const item = cast.get(row.dataset.number);
    if (!item || row.querySelector('.plan-gallery')) return;
    row.querySelector('.card-tools').before(createPanel(...item, goals));
  }

  function createPanel(name, key, targets) {
    const panel = document.createElement('details');
    panel.className = 'plan-gallery';
    const summary = document.createElement('summary');
    const total = plans.length * 2;
    summary.textContent = name + 'の予定別ラジオ背景（' + total + '枚）';
    panel.append(summary);
    const original = planButtons(name, key, targets, false);
    const plain = planButtons(name, key, targets, true);
    const choice = document.createElement('div');
    choice.className = 'actions';
    choice.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
    choice.style.marginBottom = '8px';
    choice.setAttribute('role', 'group');
    choice.setAttribute('aria-label', name + 'のリットリンク案内');
    const options = ['リットリンクあり', 'リットリンクなし'];
    const select = index => {
      for (const [i, button] of Array.from(choice.children).entries()) {
        button.setAttribute('aria-pressed', String(i === index));
        button.classList.toggle('edit-button', i !== index);
        button.textContent = (i === index ? '✓ ' : '') + options[i];
      }
      // Keep the original controls mounted during an in-progress save.
      original.style.display = index === 0 ? '' : 'none';
      plain.style.display = index === 1 ? '' : 'none';
    };
    for (const [i, label] of options.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.onclick = () => select(i);
      choice.append(button);
    }
    select(0);
    panel.append(choice, original, plain);
    return panel;
  }

  async function renderPlan(source, text) {
    const art = new Image();
    art.src = source;
    await art.decode();
    // The original lower quarter is already clear for live comments.
    const canvas = frameRadioCanvas(art, .155);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw Error('PNG unavailable');
    return {url: URL.createObjectURL(png), text};
  }

  function planButtons(name, key, targets, plain) {
    const buttons = document.createElement('div');
    buttons.className = 'actions plan-options';
    buttons.style.marginBottom = '12px';
    for (const [standardLabel, slug] of plans) {
      const goal = targets.get(slug);
      const label = goal ?? standardLabel;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;

      const yoshi = key === 'yoshi1012';
      const variant = plain ? '（リットリンクなし）' : yoshi ? '（リットリンクあり）' : '';
      button.setAttribute('aria-label', name + '・' + label + variant + 'の背景を開く');
      const title = name + '｜' + label + variant;
      // Yoshi1012's original files used the -lit suffix even without the link.
      const original = '-lit.png' + (goal ? '?v=goals1' : '');
      const suffix = yoshi ? (plain ? original : '-with-link.png') : (plain ? '-plain.png' : original);
      const path = './radio-plans/' + key + '-' + slug + suffix;
      const source = typeof frameRadioCanvas === 'function' ? () => renderPlan(path, title) : path;
      const filename = name + '-' + label.replace('🎫', '') + variant + '.png';
      button.onclick = () => openImage(title, source, filename);
      buttons.append(button);
      // Cached pages predating the save controls can still open each background.
      if (typeof saveButton === 'function') buttons.append(saveButton(title, source, filename));
    }
    return buttons;
  }
  Array.from(rows.children).forEach(attach);
  // Local edits replace a card; reattach the controls without modifying saved data.
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node.nodeType === 1) attach(node);
    }
  }).observe(rows, {childList: true});

  const menu = document.createElement('details');
  menu.id = 'radio-plans';
  const heading = document.createElement('summary');
  const count = cast.size + standalone.length;
  const imageCount = count * plans.length * 2;
  heading.textContent = '予定別ラジオ背景（' + count + 'キャラ・' + imageCount + '枚）';
  const links = document.createElement('div');
  links.className = 'actions';
  for (const [id, [name]] of cast) {
    const link = document.createElement('button');
    link.type = 'button';
    link.textContent = name;
    link.onclick = () => {
      const row = rows.querySelector('[data-number="' + id + '"]');
      const panel = row.querySelector('.plan-gallery');
      if (row.hidden) document.querySelector('#search-clear').click();
      panel.open = true;
      panel.querySelector('summary').focus({preventScroll: true});
      panel.scrollIntoView({block: 'center'});
    };
    links.append(link);
  }
  menu.append(heading, links);
  // These galleries are independent of the editable profile list.
  for (const item of standalone) menu.append(createPanel(...item));
  document.querySelector('.search').before(menu);
  if (location.hash === '#radio-plans') {
    menu.open = true;
    menu.scrollIntoView();
  }
})();
