(() => {
  const pendingKey = 'restring-next-setup';
  const locker = $('job');
  const pending = document.createElement('div');
  pending.setAttribute('aria-live', 'polite');
  locker.before(pending);

  function showPlan(plan, open = false) {
    pending.replaceChildren();
    if (!plan?.string) return;
    const summary = document.createElement('p');
    summary.textContent = 'Next setup: ' + plan.string + (plan.kg ? ' · ' + plan.kg + ' kg' : '');
    const use = document.createElement('button');
    use.type = 'button';
    use.textContent = 'Use planned setup';
    function fill() {
      locker.elements.string.value = plan.string;
      locker.elements.kg.value = plan.kg;
      location.hash = 'locker';
      locker.elements.racket.focus();
    }
    use.addEventListener('click', fill);
    pending.append(summary, use);
    if (open) fill();
  }

  let plan;
  try { plan = JSON.parse(localStorage.getItem(pendingKey) || 'null'); } catch {}
  showPlan(plan);
  locker.addEventListener('restring:saved', event => {
    if (event.detail.string !== plan?.string) return;
    try { localStorage.removeItem(pendingKey); } catch { return; }
    plan = null;
    showPlan(null);
  });

  const picks = {
    Comfort: ['Wilson NXT', 'Babolat VS Touch', 'A softer string family is a starting point if your current setup feels firm.'],
    Power: ['Tecnifibre X-One Biphase', 'Babolat VS Touch', 'An elastic string family is a starting point for easier depth.'],
    Control: ['Luxilon 4G', 'HEAD Lynx Tour', 'A firmer polyester is worth considering if you already use poly and want a firmer response.'],
    Spin: ['Solinco Hyper-G', 'HEAD Lynx Tour', 'A shaped polyester is worth considering if you already use poly and want a spin-oriented option.'],
    Durability: ['Luxilon 4G', 'Yonex Poly Tour Pro', 'Consider polyester if string breakage is the issue and you already play comfortably with poly.']
  };
  $('setup').addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const goal = form.get('goal');
    const material = form.get('material');
    const reference = form.get('reference');
    const [first, alternative, reason] = picks[goal];
    const suggested = !['Power', 'Comfort'].includes(goal) && material !== 'Polyester' ? 'Wilson NXT' : first;
    const title = document.createElement('h3');
    title.textContent = suggested;
    const details = document.createElement('p');
    details.textContent = suggested === first ? reason + ' Also consider ' + alternative + '.' :
      'Use a multifilament as a baseline before moving to a firmer polyester. Compare the feel on your own racket.';
    const tension = document.createElement('p');
    const reusableTension = reference && material === strings.find(([name]) => name === suggested)?.[1] ? reference : '';
    tension.textContent = reusableTension
      ? 'If your racket allows it, use ' + reference + ' kg as a comparison point so you can isolate the string change.'
      : 'Check your racket’s tension range and ask your stringer for a starting tension for this material.';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'setup-save';
    save.textContent = 'Save as my next setup';
    save.addEventListener('click', () => {
      plan = {string: suggested, kg: reusableTension};
      try {
        localStorage.setItem(pendingKey, JSON.stringify(plan));
      } catch {
        $('job-status').textContent = 'This browser could not save the planned setup for your next visit.';
      }
      showPlan(plan, true);
    });
    $('setup-result').replaceChildren(title, details, tension, save);
  });
})();
