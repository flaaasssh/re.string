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

  const mains = threadRoute(Array.from({length: 18}, (_, index) => {
    const x = (index - 8.5) * 10.8;
    const span = 132 * Math.sqrt(1 - (x / 104) ** 2);
    const direction = index % 2 ? 1 : -1;
    return [[x, span * direction], [x, -span * direction]];
  }));
  const crosses = threadRoute(Array.from({length: 20}, (_, index) => {
    const y = (index - 9.5) * 12.3;
    const span = 104 * Math.sqrt(1 - (y / 132) ** 2);
    const direction = index % 2 ? -1 : 1;
    return [[span * direction, y], [-span * direction, y]];
  }));
  const route = [
    ...mains,
    {x: 104, y: -102}, {x: 121, y: -81}, {x: 113, y: -68},
    ...crosses.map(point => ({...point, z: 1.6 + 1.2 * Math.cos(Math.PI * ((point.x + 91.8) / 10.8 + Math.floor(point.pass)))}))
  ];

  const photo = new Image();
  const officialImage = 'https://cdn-mdb.head.com/CDN3/D/231105/3/683x911/gravity-pro-2025.webp';
  const frameOutline = new Path2D(
    'M342 69 C429 69 497 150 497 250 C497 328 456 387 414 439 ' +
    'C388 480 363 542 359 609 L365 792 Q365 812 372 827 Q373 842 354 842 ' +
    'L331 842 Q314 842 317 826 Q324 808 323 790 L325 613 ' +
    'C321 553 296 489 269 444 C219 385 186 327 186 250 ' +
    'C186 151 254 69 342 69 Z ' +
    'M342 87 C420 87 482 157 482 250 C482 325 446 384 404 425 ' +
    'C381 442 360 445 342 445 C319 445 299 439 279 425 ' +
    'C232 380 201 324 201 250 C201 156 263 87 342 87 Z ' +
    'M290 451 C318 465 366 465 394 451 C371 501 352 551 349 592 ' +
    'Q342 601 335 593 C328 544 311 492 290 451 Z'
  );
  let yaw = -.24;
  const roll = .29;
  const left = 251;
  const top = 142;
  const photoScale = .51;
  const photoCentreX = 342;
  const photoCentreY = 266;

  function project(x, y, depth = 0) {
    const horizontal = (x * Math.cos(yaw) + depth * Math.sin(yaw)) * .69;
    const vertical = y * .71;
    return [left + horizontal * Math.cos(roll) - vertical * Math.sin(roll),
      top + horizontal * Math.sin(roll) + vertical * Math.cos(roll)];
  }

  function frameLine(points, depth, width, colour) {
    context.beginPath();
    for (const [index, point] of points.entries()) {
      const [x, y] = project(...point, depth);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.lineWidth = width;
    context.strokeStyle = colour;
    context.stroke();
  }

  function polygon(points, fill) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }

  function drawRacket() {
    if (!photo.complete || !photo.naturalWidth) return;
    context.save();
    context.translate(left, top);
    context.rotate(roll);
    context.scale(photoScale * Math.cos(yaw), photoScale);
    context.translate(-photoCentreX, -photoCentreY);
    // Keep the photo's frame and grip. The live string path fills the open hoop.
    context.clip(frameOutline, 'evenodd');
    context.drawImage(photo, 0, 0, 683, 911);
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
    context.globalAlpha = opacity * .72;
    const rail = [[-142, -154], [142, -154], [142, 156], [-142, 156], [-142, -154]];
    frameLine(rail, -23, 5, '#73808a');
    for (const [x, y] of [[0, -148], [0, 148], [-106, -84], [106, -84], [-106, 84], [106, 84]]) {
      polygon([project(x - 12, y - 6, -3), project(x + 12, y - 6, -3),
        project(x + 12, y + 6, -3), project(x - 12, y + 6, -3)], '#a4a8b3');
    }
    context.restore();
  }

  const captions = [
    ['One continuous string', 'Follow the free end as it feeds from the coil and through the frame.'],
    ['Thread the mains', 'Feed through a grommet, pull tension, then clamp before starting the next main.'],
    ['Turn into the crosses', 'Follow the strand as it turns around the outside of the frame.'],
    ['Weave the crosses', 'Weave across the mains, pull tension and clamp. Reverse the weave on the next row.'],
    ['Finish the racket', 'The string bed is complete. In the video, the stringer ties off, trims the tail and releases the frame.']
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

    yaw = mix(-.30, .17, smooth(progress));
    const projectedRoute = route.map(point => project(point.x, point.y, point.z ?? 1).slice(0, 2));

    packet(1 - .55 * smooth(clamp((progress - .08) / .15)));
    drawMount(smooth(clamp((progress - .14) / .12)) * (1 - smooth(clamp((progress - .98) / .02))));
    drawRacket();

    const travel = clamp((progress - .17) / .82);
    const position = travel * (route.length - 1);
    const index = Math.floor(position);
    const [x, y] = projectedRoute[index];
    const [nextX, nextY] = projectedRoute[Math.min(index + 1, route.length - 1)];
    const lead = smooth(clamp((progress - .08) / .09));
    const coilStart = [546, 148];
    const tip = [mix(coilStart[0], mix(x, nextX, position - index), lead),
      mix(coilStart[1], mix(y, nextY, position - index), lead)];

    const tail = route[index];
    const installed = tail.pass;
    if (lead === 1 && travel < 1 && Number.isFinite(installed)) {
      const phaseRoute = index < mains.length ? mains : crosses;
      const lastPass = Math.floor(installed);
      const secured = phaseRoute.find(point => point.pass === lastPass);
      if (secured && lastPass > 0) {
        const [clampX, clampY] = project(secured.x, secured.y);
        context.fillStyle = '#26343a';
        context.strokeStyle = '#c7d0d4';
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(clampX - 5, clampY - 3, 10, 6, 2);
        context.fill();
        context.stroke();
      }
    }

    // A single stroke joins the installed path, the moving end and the remaining coil.
    context.beginPath();
    if (lead === 1) {
      context.moveTo(...projectedRoute[0]);
      for (let point = 1; point <= index; point++) context.lineTo(...projectedRoute[point]);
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
  photo.addEventListener('load', schedule);
  photo.src = officialImage;
  schedule();
})();
