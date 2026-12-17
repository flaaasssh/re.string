(() => {
  const scene = document.getElementById('string-coil');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const width = 520;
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
  const left = 260;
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
  function drawStringPaths(travel, opacity, snapped = false) {
    if (travel <= 0 || opacity <= 0) return;
    context.save();
    positionPhoto();
    context.clip(bedOutline);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.globalAlpha = opacity;
    context.strokeStyle = '#444b4d';
    context.lineWidth = 1.05;
    context.lineCap = 'round';
    for (const points of [visiblePath(mainEnd, travel), visiblePath(crossEnd, travel)]) {
      context.beginPath();
      let penDown = false;
      for (const point of points) {
        if (snapped && Math.hypot(point.x, point.y) < 29) {
          penDown = false;
          continue;
        }
        const xy = project(point.x, point.y);
        if (penDown) context.lineTo(...xy);
        else context.moveTo(...xy);
        penDown = true;
      }
      context.stroke();
    }
    context.restore();
  }

  function drawBall(time) {
    const incoming = clamp((time - 1.4) / .52);
    const rebound = clamp((time - 1.92) / .63);
    const [impactX, impactY] = project(0, 0);
    const x = mix(556, impactX, incoming) + rebound * 287;
    const y = mix(260, impactY, incoming) - rebound * 154;
    const radius = mix(25, 16, incoming) + 7 * rebound;
    const light = context.createRadialGradient(x - 6, y - 8, 1, x, y, radius);
    light.addColorStop(0, '#f8ff9b');
    light.addColorStop(.65, '#d5e642');
    light.addColorStop(1, '#829128');
    context.save();
    context.translate(x,y);
    context.scale(1 - .26 * Math.max(0, 1 - Math.abs(time - 1.92) / .085), 1);
    context.translate(-x,-y);
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = light;
    context.fill();
    context.strokeStyle = '#fffbe0';
    context.lineWidth = 1.7;
    context.beginPath();
    context.ellipse(x - radius * .57, y, radius * .53, radius * .78, -.35, -1.8, 1.8);
    context.moveTo(x + radius * .65, y - radius * .77);
    context.quadraticCurveTo(x - radius * .05, y, x + radius * .64, y + radius * .73);
    context.stroke();
    context.restore();
  }

  function drawCutters(time) {
    const cut = clamp((time - 2.58) / .95);
    const slide = Math.sin(cut * Math.PI);
    const [x, y] = project(0, 0);
    context.save();
    context.translate(x + (1 - slide) * 240, y + (1 - slide) * 100);
    context.rotate(.47);
    const spread = 5 + 12 * Math.abs(Math.cos(cut * Math.PI * 6));
    for (const side of [-1, 1]) {
      context.beginPath();
      context.moveTo(-18, side * spread * .75);
      context.lineTo(10, 0);
      context.lineTo(67, side * spread);
      context.strokeStyle = '#707c81';
      context.lineWidth = 6;
      context.lineCap = 'round';
      context.stroke();
      context.beginPath();
      context.moveTo(31, side * spread * .4);
      context.lineTo(72, side * spread);
      context.strokeStyle = '#233c40';
      context.lineWidth = 10;
      context.stroke();
    }
    context.restore();
  }

  const duration = 8;
  function draw(time, still = false) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const renderWidth = Math.round(canvas.clientWidth * ratio);
    if (!renderWidth) return;
    if (canvas.width !== renderWidth) {
      canvas.width = renderWidth;
      canvas.height = Math.round(renderWidth * height / width);
    }
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.clearRect(0, 0, width, height);
    const motion = still ? 0 : time / duration * Math.PI * 2;
    const impact = still ? 0 : Math.max(0, 1 - Math.abs(time - 1.92) / .22);
    photoScale = .51 + .035 * Math.sin(motion) - .035 * impact;
    angle = .26 + .33 * Math.sin(motion) + .23 * impact;
    turnScale = 1 - .24 * Math.sin(motion + .5) ** 2;
    top = 132 - impact * 8;
    drawPhoto(frameOutline);

    if (still || time < 1.92 || time >= 7.7) {
      drawPhoto(bedOutline);
    } else if (time < 3.52) {
      const cut = smooth(clamp((time - 2.95) / .57));
      drawStringPaths(1 - cut, 1 - cut * .65, true);
      if (time >= 2.58) drawCutters(time);
    } else if (time >= 3.76) {
      const fill = clamp((time - 3.76) / 3.85);
      const finish = smooth(clamp((time - 7.28) / .42));
      drawStringPaths(fill, 1 - finish);
      if (finish > 0) drawPhoto(bedOutline, finish);
    }
    if (!still && time >= 1.4 && time < 2.55) drawBall(time);
  }

  const control = scene.querySelector('[data-coil-play]');
  let time = 0;
  let animationFrame = 0;
  let visible = false;
  let paused = false;
  let lastTime;

  function render() {
    control.hidden = reducedMotion.matches;
    control.textContent = paused ? 'Play animation' : 'Pause animation';
    draw(time, reducedMotion.matches);
  }

  function tick(timestamp) {
    animationFrame = 0;
    if (lastTime !== undefined) time = (time + Math.min(timestamp - lastTime, 50) / 1000) % duration;
    lastTime = timestamp;
    render();
    animationFrame = requestAnimationFrame(tick);
  }

  function start() {
    if (!visible || !photo.naturalWidth || reducedMotion.matches || paused || animationFrame) return;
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
  control.addEventListener('click', () => {
    paused = !paused;
    stop();
    render();
    start();
  });
  new ResizeObserver(render).observe(canvas.parentElement);
  reducedMotion.addEventListener('change', () => {
    stop();
    render();
    start();
  });
  photo.addEventListener('load', () => {
    render();
    start();
  });
  photo.src = officialImage;
  render();
})();
