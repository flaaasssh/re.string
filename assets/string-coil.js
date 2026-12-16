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

  let yaw = -.55;
  let pitch = .12;
  function project(x, y, z = 0) {
    const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    const vertical = y * Math.cos(pitch) - depth * Math.sin(pitch);
    const cameraDepth = y * Math.sin(pitch) + depth * Math.cos(pitch);
    const scale = 680 / (680 - cameraDepth);
    const roll = .32;
    return [
      245 + (horizontal * Math.cos(roll) - vertical * Math.sin(roll)) * scale,
      165 + (horizontal * Math.sin(roll) + vertical * Math.cos(roll)) * scale,
      cameraDepth
    ];
  }

  const hoop = Array.from({length: 97}, (_, i) => {
    const angle = i / 96 * Math.PI * 2;
    return [111 * Math.cos(angle), 139 * Math.sin(angle)];
  });

  function polygon(points, fill) {
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) context.lineTo(x, y);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }

  function frameLine(points, z, width, colour) {
    context.beginPath();
    const first = project(...points[0], z);
    context.moveTo(first[0], first[1]);
    for (const point of points.slice(1)) {
      const [x, y] = project(...point, z);
      context.lineTo(x, y);
    }
    context.lineWidth = width;
    context.strokeStyle = colour;
    context.stroke();
  }

  function drawRacket() {
    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';

    const shaft = [[-57, 117], [-41, 143], [-23, 167], [-7, 202], [7, 202], [23, 167], [41, 143], [57, 117]];
    for (let depth = -10; depth <= 10; depth += 2) {
      frameLine(shaft, depth, 13, depth < 7 ? '#15131a' : '#3e2c53');
      frameLine([[0, 193], [0, 260]], depth, 25, depth < 7 ? '#393532' : '#eee8df');
    }
    frameLine([[-12, 260], [12, 260]], 11, 5, '#202026');
    for (let y = 201; y < 257; y += 6) {
      frameLine([[-10, y], [10, y + 4]], 12, 1, '#a7a095');
    }

    // Extrude the cross-section around the hoop and paint the mesh back to front.
    const rings = hoop.map(([x, y]) => Array.from({length: 10}, (_, i) => {
      const angle = i / 10 * Math.PI * 2;
      const bevel = 1 + Math.cos(angle) * .072;
      return project(x * bevel, y * bevel, 12 * Math.sin(angle));
    }));
    const faces = [];
    for (let i = 1; i < rings.length; i++) {
      for (let j = 0; j < rings[i].length; j++) {
        const next = (j + 1) % rings[i].length;
        const vertices = [rings[i - 1][j], rings[i][j], rings[i][next], rings[i - 1][next]];
        const purple = i > 53 && i < 90;
        const light = 8 + Math.round(15 * (1 + Math.sin(j * Math.PI / 5 + i / 17)));
        faces.push({vertices, depth: vertices.reduce((sum, point) => sum + point[2], 0) / 4,
          colour: purple ? `rgb(${light + 39}, ${light + 13}, ${light + 58})` :
            `rgb(${light}, ${light - 2}, ${light + 6})`});
      }
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const face of faces) polygon(face.vertices, face.colour);

    frameLine(hoop, 12.5, 1.25, '#b29abe');
    for (let i = 0; i < hoop.length - 1; i += 2) {
      const [x, y] = project(hoop[i][0] * .966, hoop[i][1] * .966, 9);
      context.beginPath();
      context.ellipse(x, y, 2.15, 1.45, 0, 0, 2 * Math.PI);
      context.fillStyle = '#100e14';
      context.fill();
    }

    const [labelX, labelY] = project(-7, 185, 13);
    context.fillStyle = '#ded0e7';
    context.font = 'bold 10px system-ui';
    context.fillText('HEAD', labelX - 12, labelY);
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

    yaw = mix(-.60, .36, smooth(progress));
    pitch = mix(.16, -.065, smooth(progress));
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
  schedule();
})();
