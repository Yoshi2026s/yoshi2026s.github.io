// The text and artwork are loaded only when a listener story is opened.
const radioReading = (() => {
  const palettes = [
    ['#17153c','#cabfff'], ['#381619','#ffc66e'], ['#481c3c','#ffbdda'],
    ['#092631','#7eedeb'], ['#2e1b15','#ffda87'], ['#091d49','#83e6ff'],
    ['#082b46','#9beeff'], ['#063547','#9dffe4'], ['#23143f','#fbb1ff'],
    ['#0d302b','#d7f499'], ['#3c211b','#ffd591'], ['#361932','#ffba83']
  ];

  function photo(src) {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
  }

  function wrap(ctx, text) {
    const lines = [];
    let line = '';
    for (const ch of text) {
      if (line && ctx.measureText(line + ch).width > 840 && !'。、！？）」』…っゃゅょー'.includes(ch)) {
        const split = /[「『（]$/.test(line) ? line.length - 1 : line.length;
        lines.push(line.slice(0, split));
        line = line.slice(split);
      }
      line += ch;
    }
    if (line) lines.push(line);
    return lines;
  }

  // Both panels use the same scene. Only the three marked objects change.
  function differences(ctx, scene, variant) {
    for (const side of [0, 1]) {
      ctx.save();
      ctx.translate(102 + side * 452, 580);
      ctx.beginPath();
      ctx.roundRect(0, 0, 424, 360, 20);
      ctx.clip();
      ctx.drawImage(scene, 0, 0, 424, 424);
      ctx.fillStyle = '#07163155';
      ctx.fillRect(0, 0, 424, 360);
      ctx.fillStyle = '#fff6da';
      ctx.strokeStyle = '#24183c';
      ctx.lineWidth = 6;
      const count = 3 - side;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.arc(47 + 59 * i, 46, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = side ? '#8df6ff' : '#ffb7c8';
      ctx.beginPath();
      ctx.moveTo(270, 270);
      ctx.lineTo(338, 114);
      ctx.lineTo(406, 270);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6da';
      ctx.font = 'bold 82px sans-serif';
      ctx.strokeText(side ? variant[1] : variant[0], 60, 294);
      ctx.fillText(side ? variant[1] : variant[0], 60, 294);
      ctx.restore();
    }
  }

  async function render(number, name, thumbnail) {
    const id = Number(number);
    const {readings} = await import('./radio-readings.js?v=1');
    const [genre, title, body, answer, theme, variant] = readings[id];
    const [scene, portrait] = await Promise.all([
      photo('./reading-art/' + theme + '.webp'), photo(thumbnail)
    ]);
    const [ink, accent] = palettes[theme < 12 ? theme : [0,9,1,7,5,4,8,5,9,3,1,2][theme - 12]];
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d', {alpha:false});
    const font = (weight, size) => {
      ctx.font = weight + ' ' + size + 'px "Yu Gothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
    };
    let size = 52;
    let lines;
    do {
      font(600, size);
      lines = wrap(ctx, body);
      if (lines.length * size * 1.45 <= (variant ? 160 : 620) &&
          lines.every(line => ctx.measureText(line).width <= 900)) break;
      size--;
    } while (size >= 36);
    if (size < 36) throw Error('Reading exceeds safe area');
    const bottom = variant ? 989 : 450 + Math.ceil(lines.length * size * 1.45);
    ctx.drawImage(scene, 0, 0, 1080, 1080);
    ctx.drawImage(scene, 0, 840, 1080, 1080);
    const fade = ctx.createLinearGradient(0, 0, 0, 1320);
    fade.addColorStop(0, ink + '55');
    fade.addColorStop(.32, ink + 'db');
    fade.addColorStop(840 / 1320, ink);
    fade.addColorStop(.88, ink + 'd9');
    fade.addColorStop(1, ink + '00');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 1080, 1320);
    // Keep the whole story together, including the two puzzle panels.
    const scale = .86;
    ctx.translate(540 * (1 - scale), 890 - (141 + bottom) * scale / 2);
    ctx.scale(scale, scale);
    ctx.save();
    ctx.beginPath();
    ctx.arc(161, 238, 94, 0, 2*Math.PI);
    ctx.clip();
    ctx.drawImage(portrait, 67, 144, 188, 188);
    ctx.restore();
    ctx.lineWidth = 6;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.fillStyle = accent;
    font(700, 37);
    ctx.fillText(genre + '　／　' + name, 291, 209, 700);
    ctx.fillStyle = '#fff';
    font(900, 68);
    ctx.fillText(title, 288, 303, 712);
    font(600, size);
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.roundRect(56, 362, 968, bottom-362, 38);
    ctx.fill();
    ctx.fillStyle = ink;
    lines.forEach((line, i) => ctx.fillText(line, 98, 402 + size + i * size * 1.45));
    if (variant) differences(ctx, scene, variant);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw Error('PNG unavailable');
    return {url: URL.createObjectURL(blob), answer, text: [name, genre, title, body].join('。')};
  }
  return {render};
})();
