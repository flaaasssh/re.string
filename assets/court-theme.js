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
  const header = document.querySelector('body > header');
  if (!header) return;
  header.append(label);
  // Match anchor spacing to the real header height, including wrapped navigation.
  function updateHeaderHeight() {
    document.documentElement.style.setProperty('--site-header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
  }
  updateHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
  else window.addEventListener('resize', updateHeaderHeight);
  // A bookmarked section can be positioned before the header's controls load.
  window.addEventListener('load', () => {
    if (!location.hash) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    if (!target) return;
    const top = target.getBoundingClientRect().top;
    const bottom = header.getBoundingClientRect().bottom;
    if (top < bottom && top >= -bottom) target.scrollIntoView({behavior:'instant', block:'start'});
  }, {once:true});
})();
