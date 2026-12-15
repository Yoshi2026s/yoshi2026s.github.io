'use strict';

// Preserve the original composition and PNG dimensions. Extend its colours
// into the margins without repeating legible captions around the edges.
function frameRadioCanvas(art, top) {
  const {width, height} = art;
  const output = document.createElement('canvas');
  output.width = width;
  output.height = height;
  const ctx = output.getContext('2d', {willReadFrequently: true});
  const scale = .84;
  const x = Math.round(width * (1 - scale) / 2);
  const y = Math.round(height * top);
  const w = width - 2 * x;
  const h = Math.round(height * scale);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(art, x, y, w, h);
  ctx.globalCompositeOperation = 'destination-in';
  for (const horizontal of [true, false]) {
    const mask = ctx.createLinearGradient(x, y, horizontal ? x + w : x, horizontal ? y : y + h);
    const fade = horizontal ? .055 : .05;
    mask.addColorStop(0, 'transparent');
    mask.addColorStop(fade, 'black');
    mask.addColorStop(1 - fade, 'black');
    mask.addColorStop(1, 'transparent');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, width, height);
  }
  const wash = document.createElement('canvas');
  wash.width = 6;
  wash.height = 12;
  const small = wash.getContext('2d', {willReadFrequently: true});
  small.imageSmoothingQuality = 'high';
  small.drawImage(art, 0, 0, wash.width, wash.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = 'rgba(5, 4, 19, .54)';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(wash, 0, 0, width, height);
  return output;
}

