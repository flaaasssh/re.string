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

  for (let i = -7; i <= 7; i++) {
    const x = i * 12;
    const span = 132 * Math.sqrt(1 - (x / 104) ** 2);
    strings.push([x, -span, x, span]);
  }
  for (let i = -8; i <= 8; i++) {
    const y = i * 14;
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
    packet(smooth(clamp((progress - .11) / .47)));
    drawRacket();

    strings.forEach(([x1, y1, x2, y2], index) => {
      const move = smooth(clamp((progress - .035 - index * .009) / .67));
      context.strokeStyle = index % 3 === 0 ? '#f5d687' : '#ffe9ac';
      context.lineWidth = 1.65;
      context.beginPath();
      for (let step = 0; step <= segments; step++) {
        const point = step / segments;
        const [x, y] = racketPoint(mix(x1, x2, point), mix(y1, y2, point));
        const fraction = (index + point) / strings.length;
        const angle = fraction * Math.PI * 18 - Math.PI / 2;
        const radius = mix(85, 30, fraction);
        const sweep = Math.sin(move * Math.PI) * Math.sin(point * Math.PI);
        const newX = mix(x, 546 + radius * Math.cos(angle), move) + sweep * 21;
        const newY = mix(y, 228 + radius * Math.sin(angle), move) - sweep * 65;
        if (step === 0) context.moveTo(newX, newY);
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
