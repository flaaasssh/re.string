(() => {
  const themes = [
    ['wimbledon', 'Wimbledon'],
    ['roland-garros', 'Roland-Garros'],
    ['australian-open', 'Australian Open'],
    ['us-open', 'US Open']
  ];
  const key = 'restring-court-theme';
  const label = document.createElement('label');
  label.className = 'court-picker';
  label.textContent = 'Court colours';
  const select = document.createElement('select');
  for (const [id, name] of themes) select.add(new Option(name, id));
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
