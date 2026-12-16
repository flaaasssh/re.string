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
          const bulge = 1 + .064 * Math.sin(Math.PI * u);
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
  const mainEnd = [...mains].reverse();
  const crossEnd = crosses;

  const photo = new Image();
  const officialImage = 'https://cdn-mdb.head.com/CDN3/D/231105/3/683x911/gravity-pro-2025.webp';
  const silhouette =
    'M342 69 C429 69 497 150 497 250 C497 328 456 387 414 439 ' +
    'C388 480 363 542 359 609 L365 792 Q365 812 372 827 Q373 842 354 842 ' +
    'L331 842 Q314 842 317 826 Q324 808 323 790 L325 613 ' +
    'C321 553 296 489 269 444 C219 385 186 327 186 250 ' +
    'C186 151 254 69 342 69 Z ';
  const stringBed =
    'M342 87 C420 87 482 157 482 250 C482 325 446 384 404 425 ' +
    'C381 442 360 445 342 445 C319 445 299 439 279 425 ' +
    'C232 380 201 324 201 250 C201 156 263 87 342 87 Z ';
  const throat =
    'M290 451 C318 465 366 465 394 451 C371 501 352 551 349 592 ' +
    'Q342 601 335 593 C328 544 311 492 290 451 Z';
  const frameOutline = new Path2D(silhouette + stringBed + throat);
  const bedOutline = new Path2D(stringBed);
  let angle = .33;
  let turnScale = 1;
  let photoScale = .50;
  let top = 129;
  const left = 368;
  const photoCentreX = 342;
  const photoCentreY = 266;

  // Align the moving string with the frame in the official front-on photograph.
  function project(x, y) {
    const px = x * photoScale * 1.36 * turnScale;
    const py = y * photoScale * 1.36;
    return [left + px * Math.cos(angle) - py * Math.sin(angle),
      top + px * Math.sin(angle) + py * Math.cos(angle)];
  }

  function positionPhoto() {
    context.translate(left, top);
    context.rotate(angle);
    context.scale(photoScale * turnScale, photoScale);
    context.translate(-photoCentreX, -photoCentreY);
  }

  function drawPhoto(clip, opacity = 1) {
    if (!photo.complete || !photo.naturalWidth) return;
    context.save();
    positionPhoto();
    context.globalAlpha = opacity;
    context.clip(clip, 'evenodd');
    context.drawImage(photo, 0, 0, 683, 911);
    context.restore();
  }

  const captions = [
    ['Before the restring', 'The frame is ready for a new set of strings.'],
    ['The string bed takes shape', 'Follow the mains and crosses as they fill the hoop.'],
    ['HEAD Gravity Pro 2025', 'The finished 18 × 20 string bed.']
  ];

  function visiblePath(route, progress) {
    const position = progress * (route.length - 1);
    const index = Math.floor(position);
    const points = route.slice(0, index + 1);
    if (index < route.length - 1) {
      const current = route[index];
      const next = route[index + 1];
      const fraction = position - index;
      points.push({x: mix(current.x, next.x, fraction), y: mix(current.y, next.y, fraction),
        z: mix(current.z ?? 1, next.z ?? 1, fraction)});
    }
    return points;
  }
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
    const step = progress < .17 ? 0 : progress < .99 ? 1 : 2;
    if (stepTitle.textContent !== captions[step][0]) {
      stepTitle.textContent = captions[step][0];
      stepDetail.textContent = captions[step][1];
    }

    const zoom = Math.sin(progress * Math.PI);
    photoScale = .50 + zoom * .09;
    angle = mix(.42, .23, smooth(progress)) + .18 * Math.sin(progress * Math.PI * 2);
    turnScale = 1 - .20 * Math.sin(progress * Math.PI) ** 2;
    top = 129 + zoom * 18;
    const shadow = context.createRadialGradient(320, 407, 1, 320, 407, 122);
    shadow.addColorStop(0, '#25303726');
    shadow.addColorStop(1, '#25303700');
    context.save();
    context.translate(0, 343);
    context.scale(1, .16);
    context.fillStyle = shadow;
    context.fillRect(198, 285, 244, 244);
    context.restore();

    drawPhoto(frameOutline);
    const travel = clamp((progress - .17) / .78);
    const finish = smooth(clamp((progress - .82) / .17));
    if (travel > 0 && finish < 1) {
      context.save();
      positionPhoto();
      context.clip(bedOutline);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      context.globalAlpha = 1 - finish;
      context.strokeStyle = '#444b4d';
      context.lineWidth = 1.05;
      context.lineCap = 'round';
      for (const points of [visiblePath(mainEnd, travel), visiblePath(crossEnd, travel)]) {
        context.beginPath();
        context.moveTo(...project(points[0].x, points[0].y));
        for (const point of points.slice(1)) context.lineTo(...project(point.x, point.y));
        context.stroke();
      }
      context.restore();
    }
    if (finish > 0) drawPhoto(bedOutline, finish);
  }

  const replay = scene.querySelector('[data-coil-replay]');
  let progress = 0;
  let animationFrame = 0;
  let visible = false;
  let started = false;
  let lastTime;

  function render() {
    replay.hidden = reducedMotion.matches;
    draw(reducedMotion.matches ? 1 : progress);
  }

  function tick(time) {
    animationFrame = 0;
    if (lastTime !== undefined) progress = clamp(progress + Math.min(time - lastTime, 50) / 4400);
    lastTime = time;
    render();
    if (progress < 1) animationFrame = requestAnimationFrame(tick);
  }

  function start() {
    if (!visible || !photo.naturalWidth || reducedMotion.matches || progress >= 1 || animationFrame) return;
    started = true;
    lastTime = undefined;
    animationFrame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }, {threshold: .22});
  observer.observe(canvas);
  replay.addEventListener('click', () => {
    stop();
    progress = 0;
    render();
    start();
  });
  new ResizeObserver(render).observe(canvas.parentElement);
  reducedMotion.addEventListener('change', () => {
    stop();
    render();
    if (started || visible) start();
  });
  photo.addEventListener('load', () => {
    render();
    start();
  });
  photo.src = officialImage;
  render();
})();
