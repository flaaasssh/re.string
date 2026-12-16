(() => {
  const scene = document.getElementById('string-coil');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const width = 740;
  const height = 440;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, amount) => a + (b - a) * amount;
  const smooth = value => value * value * (3 - 2 * value);

  const samplesPerPass = 36;

  function threadRoute(passes) {
    const points = [];
    for (let index = 0; index < passes.length; index++) {
      const [a, b] = passes[index];
      if (index) {
        const [, previous] = passes[index - 1];
        // The turn runs outside the grommets before entering the next hole.
        for (let step = 1; step <= 8; step++) {
          const u = step / 8;
          const bulge = 1 + .13 * Math.sin(Math.PI * u);
          points.push({x: mix(previous[0], a[0], u) * bulge,
            y: mix(previous[1], a[1], u) * bulge, pass: index - 1 + u});
        }
      }
      for (let step = 0; step <= samplesPerPass; step++) {
        const u = step / samplesPerPass;
        points.push({x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), pass: index + u});
      }
    }
    return points;
  }

  const mains = threadRoute(Array.from({length: 16}, (_, index) => {
    const x = (index - 7.5) * 12;
    const span = 132 * Math.sqrt(1 - (x / 104) ** 2);
    const direction = index % 2 ? 1 : -1;
    return [[x, span * direction], [x, -span * direction]];
  }));
  const crosses = threadRoute(Array.from({length: 19}, (_, index) => {
    const y = (index - 9) * 13;
    const span = 104 * Math.sqrt(1 - (y / 132) ** 2);
    const direction = index % 2 ? -1 : 1;
    return [[span * direction, y], [-span * direction, y]];
  }));
  const route = [
    ...mains,
    {x: 104, y: -102}, {x: 121, y: -81}, {x: 113, y: -68},
    ...crosses
  ].map(point => racketPoint(point.x, point.y));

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
    ['One continuous string', 'Follow the free end as it feeds from the coil and through the frame.'],
    ['Thread the mains', 'The same strand passes up and down through successive grommets.'],
    ['Turn into the crosses', 'Follow the strand as it turns around the outside of the frame.'],
    ['Weave the crosses', 'The free end moves side to side, row by row, from the head to the throat.'],
    ['Finish the racket', 'The entire string bed is now connected by one strand.']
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
    const step = progress < .17 ? 0 : progress < .515 ? 1 : progress < .54 ? 2 : progress < .99 ? 3 : 4;
    if (stepTitle.textContent !== captions[step][0]) {
      stepTitle.textContent = captions[step][0];
      stepDetail.textContent = captions[step][1];
    }

    packet(1 - .55 * smooth(clamp((progress - .08) / .15)));
    drawMount(smooth(clamp((progress - .14) / .12)) * (1 - smooth(clamp((progress - .98) / .02))));
    drawRacket();

    const travel = clamp((progress - .17) / .82);
    const position = travel * (route.length - 1);
    const index = Math.floor(position);
    const [x, y] = route[index];
    const [nextX, nextY] = route[Math.min(index + 1, route.length - 1)];
    const lead = smooth(clamp((progress - .08) / .09));
    const coilStart = [546, 148];
    const tip = [mix(coilStart[0], mix(x, nextX, position - index), lead),
      mix(coilStart[1], mix(y, nextY, position - index), lead)];

    // A single stroke joins the installed path, the moving end and the remaining coil.
    context.beginPath();
    if (lead === 1) {
      context.moveTo(...route[0]);
      for (let point = 1; point <= index; point++) context.lineTo(...route[point]);
      context.lineTo(...tip);
    } else {
      context.moveTo(...tip);
    }
    if (travel < 1) {
      const loose = smooth(clamp((1 - travel) / .08));
      const join = [mix(tip[0], coilStart[0], loose), mix(tip[1], coilStart[1], loose)];
      context.quadraticCurveTo(mix(tip[0], join[0], .55), Math.min(tip[1], join[1]) - 24 * loose, ...join);
      const samples = Math.ceil(280 * (1 - travel));
      for (let point = 1; point <= samples; point++) {
        const fraction = point / 280;
        const angle = -Math.PI / 2 + fraction * Math.PI * 12;
        const radius = mix(80, 27, fraction);
        context.lineTo(mix(tip[0], 546 + radius * Math.cos(angle), loose),
          mix(tip[1], 228 + radius * Math.sin(angle), loose));
      }
    }
    context.strokeStyle = '#ffe9ac';
    context.lineWidth = 2.4;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke();
    if (travel < 1 && lead > 0) {
      context.fillStyle = '#fff8dc';
      context.beginPath();
      context.arc(...tip, 3.6, 0, Math.PI * 2);
      context.fill();
    }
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