const {hasRadioBackground, createRadioBackground} = (() => {
  const width = 1080;
  const height = 1920;
  const titleText = 'ボイス認証枠';
  const thanksBlock = {
    key: 'thanks', lines: ['いつもありがとうございます。'], size: 56
  };

  const mincho = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  const gothic = '"Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif';
  const rounded = '"Hiragino Maru Gothic ProN", "M PLUS Rounded 1c", "Yu Gothic", Meiryo, sans-serif';
  const emojiFont = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

  const finishes = {
    brass: {
      rim: '#fff0bc', rimShade: '#8b5124', reflection: '#ffd69132', grain: '#ffe5b412',
      textLight: '#fffef1', textShade: '#ebb66d', outline: '#1b120a', iconBase: '#302214', blur: 9
    },
    sticker: {
      rim: '#ffffff', rimShade: '#eba9d7', reflection: '#ffffffc4',
      textLight: '#b52c79', textShade: '#4f163e', outline: '#fffcff', iconBase: '#ffe1f4', blur: 8
    },
    banner: {
      rim: '#ffd8a7', rimShade: '#9c492e', reflection: '#ffcd9f24', grain: '#ffeece0b',
      textLight: '#fffaf0', textShade: '#eead79', outline: '#16232f', iconBase: '#14252e', blur: 7
    },
    neon: {
      rim: '#eeffff', rimShade: '#344473', reflection: '#a4d7ff47', grain: '#cce4ff0d',
      textLight: '#fbffff', textShade: '#b6cbff', outline: '#03091e', iconBase: '#090d2a', blur: 14
    }
  };

  // Registration numbers identify artwork even when a display name is edited.
  // Each block defines a caption and its line breaks in artwork coordinates.
  // Let the captions use the open space in each artwork above the bottom controls.
  const designs = new Map([
    [161, {
      font: mincho, frame: 'brass', align: 'left',
      palette: {top: '#3b2a1b', middle: '#29231b', bottom: '#161916', edge: '#d3a56b', ink: '#f8e5be', shade: '#220c07aa'},
      title: {top: '#69502c', middle: '#36271c', bottom: '#171612', edge: '#e9b76b', ink: '#f8db95', shade: '#2f160cc7'},
      box: {top: '#554422', middle: '#3a2d1d', bottom: '#261a15', edge: '#ffcb79', ink: '#fff0cd', shade: '#332214cc'},
      blocks: [
        {key: 'title', title: true, x: 132, y: 222, w: 658, h: 121, size: 90, icon: '🎙️'},
        {...thanksBlock, x: 117, y: 359, w: 746, h: 87, icon: '✨'},
        {key: 'box', lines: ['ボックス開封はご自由に'], x: 135, y: 501, w: 629, h: 89, size: 55, icon: '🎁'},
        {key: 'meter', lines: ['E帯にいる間だけ', 'メーターをやっています'], x: 139, y: 616, w: 618, h: 110, size: 49, icon: '📻'},
        {key: 'comments', lines: ['作業中のためコメントに', '対応できません'], x: 141, y: 752, w: 622, h: 114, size: 48, icon: '☕'}
      ]
    }],
    [162, {
      font: rounded, frame: 'sticker', align: 'center',
      palette: {top: '#fffaff', middle: '#fce8f4', bottom: '#f1d0ec', edge: '#dc98c8', ink: '#62244f', shade: '#91558394'},
      title: {top: '#fffafc', middle: '#ffd9ed', bottom: '#f8abdb', edge: '#eb92c0', ink: '#791850', shade: '#a0467ea1'},
      box: {top: '#fff8f2', middle: '#ffdee7', bottom: '#ffc8df', edge: '#e68db7', ink: '#79264f', shade: '#b36d8ea2'},
      blocks: [
        {key: 'title', title: true, x: 168, y: 218, w: 744, h: 116, size: 90, icon: '💖', endIcon: '🌸', tilt: -0.6},
        {...thanksBlock, x: 121, y: 350, w: 820, h: 85, icon: '💗'},
        {key: 'box', lines: ['ボックス、開けていいよ！'], x: 184, y: 479, w: 708, h: 85, size: 55, icon: '🍓', tilt: 0.5},
        {key: 'comments', lines: ['いま作業中だから', 'コメントには返せないよ'], x: 175, y: 588, w: 722, h: 104, size: 50, icon: '🐰', tilt: -0.4},
        {key: 'meter', lines: ['メーターをやるのは', 'E帯のときだけだよ'], x: 205, y: 710, w: 659, h: 102, size: 51, icon: '✨', tilt: 0.5}
      ]
    }],
    [163, {
      font: mincho, frame: 'banner', align: 'center',
      palette: {top: '#183e49', middle: '#15303d', bottom: '#0c202c', edge: '#e19765', ink: '#fff1d6', shade: '#061521d9'},
      title: {top: '#664038', middle: '#462a32', bottom: '#251f2f', edge: '#ffbf89', ink: '#ffe0b9', shade: '#35172db8'},
      box: {top: '#62352f', middle: '#46282c', bottom: '#251c2b', edge: '#ffad78', ink: '#fff0d7', shade: '#461b21bc'},
      blocks: [
        {key: 'title', title: true, x: 175, y: 227, w: 730, h: 115, size: 90, icon: '🍁', endIcon: '🍁'},
        {...thanksBlock, x: 124, y: 363, w: 825, h: 87, icon: '🍵'},
        {key: 'box', lines: ['どなたでもボックス開封歓迎！'], x: 147, y: 512, w: 786, h: 91, size: 54, icon: '🎐'},
        {key: 'meter', lines: ['E帯のときに限り', 'メーターに取り組みます'], x: 190, y: 628, w: 700, h: 112, size: 52, icon: '🌄'},
        {key: 'comments', lines: ['コメントへの返信は', '作業中のためできません'], x: 166, y: 763, w: 750, h: 114, size: 51, icon: '🍂'}
      ]
    }],
    [164, {
      font: gothic, frame: 'neon', align: 'right',
      palette: {top: '#273b68', middle: '#151834', bottom: '#090824', edge: '#5aefff', ink: '#deebff', shade: '#45a0ff88'},
      title: {top: '#373d63', middle: '#202442', bottom: '#090c2b', edge: '#d9ff4d', ink: '#e7ff89', shade: '#a5eb4ca0'},
      box: {top: '#235270', middle: '#183555', bottom: '#0c1b39', edge: '#70edff', ink: '#dcfbff', shade: '#228db388'},
      blocks: [
        {key: 'title', title: true, x: 183, y: 218, w: 711, h: 115, size: 91, icon: '🎧', tilt: -1, align: 'center'},
        {...thanksBlock, x: 128, y: 354, w: 823, h: 88, icon: '🙌', align: 'center'},
        {key: 'box', lines: ['ボックス開封OK！'], x: 240, y: 509, w: 601, h: 93, size: 59, icon: '💎', align: 'center'},
        {
          key: 'meter', lines: ['E帯時のみメーターやってますが', '還元不要', 'ボックスのみでも大歓迎です🎁'],
          x: 206, y: 628, w: 700, h: 147, minWidth: 700, size: 55, icon: '⚡', edge: '#d9ff4d'
        },
        {key: 'comments', lines: ['コメント対応不可', 'ただいま作業中'], x: 246, y: 801, w: 663, h: 114, size: 54, icon: '🔇', edge: '#dba0ff'}
      ]
    }]
  ]);

  const artwork = new Map();
  const shownRenders = new Map();
  const unsavedLocks = new Map();
  const lockKey = (id, block) => `pococha-profile-copy-public:radio-locks:v1:${id}:${block.key}`;
  const presetPrefix = id => `pococha-profile-copy-public:radio-presets:v1:${id}:`;
  const presetNameKey = (id, signature) => `pococha-profile-copy-public:radio-preset-names:v1:${id}:${signature}`;
  const presetBlockKeys = ['title', 'box', 'meter', 'comments', 'thanks'];
  const sceneLabels = new Map([
    ['impact', '炎の集中線'], ['meteor', '蒼い流星群'], ['spell', '月光の魔法陣'],
    ['thunder', '稲妻の閃光'], ['aurora', '光のオーロラ'], ['prism', '虹色のプリズム']
  ]);
  const defaultLayout = 'standard';
  const layouts = new Map([
    [defaultLayout, {label: '定番'}],
    ['center', {
      label: 'センターステージ', top: 188,
      widths: [786, 820, 756, 680, 696], anchors: [0.5, 0.5, 0.5, 0.5, 0.5], gaps: [10, 28, 13, 13],
      align: ['center', 'center', 'center', 'center', 'center']
    }],
    ['left', {
      label: '左寄せの縦列', top: 294,
      widths: [625, 747, 696, 610, 624], anchors: [0, 0, 0, 0, 0], gaps: [20, 67, 21, 21],
      align: ['left', 'left', 'left', 'left', 'left']
    }],
    ['right', {
      label: '右寄せの縦列', top: 279,
      widths: [646, 762, 705, 623, 632], anchors: [1, 1, 1, 1, 1], gaps: [19, 53, 21, 24],
      align: ['right', 'right', 'right', 'right', 'right']
    }],
    ['stair', {
      label: '斜めのステップ', top: 222,
      widths: [629, 772, 705, 620, 634], anchors: [0, 0.16, 0.38, 0.72, 1], gaps: [17, 59, 36, 38],
      align: ['left', 'center', 'center', 'right', 'right']
    }],
    ['zigzag', {
      label: '左右ジグザグ', top: 223,
      widths: [635, 746, 702, 615, 630], anchors: [1, 0, 1, 0, 1], gaps: [18, 49, 30, 30],
      align: ['right', 'left', 'right', 'left', 'right']
    }],
    ['chapters', {
      label: '3段のシーン構成', top: 203,
      widths: [724, 803, 745, 614, 638], anchors: [0.5, 0.5, 0.5, 0.05, 0.95], gaps: [17, 145, 102, 48],
      align: ['center', 'center', 'center', 'left', 'right']
    }]
  ]);
  const animeTreatments = {
    cutin: {
      label: '必殺技カットイン', enclosed: true,
      palette: {top: '#a21c28', middle: '#7e172a', bottom: '#380e22', edge: '#ffb167', ink: '#fff3c2'},
      finish: {textLight: '#fffef1', textShade: '#ffcf7b', outline: '#330814', rim: '#fff3ad'}
    },
    comic: {
      label: '白黒コミック', enclosed: true,
      palette: {top: '#fffdf2', middle: '#f3f0e4', bottom: '#d2cfc5', edge: '#242532', ink: '#161621'},
      finish: {textLight: '#484653', textShade: '#080910', outline: '#fffef9', rim: '#ffffff', blur: 0}
    },
    prism: {
      label: 'プリズム箔', enclosed: true,
      palette: {top: '#4e267a', middle: '#29235e', bottom: '#151437', edge: '#a187ff', ink: '#eef1ff'},
      finish: {textLight: '#ffffff', textShade: '#f3c7ff', outline: '#211033', rim: '#a5f7ff'}
    },
    pixel: {
      label: 'ドットアーケード', enclosed: true,
      palette: {top: '#20564f', middle: '#163e45', bottom: '#102231', edge: '#80ffd0', ink: '#fff5ac'},
      finish: {textLight: '#fffde6', textShade: '#a5ffc1', outline: '#102721', rim: '#ffeda0', blur: 0}
    },
    magic: {
      label: '魔法陣の光',
      palette: {top: '#522966', middle: '#351943', bottom: '#24112e', edge: '#ff89ca', ink: '#ffe6f8'},
      finish: {textLight: '#fff7fe', textShade: '#ffb9de', outline: '#300d29', rim: '#fff4c8'}
    },
    bolt: {
      label: '稲妻フラッシュ',
      palette: {top: '#255683', middle: '#19446a', bottom: '#102336', edge: '#ffe56d', ink: '#e5fbff'},
      finish: {textLight: '#ffffff', textShade: '#a8e8ff', outline: '#11273f', rim: '#ffef98'}
    },
    brush: {
      label: '墨筆と金粉',
      palette: {top: '#4c2825', middle: '#2e1a1a', bottom: '#1d1517', edge: '#de9a58', ink: '#fff5dc'},
      finish: {textLight: '#fffdf4', textShade: '#f2ca93', outline: '#271612', rim: '#ffd37e', blur: 3}
    },
    orbit: {
      label: '流星オービット',
      palette: {top: '#1f5075', middle: '#173057', bottom: '#131834', edge: '#72ddff', ink: '#e8f4ff'},
      finish: {textLight: '#ffffff', textShade: '#b7c8ff', outline: '#11152c', rim: '#ffd0f4'}
    }
  };
  const animeEntries = Object.entries(animeTreatments);
  const enclosedTreatments = [
    'sign', 'ribbon', 'speech', 'ticket', 'memo',
    ...animeEntries.filter(([, style]) => style.enclosed).map(([key]) => key)
  ];
  const openTreatments = [
    'marker', 'rail', 'direct', 'finder', 'underline',
    ...animeEntries.filter(([, style]) => !style.enclosed).map(([key]) => key)
  ];
  const treatments = [...enclosedTreatments, ...openTreatments];
  const treatmentLabels = {
    sign: '看板', ribbon: 'リボン', speech: '吹き出し', ticket: '半券チケット', memo: 'テープ付きメモ',
    marker: '行ごとのマーカー', rail: '傍線付き字幕', direct: '縁取り直書き',
    finder: 'ファインダー字幕', underline: '手描き風の下線',
    ...Object.fromEntries(animeEntries.map(([key, style]) => [key, style.label]))
  };
  const presetLabels = {
    marker: 'マーカー', rail: '傍線', direct: '直書き',
    ticket: '半券', memo: 'メモ', finder: 'ファインダー', underline: '下線',
    cutin: 'カットイン', comic: 'コミック', prism: 'プリズム', pixel: 'アーケード',
    magic: '魔法陣', bolt: '稲妻', brush: '墨筆', orbit: '流星'
  };
  const treatmentAccents = {
    sign: {rays: 3, stars: 3, dots: 0},
    ribbon: {rays: 5, stars: 1, dots: 0},
    speech: {rays: 5, stars: 2, dots: 4},
    ticket: {rays: 0, stars: 3, dots: 4},
    memo: {rays: 2, stars: 1, dots: 6},
    marker: {rays: 3, stars: 1, dots: 6},
    rail: {rays: 5, stars: 1, dots: 0},
    direct: {rays: 4, stars: 3, dots: 3},
    finder: {rays: 4, stars: 1, dots: 5},
    underline: {rays: 2, stars: 3, dots: 2}
  };

  function restoreLocks(id, blocks) {
    return blocks.map(block => {
      const key = lockKey(id, block);
      if (unsavedLocks.has(key)) return unsavedLocks.get(key);
      try {
        const choice = localStorage.getItem(key);
        return treatments.includes(choice) ? choice : null;
      } catch {
        return null;
      }
    });
  }

  function saveLock(id, block, choice) {
    const key = lockKey(id, block);
    try {
      if (choice) localStorage.setItem(key, choice);
      else localStorage.removeItem(key);
      unsavedLocks.delete(key);
      return true;
    } catch {
      unsavedLocks.set(key, choice);
      return false;
    }
  }

  function encodePreset(blocks, choices, scene, layout) {
    const byKey = new Map(blocks.map((block, index) => [block.key, choices[index]]));
    const captions = presetBlockKeys.map(key => byKey.get(key)).join(',');
    if (!scene) return captions;
    return layout === defaultLayout ? `${captions}|${scene}` : `${captions}|${scene}|${layout}`;
  }

  function decodePreset(signature, blocks) {
    const [captions, scene, layout = defaultLayout, extra] = signature.split('|');
    if (extra !== undefined || !layouts.has(layout) || (scene !== undefined && !sceneLabels.has(scene))) return null;
    const saved = captions.split(',');
    const matchesLength = saved.length === presetBlockKeys.length || saved.length === presetBlockKeys.length - 1;
    if (!matchesLength || !saved.every(choice => treatments.includes(choice))) return null;
    return {
      choices: blocks.map(block => saved[presetBlockKeys.indexOf(block.key)] ?? null),
      scene: scene ?? null,
      layout
    };
  }

  function storedPresetTime(key) {
    const time = Number(localStorage.getItem(key));
    return Number.isFinite(time) && time > 0 ? time : 0;
  }

  function writePresetName(id, signature, name) {
    const key = presetNameKey(id, signature);
    const trimmed = name.trim();
    if (trimmed) localStorage.setItem(key, trimmed);
    else localStorage.removeItem(key);
  }

  function clearPresetName(id, signature) {
    try {
      localStorage.removeItem(presetNameKey(id, signature));
    } catch {
      // A leftover name is invisible without the entry and is replaced on save.
    }
  }

  function savedPresets(id, blocks) {
    const prefix = presetPrefix(id);
    try {
      const entries = [];
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key?.startsWith(prefix)) continue;
        const signature = key.slice(prefix.length);
        const preset = decodePreset(signature, blocks);
        const time = storedPresetTime(key);
        if (!preset || !time) continue;
        const captions = preset.choices.filter(Boolean).map(choice => presetLabels[choice] ?? treatmentLabels[choice]).join('・');
        const label = [sceneLabels.get(preset.scene), layouts.get(preset.layout).label, captions].filter(Boolean).join(' / ');
        const name = localStorage.getItem(presetNameKey(id, signature)) ?? '';
        entries.push({id: signature, label, name, time});
      }
      return entries.sort((a, b) => b.time - a.time || a.id.localeCompare(b.id));
    } catch {
      return [];
    }
  }

  function savePreset(id, signature, name = '') {
    const key = presetPrefix(id) + signature;
    try {
      if (storedPresetTime(key)) return 'exists';
      // Publish the numeric entry last so an unfinished save stays out of the list.
      writePresetName(id, signature, name);
      try {
        localStorage.setItem(key, String(Date.now()));
      } catch {
        if (!storedPresetTime(key)) clearPresetName(id, signature);
        return false;
      }
      return 'saved';
    } catch {
      return false;
    }
  }

  function renamePreset(id, signature, name) {
    const key = presetPrefix(id) + signature;
    try {
      if (!storedPresetTime(key)) return false;
      writePresetName(id, signature, name);
      return true;
    } catch {
      return false;
    }
  }

  function deletePreset(id, signature) {
    try {
      localStorage.removeItem(presetPrefix(id) + signature);
    } catch {
      return false;
    }
    clearPresetName(id, signature);
    return true;
  }

  function chooseTreatments(reserved, previous = []) {
    const available = treatments.filter(choice => !reserved.includes(choice));
    const lastFree = reserved.lastIndexOf(null);
    let hasEnclosed = reserved.some(choice => enclosedTreatments.includes(choice));
    let hasOpen = reserved.some(choice => openTreatments.includes(choice));
    let hasAnime = reserved.some(choice => animeTreatments[choice]);
    return reserved.map((choice, index) => {
      if (choice) return choice;
      // Keep a mix of framed and open treatments, with at least one anime motif.
      const missing = index === lastFree
        ? (!hasEnclosed ? enclosedTreatments : !hasOpen ? openTreatments : null)
        : null;
      const needsAnime = index === lastFree && !hasAnime;
      const prior = previous[index];
      // The original treatments share the character palette. Jump to a distinct
      // palette and silhouette on a reroll. With eight anime treatments and
      // five captions, options remain even if four other captions are reserved.
      const eligible = available.filter(option => option !== prior
        && (!prior || animeTreatments[prior] || animeTreatments[option])
        && (!missing || missing.includes(option))
        && (!needsAnime || animeTreatments[option]));
      const selected = eligible[Math.floor(Math.random() * eligible.length)];
      available.splice(available.indexOf(selected), 1);
      hasEnclosed ||= enclosedTreatments.includes(selected);
      hasOpen ||= openTreatments.includes(selected);
      hasAnime ||= Boolean(animeTreatments[selected]);
      return selected;
    });
  }

  function chooseDifferent(options, previous) {
    const choices = [...options.keys()].filter(choice => choice !== previous);
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function placeCaptions(blocks, layout) {
    if (layout === defaultLayout) return blocks;
    const template = layouts.get(layout);
    const left = 120;
    const horizontalSpace = 840;
    let y = template.top + blocks[0].y - 218;
    return blocks.map((block, index) => {
      const w = Math.max(template.widths[index], block.minWidth ?? 0);
      const x = left + Math.round((horizontalSpace - w) * template.anchors[index]);
      const placed = {...block, x, y, w, align: template.align[index]};
      y += block.h + (template.gaps[index] ?? 0);
      return placed;
    });
  }

  function loadArtwork(id) {
    if (!artwork.has(id)) {
      const image = new Image();
      image.src = './radio-art/' + id + '.webp?v=9';
      artwork.set(id, image.decode().then(() => image).catch(error => {
        artwork.delete(id);
        throw error;
      }));
    }
    return artwork.get(id);
  }

  function traceFrame(ctx, frame, w, h, inset = 0) {
    ctx.beginPath();
    const right = w - inset;
    const bottom = h - inset;
    if (frame === 'sticker') {
      ctx.roundRect(inset, inset, w - inset * 2, h - inset * 2, (bottom - inset) / 2);
      return;
    }
    if (frame === 'banner') {
      const shoulder = Math.max(26 - inset, 9);
      ctx.moveTo(inset + shoulder, inset);
      ctx.lineTo(right - shoulder, inset);
      ctx.lineTo(right - shoulder, inset + 10);
      ctx.lineTo(right, inset + 10);
      ctx.lineTo(right, bottom - 10);
      ctx.lineTo(right - shoulder, bottom - 10);
      ctx.lineTo(right - shoulder, bottom);
      ctx.lineTo(inset + shoulder, bottom);
      ctx.lineTo(inset + shoulder, bottom - 10);
      ctx.lineTo(inset, bottom - 10);
      ctx.lineTo(inset, inset + 10);
      ctx.lineTo(inset + shoulder, inset + 10);
      ctx.closePath();
      return;
    }
    const corner = frame === 'brass' ? 19 : 39;
    const cut = Math.max(corner - inset, 3);
    ctx.moveTo(inset + cut, inset);
    ctx.lineTo(frame === 'neon' ? right - cut : right - cut / 2, inset);
    ctx.lineTo(right, inset + cut);
    ctx.lineTo(right, bottom - cut);
    ctx.lineTo(right - cut, bottom);
    ctx.lineTo(inset + cut, bottom);
    ctx.lineTo(inset, bottom - cut);
    ctx.lineTo(inset, inset + cut);
    ctx.closePath();
  }

  function panelPaint(ctx, h, palette) {
    const paint = ctx.createLinearGradient(0, 0, 0, h);
    paint.addColorStop(0, palette.top);
    paint.addColorStop(0.47, palette.middle);
    paint.addColorStop(0.5, palette.bottom);
    paint.addColorStop(1, palette.middle);
    return paint;
  }

  function drawFrame(ctx, frame, {w, h}, palette, featured) {
    const finish = finishes[frame];
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.shadowColor = palette.shade;
    ctx.shadowBlur = finish.blur;
    ctx.shadowOffsetY = frame === 'neon' ? 0 : 4;
    traceFrame(ctx, frame, w, h);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.save();
    ctx.clip();
    const reflection = ctx.createLinearGradient(w * 0.15, 0, w * 0.58, h * 0.75);
    reflection.addColorStop(0, finish.reflection);
    reflection.addColorStop(0.28, '#ffffff00');
    reflection.addColorStop(0.33, finish.reflection);
    reflection.addColorStop(0.39, '#ffffff00');
    reflection.addColorStop(0.61, '#ffffff00');
    reflection.addColorStop(0.67, finish.reflection);
    reflection.addColorStop(0.8, '#ffffff00');
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, w, h);
    if (finish.grain) {
      ctx.fillStyle = finish.grain;
      for (let y = 8; y < h; y += 5) ctx.fillRect(0, y, w, 1);
    }
    ctx.restore();

    const rim = ctx.createLinearGradient(0, 0, w * 0.28, h);
    rim.addColorStop(0, finish.rim);
    rim.addColorStop(0.38, palette.edge);
    rim.addColorStop(0.67, finish.rimShade);
    rim.addColorStop(1, palette.edge);
    ctx.strokeStyle = rim;
    ctx.lineWidth = featured ? 8 : 6;
    traceFrame(ctx, frame, w, h, 4);
    ctx.stroke();

    ctx.strokeStyle = frame === 'sticker' ? '#fff9fd' : palette.edge;
    ctx.lineWidth = frame === 'neon' && featured ? 3 : 2;
    traceFrame(ctx, frame, w, h, 12);
    ctx.stroke();
    drawTrim(ctx, frame, w, h, palette.edge, finish.rim);
  }

  function drawTrim(ctx, frame, w, h, edge, highlight) {
    ctx.fillStyle = edge;
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.5;
    if (frame === 'brass') {
      for (const x of [24, w - 24]) {
        for (const y of [23, h - 23]) {
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    } else if (frame === 'sticker') {
      ctx.fillStyle = highlight;
      for (const [x, y] of [[h / 4, h * 0.29], [w - h / 4, h * 0.7]]) {
        drawTwinkle(ctx, x, y, 7);
      }
    } else if (frame === 'banner') {
      for (const x of [24, w - 24]) {
        ctx.beginPath();
        ctx.moveTo(x, h / 2 - 6);
        ctx.lineTo(x + 5, h / 2);
        ctx.lineTo(x, h / 2 + 6);
        ctx.lineTo(x - 5, h / 2);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      for (let n = 0; n < 3; n++) {
        ctx.fillRect(53 + n * 13, 12, 9, 3);
        ctx.fillRect(w - 62 - n * 13, h - 15, 9, 3);
      }
    }
  }

  function drawTwinkle(ctx, x, y, radius) {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + 1, y - 1, x + radius, y);
    ctx.quadraticCurveTo(x + 1, y + 1, x, y + radius);
    ctx.quadraticCurveTo(x - 1, y + 1, x - radius, y);
    ctx.quadraticCurveTo(x - 1, y - 1, x, y - radius);
    ctx.fill();
  }

  function tintScene(ctx, sky, middle, ground) {
    const tint = ctx.createLinearGradient(0, 0, 0, height);
    tint.addColorStop(0, sky);
    tint.addColorStop(0.55, middle);
    tint.addColorStop(1, ground);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, width, height);
  }

  function sceneLight(ctx, x, y, radius, color, intensity) {
    ctx.save();
    ctx.globalAlpha = intensity;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(0.24, color + 'a8');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function drawImpactScene(ctx) {
    tintScene(ctx, '#92223a70', '#e45b202b', '#76213662');
    const x = 555;
    const y = 1080;
    sceneLight(ctx, x, y, 620, '#ff962a', 0.48);
    sceneLight(ctx, 355, 120, 470, '#ffbd60', 0.48);
    const beams = ctx.createRadialGradient(x, y, 200, x, y, 1100);
    beams.addColorStop(0, '#ffd46b00');
    beams.addColorStop(0.45, '#ff99545d');
    beams.addColorStop(1, '#ffe28bdc');
    ctx.fillStyle = beams;
    for (let index = 0; index < 43; index++) {
      const angle = (index + (index % 5) * 0.13) * Math.PI * 2 / 43;
      const distance = 280 + (index * 71) % 500;
      const spread = index % 4 === 0 ? 0.037 : 0.011;
      tracePolygon(ctx, [
        [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance],
        [x + Math.cos(angle - spread) * 1450, y + Math.sin(angle - spread) * 1450],
        [x + Math.cos(angle + spread) * 1450, y + Math.sin(angle + spread) * 1450]
      ]);
      ctx.fill();
    }
    ctx.fillStyle = '#fff2b3';
    for (const [x, y, size] of [[157, 701, 20], [950, 824, 24], [847, 1512, 21], [232, 1228, 13], [719, 1745, 26]]) {
      drawTwinkle(ctx, x, y, size);
    }
  }

  function drawMeteorScene(ctx) {
    tintScene(ctx, '#18134589', '#244d9c49', '#102d746d');
    sceneLight(ctx, 885, 760, 630, '#68b8ff', 0.59);
    sceneLight(ctx, 135, 1540, 540, '#b275ff', 0.46);
    for (let index = 0; index < 16; index++) {
      const x = 160 + (index * 197) % 1070;
      const y = 70 + (index * 223) % 1840;
      const length = 130 + (index * 59) % 230;
      const headX = x - length;
      const headY = y + length * 0.6;
      const trail = ctx.createLinearGradient(x, y, headX, headY);
      trail.addColorStop(0, '#92caff00');
      trail.addColorStop(0.66, '#77aaff75');
      trail.addColorStop(1, index % 3 === 0 ? '#f9c9ff' : '#e5f9ff');
      ctx.fillStyle = trail;
      tracePolygon(ctx, [[x, y], [headX + 7, headY + 4], [headX - 5, headY + 2], [headX + 2, headY - 6]]);
      ctx.fill();
      ctx.fillStyle = '#e5f9ff';
      if (index % 2 === 0) drawTwinkle(ctx, headX, headY, 8 + index % 5);
    }
    ctx.fillStyle = '#d6e8ff98';
    for (let index = 0; index < 30; index++) {
      drawTwinkle(ctx, (index * 199 + 34) % width, (index * 173 + 44) % height, 2 + index % 4);
    }
  }

  function drawSpellScene(ctx) {
    tintScene(ctx, '#45245c6b', '#78145738', '#36154f63');
    const x = 536;
    const y = 1130;
    sceneLight(ctx, x, y, 555, '#ed73f9', 0.46);
    sceneLight(ctx, 890, 757, 365, '#f397cf', 0.36);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.2);
    ctx.scale(1, 0.82);
    ctx.strokeStyle = '#ffd3faac';
    ctx.lineWidth = 4;
    for (const radius of [302, 330, 391]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([14, 22]);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 360, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffc1f268';
    const vertices = Array.from({length: 6}, (_, index) => {
      const angle = index * Math.PI / 3 - Math.PI / 2;
      return [Math.cos(angle) * 299, Math.sin(angle) * 299];
    });
    for (const start of [0, 1]) {
      tracePolygon(ctx, [vertices[start], vertices[start + 2], vertices[start + 4]]);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe4ff';
    for (const [starX, starY] of vertices) drawTwinkle(ctx, starX * 1.31, starY * 1.31, 20);
    ctx.restore();
    ctx.fillStyle = '#ffe3ffba';
    for (const [sparkX, sparkY] of [[130, 764], [889, 858], [986, 1208], [133, 1507], [908, 1519], [325, 1670]]) {
      drawTwinkle(ctx, sparkX, sparkY, 15);
    }
  }

  function drawThunderScene(ctx) {
    tintScene(ctx, '#14294e7a', '#1b7eaa45', '#111e4b77');
    sceneLight(ctx, 940, 800, 570, '#84e9ff', 0.65);
    sceneLight(ctx, 110, 1430, 540, '#8af6ff', 0.5);
    const left = [[48, 658], [238, 828], [117, 875], [311, 1085], [223, 1123], [399, 1383], [275, 1350], [434, 1610]];
    const right = [[1040, 680], [784, 859], [908, 898], [705, 1108], [859, 1053], [810, 1265], [1040, 1510]];
    ctx.lineJoin = 'bevel';
    for (const points of [left, right]) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      for (const [stroke, weight] of [['#3accff4d', 37], ['#62eeffa8', 17], ['#d3fbff', 6]]) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = weight;
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#b6fbffb8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(117, 875);
    ctx.lineTo(76, 1007);
    ctx.lineTo(10, 1074);
    ctx.moveTo(705, 1108);
    ctx.lineTo(591, 1188);
    ctx.lineTo(627, 1316);
    ctx.stroke();
  }

  function drawAuroraScene(ctx) {
    tintScene(ctx, '#15494f69', '#14866030', '#0a625c68');
    sceneLight(ctx, 264, 800, 590, '#52ffc5', 0.61);
    sceneLight(ctx, 886, 1420, 570, '#b5ff75', 0.4);
    const ribbon = ctx.createLinearGradient(0, 760, width, 1530);
    ribbon.addColorStop(0, '#4bffd000');
    ribbon.addColorStop(0.28, '#72ffcfb5');
    ribbon.addColorStop(0.62, '#baff9b9d');
    ribbon.addColorStop(1, '#b8ff6700');
    for (const offset of [0, 235, 475]) {
      ctx.beginPath();
      ctx.moveTo(-125, 1020 + offset);
      ctx.bezierCurveTo(250, 745 + offset, 560, 1270 + offset, 1225, 775 + offset);
      ctx.strokeStyle = '#5bf6a930';
      ctx.lineWidth = 63;
      ctx.stroke();
      ctx.strokeStyle = ribbon;
      ctx.lineWidth = 25;
      ctx.stroke();
      ctx.strokeStyle = '#ceffd177';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = '#edffcfb5';
    for (const [x, y, size] of [[200, 1004, 13], [320, 1227, 16], [803, 1127, 19], [932, 1355, 12], [538, 1530, 16]]) {
      drawTwinkle(ctx, x, y, size);
    }
  }

  function drawPrismScene(ctx) {
    tintScene(ctx, '#774c854d', '#6c69b132', '#b54b7169');
    sceneLight(ctx, 886, 1100, 590, '#ffa8de', 0.47);
    sceneLight(ctx, 187, 1350, 560, '#72d4ff', 0.49);
    for (const [x, y, color] of [[40, 650, '#82e9ff'], [392, 813, '#ffacdc'], [782, 978, '#f6e3a5'], [193, 1200, '#b59bff']]) {
      const beam = ctx.createLinearGradient(x + 10, y, x + 365, y + 440);
      beam.addColorStop(0, color + '00');
      beam.addColorStop(0.54, color + 'ad');
      beam.addColorStop(1, color + '05');
      ctx.fillStyle = beam;
      tracePolygon(ctx, [[x - 62, y], [x + 84, y - 62], [x + 474, y + 503], [x + 413, y + 547]]);
      ctx.fill();
      ctx.fillStyle = color + '84';
      tracePolygon(ctx, [[x - 60, y + 28], [x - 54, y + 22], [x + 451, y + 624]]);
      ctx.fill();
    }
    ctx.fillStyle = '#fff7ffdf';
    for (const [x, y, size] of [[283, 989, 33], [814, 847, 17], [603, 1280, 26], [937, 1538, 31], [310, 1638, 23]]) {
      drawTwinkle(ctx, x, y, size);
    }
  }

  const sceneDrawers = {
    impact: drawImpactScene, meteor: drawMeteorScene, spell: drawSpellScene,
    thunder: drawThunderScene, aurora: drawAuroraScene, prism: drawPrismScene
  };

  function drawScene(ctx, scene, blocks) {
    if (!scene) return;
    const overlay = document.createElement('canvas');
    overlay.width = width / 2;
    overlay.height = height / 2;
    const layer = overlay.getContext('2d');
    layer.scale(0.5, 0.5);
    sceneDrawers[scene](layer);

    // Dim the effect locally beneath each caption, with room for the light
    // to remain visible in the gaps and alongside the text.
    layer.globalCompositeOperation = 'destination-out';
    for (const {x, y, w, h} of blocks) {
      layer.save();
      layer.translate(x + w / 2, y + h / 2);
      layer.scale(w / 2 + 70, h / 2 + 39);
      const shade = layer.createRadialGradient(0, 0, 0, 0, 0, 1);
      shade.addColorStop(0, '#000000ed');
      shade.addColorStop(0.67, '#000000dc');
      shade.addColorStop(1, '#00000000');
      layer.fillStyle = shade;
      layer.fillRect(-1, -1, 2, 2);
      layer.restore();
    }
    ctx.drawImage(overlay, 0, 0, width, height);
  }

  function drawEffectAccents(ctx, {w, h}, rows, palette, finish, treatment, featured) {
    const {rays, stars, dots} = treatmentAccents[treatment];
    const leftMargin = Math.min(...rows.map(row => row.left));
    const rightMargin = w - Math.max(...rows.map(row => row.left + row.width));
    for (const rightSide of [false, true]) {
      const reach = Math.min(featured ? 94 : 74, (rightSide ? rightMargin : leftMargin) - 5);
      ctx.save();
      if (rightSide) {
        ctx.translate(w, h);
        ctx.rotate(Math.PI);
      }

      // Keep the tapered speed lines and stars in the margins of the lettering.
      const energy = ctx.createLinearGradient(0, 0, reach, 0);
      energy.addColorStop(0, palette.edge + 'ee');
      energy.addColorStop(0.45, palette.edge + '85');
      energy.addColorStop(1, palette.edge + '00');
      ctx.fillStyle = energy;
      ctx.beginPath();
      for (let index = 0; index < rays; index++) {
        const y = h * (0.14 + 0.62 * index / rays);
        const length = reach * (0.55 + (index % 3) * 0.2);
        ctx.moveTo(4 + (index % 2) * 4, y);
        ctx.lineTo(length, y + h * 0.13);
        ctx.lineTo(4 + (index % 2) * 4, y + (featured ? 4 : 3));
        ctx.closePath();
      }
      ctx.fill();

      ctx.fillStyle = palette.edge;
      ctx.globalAlpha = 0.54;
      for (let index = 0; index < dots; index++) {
        const x = 10 + index * 7;
        if (x + 3 > reach) break;
        const y = h - 10 - (index % 2) * 5;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 - index * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = featured ? 1 : 0.88;
      ctx.shadowColor = palette.edge;
      ctx.shadowBlur = featured ? 10 : 5;
      ctx.fillStyle = finish.rim;
      for (let index = 0; index < stars; index++) {
        const x = 13 + index * 15;
        const y = 10 + (index % 2) * h * 0.14;
        const radius = (featured ? 9 : 7) - index * 2;
        if (x + radius > reach) break;
        drawTwinkle(ctx, x, y, radius);
      }
      ctx.restore();
    }
  }

  function drawIcon(ctx, icon, x, y, size, palette, finish, badge) {
    const radius = size / 2 + 5;
    if (badge) {
      const material = ctx.createRadialGradient(x - radius / 3, y - radius / 3, 0, x, y, radius);
      material.addColorStop(0, palette.top);
      material.addColorStop(1, finish.iconBase);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = material;
      ctx.fill();
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = `${size}px ${emojiFont}`;
    ctx.fillStyle = palette.ink;
    ctx.fillText(icon, x, y);
  }

  function drawLettering(ctx, rows, x, size, palette, finish, featured) {
    const depth = size * (featured ? 0.045 : 0.03);
    ctx.lineJoin = 'round';
    ctx.shadowColor = palette.edge;
    ctx.shadowBlur = featured ? finish.blur * 0.8 : 0;
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = size * (featured ? 0.15 : 0.12);
    for (const {line, y} of rows) ctx.strokeText(line, x, y + depth);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = finish.outline;
    ctx.lineWidth = size * (featured ? 0.085 : 0.075);
    for (const {line, y} of rows) ctx.strokeText(line, x, y);

    for (const {line, y} of rows) {
      const ink = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
      ink.addColorStop(0, finish.textLight);
      ink.addColorStop(0.28, finish.textLight);
      ink.addColorStop(0.35, palette.ink);
      ink.addColorStop(0.67, palette.ink);
      ink.addColorStop(1, finish.textShade);
      ctx.fillStyle = ink;
      ctx.fillText(line, x, y);
    }
  }

  function drawRibbon(ctx, w, h, palette) {
    const center = h / 2;
    const edge = ctx.createLinearGradient(0, 0, 0, h);
    edge.addColorStop(0, palette.edge);
    edge.addColorStop(1, palette.bottom);
    ctx.fillStyle = edge;
    ctx.beginPath();
    ctx.moveTo(4, 19);
    ctx.lineTo(w - 4, 19);
    ctx.lineTo(w - 17, center);
    ctx.lineTo(w - 4, h - 19);
    ctx.lineTo(4, h - 19);
    ctx.lineTo(17, center);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.fillRect(20, 8, w - 40, h - 16);
    ctx.fillStyle = palette.edge;
    ctx.fillRect(20, 8, w - 40, 3);
    ctx.fillRect(20, h - 11, w - 40, 3);
    ctx.fillStyle = palette.edge + '66';
    ctx.fillRect(24, 13, w - 48, 2);
    ctx.fillRect(24, h - 15, w - 48, 2);
  }

  function drawSpeech(ctx, w, h, palette) {
    const lower = h - 7;
    ctx.beginPath();
    ctx.moveTo(42, 7);
    ctx.lineTo(w - 36, 7);
    ctx.quadraticCurveTo(w - 7, 7, w - 7, 36);
    ctx.lineTo(w - 7, lower - 26);
    ctx.quadraticCurveTo(w - 7, lower, w - 36, lower);
    ctx.lineTo(43, lower);
    ctx.quadraticCurveTo(22, lower, 16, lower - 17);
    ctx.lineTo(5, lower - 13);
    ctx.lineTo(16, lower - 34);
    ctx.lineTo(16, 34);
    ctx.quadraticCurveTo(16, 7, 42, 7);
    ctx.closePath();
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
  }

  function drawTicket(ctx, w, h, palette) {
    const top = 5;
    const bottom = h - 5;
    const left = 5;
    const right = w - 5;
    const center = h / 2;
    const notch = 11;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(right, top);
    ctx.lineTo(right, center - notch);
    ctx.arc(right, center, notch, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(right, bottom);
    ctx.lineTo(left, bottom);
    ctx.lineTo(left, center + notch);
    ctx.arc(left, center, notch, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 2;
    for (const x of [left + 18, right - 18]) {
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x, bottom - 6);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawMemo(ctx, w, h, palette) {
    const right = w - 12;
    const bottom = h - 5;
    const fold = 16;
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(right, 8);
    ctx.lineTo(right, bottom - fold);
    ctx.lineTo(right - fold, bottom);
    ctx.lineTo(12, bottom);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = palette.edge;
    ctx.beginPath();
    ctx.moveTo(right - fold, bottom);
    ctx.lineTo(right - fold, bottom - fold);
    ctx.lineTo(right, bottom - fold);
    ctx.fill();

    ctx.save();
    ctx.translate(29, 10);
    ctx.rotate(-0.22);
    ctx.fillStyle = palette.edge + 'e8';
    ctx.fillRect(-24, -5, 48, 11);
    ctx.fillStyle = palette.top + '66';
    for (let x = -20; x < 23; x += 7) ctx.fillRect(x, -5, 2, 11);
    ctx.restore();
  }

  function drawWash(ctx, w, h, color) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / 2, h / 2);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.12);
    shade.addColorStop(0, color + 'f5');
    shade.addColorStop(0.7, color + 'e9');
    shade.addColorStop(1, color + '00');
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function tracePolygon(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
  }

  function drawCutin(ctx, w, h, palette, finish) {
    tracePolygon(ctx, [[3, h - 5], [31, 4], [w - 3, 4], [w - 30, h - 5]]);
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.fill();
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = palette.edge + '66';
    tracePolygon(ctx, [[0, h - 13], [w, 4], [w, 11], [0, h - 7]]);
    ctx.fill();
    ctx.fillStyle = finish.rim;
    ctx.fillRect(26, 7, w - 50, 2);
    ctx.fillRect(20, h - 9, w - 45, 2);
    for (const [x, y] of [[26, h - 12], [w - 29, 12]]) drawTwinkle(ctx, x, y, 10);
  }

  function drawComic(ctx, w, h, palette) {
    const center = h / 2;
    tracePolygon(ctx, [
      [4, center - 4], [20, center - 12], [9, 6], [w * 0.19, 7], [w * 0.23, 2],
      [w * 0.69, 8], [w * 0.75, 3], [w - 9, 7], [w - 20, center - 7],
      [w - 4, center + 2], [w - 21, center + 12], [w - 10, h - 6],
      [w * 0.45, h - 5], [w * 0.41, h - 2], [10, h - 6], [23, center + 8]
    ]);
    ctx.fillStyle = palette.top;
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = palette.edge + '65';
    for (let index = 0; index < 12; index++) {
      const row = Math.floor(index / 4);
      const column = index % 4;
      const x = 18 + column * 6 + row * 2;
      const y = 9 + row * 6;
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.moveTo(w - x + 2.1, h - y);
      ctx.arc(w - x, h - y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPrism(ctx, w, h, palette, finish) {
    const rainbow = ctx.createLinearGradient(0, h, w, 0);
    rainbow.addColorStop(0, '#8fdbff');
    rainbow.addColorStop(0.23, '#bca2ff');
    rainbow.addColorStop(0.49, '#ff98d5');
    rainbow.addColorStop(0.73, '#a5f7ff');
    rainbow.addColorStop(1, '#eed2ff');
    tracePolygon(ctx, [[4, h / 2], [24, 4], [w - 19, 4], [w - 4, h / 2], [w - 23, h - 4], [23, h - 4]]);
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.fill();
    ctx.strokeStyle = rainbow;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.clip();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = rainbow;
    for (const x of [0, w * 0.2, w * 0.76, w * 0.9]) {
      tracePolygon(ctx, [[x + 80, 0], [x + 124, 0], [x + 24, h], [x, h]]);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = finish.rim;
    drawTwinkle(ctx, w - 32, 12, 10);
    drawTwinkle(ctx, 27, h - 12, 8);
  }

  function drawPixel(ctx, w, h, palette, finish) {
    tracePolygon(ctx, [
      [4, 14], [12, 14], [12, 5], [w - 12, 5], [w - 12, 14], [w - 4, 14],
      [w - 4, h - 14], [w - 12, h - 14], [w - 12, h - 5], [12, h - 5],
      [12, h - 14], [4, h - 14]
    ]);
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.fill();
    ctx.strokeStyle = palette.edge;
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = palette.edge + '42';
    for (let y = 11; y < h - 8; y += 6) ctx.fillRect(16, y, w - 32, 1);
    ctx.fillStyle = finish.rim;
    for (const [x, y] of [[19, 12], [w - 25, h - 16]]) {
      ctx.fillRect(x, y, 8, 3);
      ctx.fillRect(x + 3, y - 3, 3, 9);
    }
  }

  function drawMagic(ctx, w, h, palette, finish) {
    drawWash(ctx, w, h, palette.bottom);
    const radius = h * 0.33;
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = finish.rim;
    for (const x of [radius + 6, w - radius - 6]) {
      ctx.beginPath();
      ctx.arc(x, h / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, h / 2, radius * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      tracePolygon(ctx, [[x, h / 2 - radius], [x + radius, h / 2], [x, h / 2 + radius], [x - radius, h / 2]]);
      ctx.stroke();
      drawTwinkle(ctx, x, h / 2 - radius, 6);
      drawTwinkle(ctx, x, h / 2 + radius, 6);
    }
  }

  function drawBolt(ctx, w, h, palette, finish) {
    drawWash(ctx, w, h, palette.bottom);
    ctx.fillStyle = palette.edge;
    for (const side of [1, -1]) {
      const x = point => side === 1 ? point : w - point;
      const y = point => side === 1 ? point : h - point;
      tracePolygon(ctx, [[x(5), y(10)], [x(53), y(5)], [x(29), y(23)], [x(63), y(18)],
        [x(12), y(h * 0.78)], [x(31), y(27)], [x(14), y(30)]]);
      ctx.fill();
    }
    ctx.fillStyle = finish.rim;
    ctx.fillRect(63, 5, w * 0.34, 2);
    ctx.fillRect(w * 0.59, h - 8, w * 0.3, 2);
  }

  function drawBrush(ctx, w, h, palette, finish) {
    tracePolygon(ctx, [
      [6, h * 0.68], [22, h * 0.38], [11, h * 0.2], [w - 42, h * 0.16], [w - 8, h * 0.29],
      [w - 31, h * 0.41], [w - 5, h * 0.64], [w - 37, h * 0.88], [16, h * 0.91]
    ]);
    ctx.fillStyle = panelPaint(ctx, h, palette);
    ctx.fill();
    ctx.fillStyle = palette.edge + 'bb';
    for (const [x, y, length] of [[14, 8, 76], [34, 14, 40], [w - 103, h - 7, 95], [w - 67, h - 13, 42]]) {
      tracePolygon(ctx, [[x, y], [x + length, y - 2], [x + length - 16, y + 2], [x, y + 2]]);
      ctx.fill();
    }
    ctx.fillStyle = finish.rim;
    for (const [x, y] of [[11, 13], [27, 9], [45, 16], [w - 12, h - 10], [w - 21, h - 16]]) {
      ctx.fillRect(x, y, 3, 2);
    }
  }

  function drawOrbit(ctx, w, h, palette, finish) {
    drawWash(ctx, w, h, palette.bottom);
    const tail = ctx.createLinearGradient(0, 0, w, h);
    tail.addColorStop(0, '#eea9fc');
    tail.addColorStop(0.45, palette.edge + '25');
    tail.addColorStop(0.7, palette.edge + '88');
    tail.addColorStop(1, finish.rim);
    ctx.strokeStyle = tail;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(8, h * 0.56);
    ctx.bezierCurveTo(w * 0.23, -h * 0.19, w * 0.72, h * 0.19, w - 13, 8);
    ctx.moveTo(14, h - 8);
    ctx.bezierCurveTo(w * 0.31, h * 0.93, w * 0.78, h * 1.21, w - 10, h * 0.44);
    ctx.stroke();
    ctx.fillStyle = finish.rim;
    for (const [x, y, size] of [[17, h - 12, 9], [39, h - 8, 4], [w - 21, 12, 10], [w - 42, 19, 5]]) {
      drawTwinkle(ctx, x, y, size);
    }
  }

  const animeDrawers = {
    cutin: drawCutin, comic: drawComic, prism: drawPrism, pixel: drawPixel,
    magic: drawMagic, bolt: drawBolt, brush: drawBrush, orbit: drawOrbit
  };

  function drawTreatment(ctx, treatment, frame, block, palette, rows, size, pad, featured) {
    const {w, h} = block;
    switch (treatment) {
      case 'sign':
        drawFrame(ctx, frame, block, palette, featured);
        break;
      case 'ribbon':
        drawRibbon(ctx, w, h, palette);
        break;
      case 'speech':
        drawSpeech(ctx, w, h, palette);
        break;
      case 'ticket':
        drawTicket(ctx, w, h, palette);
        break;
      case 'memo':
        drawMemo(ctx, w, h, palette);
        break;
      case 'marker': {
        const stripe = size;
        ctx.strokeStyle = palette.edge;
        ctx.lineWidth = featured ? 4 : 2;
        for (const {left, width, y} of rows) {
          const paint = ctx.createLinearGradient(0, y - stripe / 2, 0, y + stripe / 2);
          paint.addColorStop(0, palette.top);
          paint.addColorStop(0.42, palette.middle);
          paint.addColorStop(1, palette.bottom);
          ctx.fillStyle = paint;
          ctx.beginPath();
          ctx.roundRect(left - 8, y - stripe / 2, width + 16, stripe, 7);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'rail':
        drawWash(ctx, w, h, palette.bottom);
        ctx.fillStyle = palette.edge;
        ctx.fillRect(pad - 13, h * 0.19, featured ? 7 : 5, h * 0.62);
        ctx.fillStyle = palette.edge + '66';
        ctx.fillRect(pad - 18, h * 0.29, 2, h * 0.42);
        break;
      case 'direct':
        drawWash(ctx, w, h, palette.bottom);
        break;
      case 'finder':
        drawWash(ctx, w, h, palette.bottom);
        ctx.strokeStyle = palette.edge;
        ctx.lineWidth = featured ? 5 : 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (const [x, dx] of [[10, 1], [w - 10, -1]]) {
          for (const [y, dy] of [[9, 1], [h - 9, -1]]) {
            ctx.moveTo(x + dx * 19, y);
            ctx.lineTo(x, y);
            ctx.lineTo(x, y + dy * 12);
          }
        }
        ctx.stroke();
        break;
      case 'underline':
        drawWash(ctx, w, h, palette.bottom);
        ctx.strokeStyle = palette.edge;
        ctx.lineWidth = featured ? 5 : 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (const {left, width, y} of rows) {
          const baseline = Math.min(y + size * 0.52, h - 5);
          ctx.moveTo(left, baseline);
          ctx.quadraticCurveTo(left + width * 0.52, baseline + 3, left + width, baseline - 2);
        }
        ctx.stroke();
        break;
    }
  }

  function drawBlock(ctx, design, block, treatment) {
    const {x, y, w, h, icon, endIcon, title = false, tilt = 0, edge} = block;
    const thanks = block.key === thanksBlock.key;
    const box = block.key === 'box';
    const featured = title || thanks || box;
    const colors = box ? design.box : featured ? design.title : design.palette;
    const anime = animeTreatments[treatment];
    const palette = anime?.palette ?? (edge ? {...colors, edge} : colors);
    const finish = anime ? {...finishes[design.frame], ...anime.finish} : finishes[design.frame];
    const lines = title ? [titleText] : block.lines;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(tilt * Math.PI / 180);
    ctx.translate(-w / 2, -h / 2);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();

    const iconSize = thanks ? 34 : title ? Math.min(60, h * 0.43) : box ? 46 : 41;
    const pad = thanks ? 26 : design.frame === 'sticker' ? 42 : 34;
    const align = block.align ?? design.align;
    const iconOnRight = align === 'right' && !endIcon;
    const iconGap = thanks ? 10 : 14;
    const iconLane = iconSize + iconGap;
    const left = pad + (iconOnRight ? 0 : iconLane);
    const right = w - pad - (iconOnRight || endIcon ? iconLane : 0);
    const textX = align === 'left' ? left : align === 'right' ? right : (left + right) / 2;
    ctx.textBaseline = 'middle';

    const weight = featured ? 900 : 700;
    ctx.font = `${weight} ${block.size}px ${design.font}`;
    const maxWidth = Math.max(...lines.map(line => ctx.measureText(line).width));
    const verticalPadding = Math.min(27, h * 0.15);
    const size = Math.floor(Math.min(block.size, block.size * (right - left - 5) / maxWidth, (h - verticalPadding) / (lines.length * 1.08)));
    const font = `${weight} ${size}px ${design.font}`;
    ctx.font = font;
    const rows = lines.map((line, index) => {
      const width = ctx.measureText(line).width;
      const inset = align === 'left' ? 0 : align === 'right' ? width : width / 2;
      const y = h / 2 + (index - (lines.length - 1) / 2) * size * 1.08;
      return {line, y, width, left: textX - inset};
    });
    if (anime) {
      ctx.save();
      animeDrawers[treatment](ctx, w, h, palette, finish);
      ctx.restore();
    } else {
      drawTreatment(ctx, treatment, design.frame, block, palette, rows, size, pad, featured);
      drawEffectAccents(ctx, block, rows, palette, finish, treatment, featured);
    }

    const badge = treatment === 'sign';
    const firstGlyph = Math.min(...rows.map(row => row.left));
    const startIconX = pad + iconSize / 2;
    const endIconX = w - startIconX;
    const leftIconX = enclosedTreatments.includes(treatment)
      ? startIconX
      : Math.max(startIconX, firstGlyph - iconGap - iconSize / 2);
    drawIcon(ctx, icon, iconOnRight ? endIconX : leftIconX, h / 2, iconSize, palette, finish, badge);
    if (endIcon) drawIcon(ctx, endIcon, endIconX, h / 2, iconSize, palette, finish, badge);
    ctx.font = font;
    ctx.textAlign = align;
    drawLettering(ctx, rows, textX, size, palette, finish, featured);
    ctx.restore();
  }

  const hasRadioBackground = number => designs.has(Number(number));

  async function createRadioBackground(number, receiveOnShown, fixed, preset, captionIndex) {
    const id = Number(number);
    const design = designs.get(id);
    if (!design) throw new Error('Radio background unavailable');
    const requested = preset ? decodePreset(preset, design.blocks) : null;
    if (preset && (!requested || !storedPresetTime(presetPrefix(id) + preset))) {
      throw new Error('Saved combination unavailable');
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) throw new Error('Canvas unavailable');
    const image = await loadArtwork(id);
    ctx.drawImage(image, 0, 0, width, height);
    const lastShown = shownRenders.get(id);
    const previous = lastShown?.choices;
    const isReroll = Boolean(!requested && fixed && previous);
    const isSingleReroll = isReroll && captionIndex !== undefined;
    const scene = requested ? requested.scene : isSingleReroll ? lastShown.scene : chooseDifferent(sceneLabels, lastShown?.scene);
    const layout = requested ? requested.layout : isSingleReroll ? lastShown.layout : chooseDifferent(layouts, lastShown?.layout);
    const blocks = placeCaptions(design.blocks, layout);
    drawScene(ctx, scene, blocks);
    const locked = isReroll ? previous.map((choice, index) => fixed[index] ? choice : null)
      : restoreLocks(id, design.blocks);
    let reserved = locked;
    if (requested) {
      reserved = requested.choices.map((choice, index) => choice ?? locked[index]);
    } else if (isSingleReroll) {
      reserved = previous.map((choice, index) => index === captionIndex ? locked[index] : choice);
    }
    const choices = chooseTreatments(reserved, previous);
    for (const [index, block] of blocks.entries()) drawBlock(ctx, design, block, choices[index]);

    const png = await new Promise((resolve, reject) => {
      frameRadioCanvas(canvas, .16).toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png');
    });
    if (receiveOnShown) {
      const signature = encodePreset(design.blocks, choices, scene, layout);
      receiveOnShown(
        () => shownRenders.set(id, {choices, scene, layout}),
        design.blocks.map((block, index) => ({
          text: block.title ? titleText : block.lines.join(''),
          treatment: treatmentLabels[choices[index]],
          fixed: locked[index] === choices[index]
        })),
        (index, locked) => saveLock(id, design.blocks[index], locked ? choices[index] : null),
        {
          id: signature,
          sceneLabel: sceneLabels.get(scene) ?? '元の背景',
          layoutLabel: layouts.get(layout).label,
          list: () => savedPresets(id, design.blocks),
          save: name => savePreset(id, signature, name),
          rename: (saved, name) => renamePreset(id, saved, name),
          remove: saved => deletePreset(id, saved)
        }
      );
    }
    return URL.createObjectURL(png);
  }

  return {hasRadioBackground, createRadioBackground};
})();
