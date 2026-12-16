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

  function mainHalf(side) {
    return threadRoute(Array.from({length: 8}, (_, index) => {
      const x = (index + .5) * 12 * side;
      const span = 132 * Math.sqrt(1 - (x / 104) ** 2);
      const direction = index % 2 ? -1 : 1;
      return [[x, span * direction], [x, -span * direction]];
    }));
  }

  const leftMains = mainHalf(-1);
  const rightMains = mainHalf(1);
  const crosses = threadRoute(Array.from({length: 19}, (_, index) => {
    const y = (index - 9) * 13;
    const span = 104 * Math.sqrt(1 - (y / 132) ** 2);
    const direction = index % 2 ? -1 : 1;
    return [[-span * direction, y], [span * direction, y]];
  }));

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
    ['Measure and cut', 'Measure two continuous lengths from the set. Gold is for the mains and teal is for the crosses.'],
    ['Mount the racket', 'Centre the frame on the machine, then bring the side supports into gentle contact.'],
    ['String the mains', 'Start in the centre. The two ends of the same gold string alternate through top and bottom grommets as they work outward.'],
    ['Weave the crosses', 'One teal string runs left and right through the side grommets, weaving over and under the mains from head to throat.'],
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

    function pointOnStrand(point, fraction, angle, radius, startTime) {
      const move = smooth(clamp((progress - startTime) / .088));
      const [x, y] = racketPoint(point.x, point.y);
      const bow = Math.sin(move * Math.PI) * Math.sin(fraction * Math.PI);
      return [
        mix(546 + radius * Math.cos(angle), x, move),
        mix(228 + radius * Math.sin(angle), y, move) - bow * 45
      ];
    }

    function mainsHalf(route, side) {
      return route.map((point, index) => {
        const fraction = index / (route.length - 1);
        return pointOnStrand(point, fraction, -Math.PI / 2 + side * fraction * Math.PI * 4.5,
          72 + side * 10 * fraction, .27 + point.pass * .026 + (side > 0 ? .012 : 0));
      });
    }

    function strokeStrand(points, colour) {
      context.beginPath();
      context.moveTo(...points[0]);
      for (const point of points.slice(1)) context.lineTo(...point);
      context.strokeStyle = colour;
      context.lineWidth = 2.2;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.stroke();
    }

    const mainLeft = mainsHalf(leftMains, -1);
    const mainRight = mainsHalf(rightMains, 1);
    const centreBridge = pointOnStrand({x: 0, y: 146}, 0, -Math.PI / 2, 72, .27);
    strokeStrand([...mainLeft.reverse(), centreBridge, ...mainRight], '#ffe9ac');
    strokeStrand(crosses.map((point, index) => {
      const fraction = index / (crosses.length - 1);
      return pointOnStrand(point, fraction, fraction * Math.PI * 9 - Math.PI / 2,
        mix(57, 27, fraction), .59 + point.pass * .016);
    }), '#a9e3dc');

    // Show the main above the cross at alternating intersections once seated.
    for (let row = 0; row < 19; row++) {
      if (progress < .678 + (row + 1) * .016) break;
      const y = (row - 9) * 13;
      const span = 104 * Math.sqrt(1 - (y / 132) ** 2);
      for (let column = row % 2; column < 16; column += 2) {
        const x = (column - 7.5) * 12;
        if (Math.abs(x) < span - 2) {
          strokeStrand([racketPoint(x, y - 2), racketPoint(x, y + 2)], '#ffe9ac');
        }
      }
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
