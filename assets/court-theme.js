(() => {
  const themes = [
    ['australian-open', 'Australian Open'],
    ['roland-garros', 'Roland-Garros'],
    ['wimbledon', 'Wimbledon'],
    ['us-open', 'US Open']
  ];
  const key = 'restring-court-theme';
  const label = document.createElement('label');
  label.className = 'court-picker';
  label.textContent = 'Grand Slam';
  const select = document.createElement('select');
  for (const [id, name] of themes) select.add(new Option(name, id));
  select.value = 'wimbledon';
  try {
    const saved = localStorage.getItem(key);
    if (themes.some(([id]) => id === saved)) select.value = saved;
  } catch {}
  function apply() {
    document.documentElement.dataset.court = select.value;
  }
  apply();
  select.addEventListener('change', () => {
    apply();
    try { localStorage.setItem(key, select.value); } catch {}
  });
  label.append(select);
  document.querySelector('header')?.append(label);
})();
