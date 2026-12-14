(() => {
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
    tension.textContent = reference && material === strings.find(([name]) => name === suggested)?.[1]
      ? 'If your racket allows it, use ' + reference + ' kg as a comparison point so you can isolate the string change.'
      : 'Check your racket’s tension range and ask your stringer for a starting tension for this material.';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'setup-save';
    save.textContent = 'Take this to My Locker';
    save.addEventListener('click', () => {
      $('job').elements.string.value = suggested;
      location.hash = 'locker';
      $('job').elements.racket.focus();
    });
    $('setup-result').replaceChildren(title, details, tension, save);
  });
})();
