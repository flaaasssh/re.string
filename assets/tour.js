(() => {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const order = records => [...records].sort((a, b) =>
    (b.date || b.reportedDate || '').localeCompare(a.date || a.reportedDate || ''));
  const node = (tag, text) => Object.assign(document.createElement(tag), {textContent: text});

  function card(player) {
    const link = node('a', '');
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
    return link;
  }

  async function start() {
    const response = await fetch('pro-tour/players.json');
    if (!response.ok) throw new Error('Player data unavailable');
    const players = await response.json();
    function render() {
      const query = normalize($('search').value);
      const tour = $('tourFilter').value;
      const filtered = players.filter(player =>
        (!tour || player.tour === tour) &&
        (!$('known').checked || player.setups.some(item => item.mains || item.crosses || item.racket)) &&
        normalize(player.name).includes(query));
      const visible = filtered.slice(0, 12);
      $('count').textContent = filtered.length
        ? 'Showing ' + visible.length + ' of ' + filtered.length + ' matches · ' + players.length + ' profiles in the directory'
        : 'No matches. Try another name or include players with unknown setups.';
      $('rows').replaceChildren(...visible.map(card));
    }
    for (const id of ['search', 'tourFilter', 'known']) $(id).addEventListener('input', render);
    render();
  }

  start().catch(() => { $('count').textContent = 'Player data could not load. Try the full directory.'; });
})();
