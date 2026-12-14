(() => {
  const racketStringers = 'https://theracketstringers.com/';
  const locations = [
    {
      name: 'The Racket Stringers', area: 'Earlsfield', district: 'SW18',
      services: ['drop-off', 'collection'], price: 'See provider for quote',
      detail: 'Local collection and delivery. Contact the provider to arrange drop-off.',
      source: racketStringers
    },
    {
      name: 'The Racket Stringers', area: 'Wimbledon', district: 'SW19',
      services: ['drop-off', 'collection'], price: 'See provider for quote',
      detail: 'Local collection and delivery. Contact the provider to arrange drop-off.',
      source: racketStringers
    },
    {
      name: 'Putney Tennis Shop', area: 'Putney', district: 'SW15',
      services: ['drop-off'], price: 'See provider for quote',
      detail: 'On-site stringing at 82 Hazlewell Road. The shop lists a UKRSA-qualified stringer.',
      source: 'https://putneytennisshop.com/'
    },
    {
      name: 'Wimbledon Racquets and Fitness Club', area: 'Wimbledon', district: 'SW19',
      services: ['drop-off'], price: 'Example: £22 for Babolat Synthetic Gut',
      detail: 'Contact the club for tennis turnaround and current availability.',
      source: 'https://wimbledonclub.co.uk/stringing/'
    }
  ];
  const where = document.getElementById('where');
  const service = document.getElementById('service');
  const directory = document.getElementById('directory');
  const status = document.getElementById('directory-status');
  const node = (tag, value) => Object.assign(document.createElement(tag), {textContent: value});

  function card(item) {
    const article = document.createElement('article');
    const link = node('a', 'View provider details →');
    link.href = item.source;
    article.append(
      node('h2', item.name),
      node('p', item.area + ' · ' + item.district),
      node('p', item.price),
      node('p', item.detail),
      node('small', 'Completed through Re.string: not tracked yet'),
      node('small', 'Verified Re.string rating: unavailable'),
      link
    );
    return article;
  }

  function render() {
    const query = where.value.trim().toUpperCase();
    const district = query.match(/^([A-Z]{1,2}\d[A-Z\d]?)(?:\s?\d[A-Z]{2})?$/)?.[1];
    const visible = locations.filter(item =>
      (!service.value || item.services.includes(service.value)) &&
      (!query || (district ? item.district === district :
        [item.area, item.name].some(value => value.toUpperCase().includes(query)))));
    status.textContent = visible.length
      ? visible.length + ' matching ' + (visible.length === 1 ? 'location' : 'locations')
      : 'No matching listings yet. Try Putney, Earlsfield or Wimbledon.';
    directory.replaceChildren(...visible.map(card));
  }

  where.addEventListener('input', render);
  service.addEventListener('change', render);
  render();
})();
