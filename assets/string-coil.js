(() => {
  const scene = document.getElementById('string-coil');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const width = 740;
  const height = 440;
  const segments = 42;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const strings = [];
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, amount) => a + (b - a) * amount;
  const smooth = value => value * value * (3 - 2 * value);

  // Mains alternate about the centre, then crosses advance from head to throat.
  for (let i = 0; i < 16; i++) {
    const x = (Math.floor(i / 2) + .5) * 12 * (i % 2 === 0 ? -1 : 1);
    const span = 132 * Math.sqrt(1 - (x / 104) ** 2);
    strings.push([x, -span, x, span]);
  }
  for (let i = -9; i <= 9; i++) {
    const y = i * 13;
    const span = 104 * Math.sqrt(1 - (y / 132) ** 2);
    strings.push([-span, y, span, y]);
  }

  function racketPoint(x, y) {
    const angle = .39;
    return [231 + x * Math.cos(angle) - y * Math.sin(angle),
      185 + x * Math.sin(angle) + y * Math.cos(angle)];
  }

  function drawRacket() {
    context.save();
    context.translate(231, 185);
    context.rotate(.39);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = '#111b19';
    context.lineWidth = 18;
    context.beginPath();
    context.ellipse(0, 0, 111, 139, 0, 0, 2 * Math.PI);
    context.stroke();
    context.strokeStyle = '#879c91';
    context.lineWidth = 3;
    context.stroke();
    context.beginPath();
    context.moveTo(-49, 123);
    context.lineTo(0, 182);
    context.lineTo(49, 123);
    context.strokeStyle = '#192822';
    context.lineWidth = 16;
    context.stroke();
    context.beginPath();
    context.moveTo(0, 182);
    context.lineTo(0, 244);
    context.strokeStyle = '#17201d';
    context.lineWidth = 24;
    context.stroke();
    context.strokeStyle = '#afbbb0';
    context.lineWidth = 2;
    for (let y = 186; y <= 246; y += 8) {
      context.beginPath();
      context.moveTo(-9, y);
      context.lineTo(9, y + 4);
      context.stroke();
    }
    context.restore();
  }

  function packet(opacity) {
    context.save();
    context.globalAlpha = opacity;
    context.fillStyle = '#17231f';
    context.strokeStyle = '#a8b9aa';
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(421, 43, 250, 338, 14);
    context.fill();
    context.stroke();
    context.fillStyle = '#e8eee3';
    context.font = 'bold 29px system-ui';
    context.fillText('re.string', 445, 87);
    context.fillStyle = '#b4c3b6';
    context.font = '13px system-ui';
    context.fillText('TENNIS STRING · SINGLE SET', 445, 107);
    context.fillStyle = '#263931';
    context.beginPath();
    context.roundRect(438, 123, 216, 211, 8);
    context.fill();
    context.strokeStyle = '#536c5d';
    context.stroke();
    context.strokeStyle = '#65786b';
    context.beginPath();
    context.moveTo(435, 359);
    context.lineTo(657, 359);
    context.stroke();
    context.restore();
  }

  function drawMount(opacity) {
    context.save();
    context.globalAlpha = opacity;
    context.translate(231, 185);
    context.rotate(.39);
    context.strokeStyle = '#82948a';
    context.fillStyle = '#24332e';
    context.lineWidth = 6;
    context.beginPath();
    context.roundRect(-135, -158, 270, 316, 28);
    context.fill();
    context.stroke();
    for (const [x, y] of [[0, -148], [0, 148], [-106, -84], [106, -84], [-106, 84], [106, 84]]) {
      context.fillStyle = '#b5c2b8';
      context.fillRect(x - 12, y - 6, 24, 12);
    }
    context.restore();
  }

  const captions = [
    ['Measure and cut', 'Cut separate lengths for the mains and crosses from the same set. Check the measurements for your frame.'],
    ['Mount the racket', 'Centre the frame on the machine, then bring the side supports into gentle contact.'],
    ['String the mains', 'Start with the centre pair and alternate sides. Tension and clamp each main, follow the skip holes, then tie off both ends.'],
    ['Weave the crosses', 'Work from head to throat. Alternate the over-under weave on each row, tension and clamp, then tie off the final cross.'],
    ['Finish the racket', 'Trim the tails, release the clamps, unmount the frame and straighten the strings.']
  ];
  const stepTitle = scene.querySelector('[data-coil-step]');
  const stepDetail = scene.querySelector('[data-coil-detail]');

  function draw(progress) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const renderWidth = Math.round(canvas.clientWidth * ratio);
    if (!renderWidth) return;
    if (canvas.width !== renderWidth) {
      canvas.width = renderWidth;
      canvas.height = Math.round(renderWidth * height / width);
    }
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.clearRect(0, 0, width, height);
    const step = progress < .14 ? 0 : progress < .27 ? 1 : progress < .59 ? 2 : progress < .99 ? 3 : 4;
    if (stepTitle.textContent !== captions[step][0]) {
      stepTitle.textContent = captions[step][0];
      stepDetail.textContent = captions[step][1];
    }

    packet(1 - .55 * smooth(clamp((progress - .08) / .15)));
    drawMount(smooth(clamp((progress - .14) / .12)) * (1 - smooth(clamp((progress - .98) / .02))));
    drawRacket();

    strings.forEach(([x1, y1, x2, y2], index) => {
      const main = index < 16;
      const position = main ? index : index - 16;
      const count = main ? 16 : 19;
      const startTime = main ? .27 : .59;
      const duration = main ? .26 : .35;
      const move = smooth(clamp((progress - startTime - position * duration / count) / .065));
      context.strokeStyle = main ? '#ffe9ac' : '#a9e3dc';
      context.lineWidth = 1.65;
      context.beginPath();
      for (let sample = 0; sample <= segments; sample++) {
        const point = sample / segments;
        const [x, y] = racketPoint(mix(x1, x2, point), mix(y1, y2, point));
        const fraction = (position + point) / count;
        const separate = smooth(clamp(progress / .13));
        const angle = fraction * Math.PI * 9 - Math.PI / 2 + (main ? 0 : Math.PI * 9 * (1 - separate));
        const radius = mix(main ? 82 : 58, main ? 61 : 33, fraction);
        const sweep = Math.sin(move * Math.PI) * Math.sin(point * Math.PI);
        const newX = mix(546 + radius * Math.cos(angle), x, move) - sweep * 18;
        const newY = mix(228 + radius * Math.sin(angle), y, move) - sweep * 60;
        if (sample === 0) context.moveTo(newX, newY);
        else context.lineTo(newX, newY);
      }
      context.stroke();
    });
  }

  const stage = scene.querySelector('.coil-stage');
  let scheduled = false;
  function update() {
    scheduled = false;
    const travel = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const progress = clamp((top - scene.getBoundingClientRect().top) / travel);
    draw(reducedMotion.matches ? 1 : progress);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  addEventListener('scroll', schedule, {passive: true});
  new ResizeObserver(schedule).observe(stage);
  reducedMotion.addEventListener('change', schedule);
  schedule();
})();
