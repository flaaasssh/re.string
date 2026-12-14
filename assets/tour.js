(() => {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const order = records => [...records].sort((a, b) =>
    (b.date || b.reportedDate || '').localeCompare(a.date || a.reportedDate || ''));
  const node = (tag, text) => Object.assign(document.createElement(tag), {textContent: text});

  function card(player) {
    const link = node('a', '');
    link.className = 'player-card-link';
    link.href = 'pro-tour/?player=' + encodeURIComponent(player.id);
    const rank = order(player.rankings)[0];
    const setup = order(player.setups).find(item => item.mains || item.crosses || item.racket);
    link.append(
      node('small', [player.tour, player.country].filter(Boolean).join(' · ')),
      node('strong', player.name),
      node('span', setup ? [...new Set([setup.mains, setup.crosses].filter(Boolean))].join(' / ') || setup.racket : 'Setup unknown'),
      node('small', rank ? [rank.category, '#' + rank.rank, rank.date].filter(Boolean).join(' · ') : 'Ranking unavailable'),
      node('span', 'View profile →')
    );
    if (player.utr) {
      link.append(node('small', 'UTR ' + player.utr.rating.toFixed(2) + ' · ' + player.utr.period));
    }
    const card = node('div', '');
    card.className = 'player-card';
    card.append(link);
    if (setup?.mains || setup?.crosses) {
      const compare = node('button', 'Compare with my string');
      compare.className = 'compare-button';
      compare.addEventListener('click', () => compareSetup(player, setup));
      card.append(compare);
    }
    return card;
  }

  const extraMaterials = new Map([
    ['babolat rpm team', 'Polyester'],
    ['babolat vs natural gut', 'Natural gut'],
    ['natural gut', 'Natural gut']
  ]);
  const materialOf = name => {
    const key = normalize(name || '').replace('polytour', 'poly tour');
    return strings.find(([model]) => normalize(model) === key)?.[1] || extraMaterials.get(key);
  };

  function compareSetup(player, setup) {
    const dialog = document.createElement('dialog');
    dialog.className = 'compare-dialog';
    dialog.setAttribute('aria-labelledby', 'comparison-title');
    const heading = node('h2', player.name + ' · String comparison');
    heading.id = 'comparison-title';
    const credit = node('a', 'Reported setup source');
    credit.href = setup.source?.startsWith('https://') ? setup.source : 'pro-tour/?player=' + encodeURIComponent(player.id);
    const label = node('label', 'Your current string');
    const select = document.createElement('select');
    select.add(new Option('Choose a string', ''));
    for (const [name] of strings) select.add(new Option(name));
    const saved = jobs.at(-1)?.string;
    if (strings.some(([name]) => name === saved)) select.value = saved;
    label.append(select);
    const results = node('div', '');
    results.setAttribute('aria-live', 'polite');
    function render() {
      const current = materialOf(select.value);
      results.replaceChildren();
      for (const [role, model] of [['Mains', setup.mains], ['Crosses', setup.crosses]]) {
        if (!model) continue;
        const material = materialOf(model);
        const options = strings.filter(([name, family]) => material === family &&
          normalize(name) !== normalize(model) && name !== select.value).map(([name]) => name);
        const relationship = select.value && material
          ? (current === material ? 'Same material family as yours.' : 'Different material family from yours.') : '';
        results.append(node('h3', role + ' · ' + model));
        results.append(node('p', material ? [material + '.', relationship].filter(Boolean).join(' ') : 'Material unconfirmed in our catalogue.'));
        if (options.length) results.append(node('p', 'Same-material options: ' + options.slice(0, 3).join(', ')));
      }
      results.append(node('p', 'Matches are by material family. Feel, stiffness and tension can vary by model and gauge.'));
    }
    const close = node('button', 'Close');
    close.addEventListener('click', () => dialog.close());
    select.addEventListener('change', render);
    dialog.append(heading, node('p', setup.status || 'Reported setup'), credit, label, results, close);
    dialog.addEventListener('close', () => dialog.remove(), {once: true});
    document.body.append(dialog);
    render();
    dialog.showModal();
  }

  async function start() {
    const response = await fetch('pro-tour/players.json');
    if (!response.ok) throw new Error('Player data unavailable');
    const players = await response.json();
    function render() {
      const query = normalize($('search').value);
      const tour = $('tourFilter').value;
      const filtered = players.filter(player =>
        (!tour || (tour === 'UTR PTT' ? Boolean(player.utr) : player.tour === tour)) &&
        (!$('known').checked || player.setups.some(item => item.mains || item.crosses || item.racket)) &&
        normalize(player.name).includes(query));
      const visible = filtered.slice(0, 12);
      $('count').textContent = filtered.length
        ? 'Showing ' + visible.length + ' of ' + filtered.length + ' matches · ' + players.length + ' profiles in the directory'
        : 'No matches. Try another name or include players with unknown setups.';
      $('rows').replaceChildren(...visible.map(card));
    }
    for (const id of ['search', 'tourFilter', 'known']) $(id).addEventListener('input', render);
    $('tourFilter').addEventListener('change', () => {
      if ($('tourFilter').value === 'UTR PTT') $('known').checked = false;
      render();
    });
    render();
  }

  start().catch(() => { $('count').textContent = 'Player data could not load. Try the full directory.'; });
})();
