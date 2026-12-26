let jobs = [];
try {
  const saved = JSON.parse(localStorage.getItem('restring-jobs') || '[]');
  if (Array.isArray(saved)) jobs = saved.filter(job => job?.racket && job.string);
} catch {}

(() => {
  const form = $('job');
  const day = 86400000;
  const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeZone: 'UTC'});
  const pounds = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP'});
  const dateKey = () => {
    const now = new Date();
    return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const dateField = form.elements.strungAt;
  dateField.defaultValue = dateKey();
  dateField.max = dateKey();

  const node = (tag, value) => Object.assign(document.createElement(tag), {textContent: value});
  const racketKey = job => job.racket.trim().toLowerCase();
  const dateLabel = date => date ? dateFormat.format(new Date(date)) : 'Date not recorded';

  function downloadReminder(job, due) {
    const clean = text => text.replace(/[\r\n]+/g, ' ').replace(/[\\;,]/g, '\\$&');
    const file = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Re.string//Locker//EN',
      'BEGIN:VEVENT', 'UID:' + crypto.randomUUID() + '@re.string',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
      'DTSTART;VALUE=DATE:' + due.toISOString().slice(0, 10).replaceAll('-', ''),
      'SUMMARY:' + clean('Restring ' + job.racket), 'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([file], {type: 'text/calendar;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'restring-reminder.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function historyEntry(job) {
    const entry = node('div', '');
    const tensions = [job.kg, job.crossKg].filter(Boolean).join('/');
    const model = [job.string, job.crosses].filter(Boolean).join(' / ');
    entry.className = 'bag-entry';
    entry.append(node('strong', job.racket), node('p', model + ' · ' + tensions + ' kg'),
      node('small', [dateLabel(job.strungAt), job.stringer].filter(Boolean).join(' · ')));
    if (job.notes) entry.append(node('p', job.notes));
    return entry;
  }

  function show() {
    $('bag-example').hidden = jobs.length > 0;
    $('bag-example-label').hidden = jobs.length > 0;
    $('bag-live').hidden = jobs.length === 0;
    const history = [...jobs].reverse().sort((a, b) => (b.strungAt || '').localeCompare(a.strungAt || ''));
    const costs = history.filter(job => job.cost !== undefined && job.cost !== '').map(job => Number(job.cost));
    const tensions = history.map(job => Number(job.kg)).filter(value => value > 0);
    const stats = [history.length + (history.length === 1 ? ' restring logged' : ' restrings logged')];
    if (tensions.length) stats.push((tensions.reduce((a,b) => a+b, 0) / tensions.length).toFixed(1) + ' kg avg mains');
    if (costs.length) stats.push(pounds.format(costs.reduce((a,b) => a+b, 0)) + ' recorded spend');
    $('bag-stats').textContent = stats.join(' · ');
    $('bag-history').replaceChildren(...(history.length ? history.slice(0, 3).map(historyEntry) :
      [node('p', 'Log your first restring to see your setup here.')]));
    $('jobs').replaceChildren(...history.map(historyEntry));

    const latest = new Map();
    const stringers = new Map();
    for (const job of history) {
      if (!latest.has(racketKey(job))) latest.set(racketKey(job), job);
      if (job.stringer) {
        const key = job.stringer.toLowerCase();
        const record = stringers.get(key) || {name: job.stringer, count: 0, last: job.strungAt};
        record.count++;
        stringers.set(key, record);
      }
    }
    const reminders = [...latest.values()].filter(job => job.strungAt && +job.interval > 0).map(job => {
      const due = new Date(Date.parse(job.strungAt) + +job.interval * day);
      return {job, due};
    }).sort((a,b) => a.due - b.due);
    $('bag-reminders').replaceChildren(...(reminders.length ? reminders.map(({job, due}) => {
      const days = (due.getTime() - Date.parse(dateKey())) / day;
      const entry = node('div', '');
      entry.className = 'bag-entry';
      const calendar = node('button', 'Add to calendar');
      calendar.type = 'button';
      calendar.onclick = () => downloadReminder(job, due);
      const status = node('p', days < 0 ? Math.abs(days) + ' days overdue' :
        days === 0 ? 'Due today' : 'Due in ' + days + ' days');
      status.className = days < 0 ? 'due-status overdue' : 'due-status';
      entry.append(node('strong', job.racket), status, calendar);
      return entry;
    }) : [node('p', 'Set a restring interval when you log a racket to see its due date.')]));

    $('bag-stringers').replaceChildren(...(stringers.size ? [...stringers.values()].map(record => {
      const entry = node('div', '');
      entry.className = 'bag-entry';
      entry.append(node('strong', record.name), node('p', record.count + ' logged ' +
        (record.count === 1 ? 'restring' : 'restrings') + (record.last ? ' · last ' + dateLabel(record.last) : '')));
      return entry;
    }) : [node('p', 'Add a stringer to a restring to keep their name with your history.')]));
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const job = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    if (!job.racket || !job.string) {
      $('job-status').textContent = 'Enter a racket name and mains string.';
      return;
    }
    const next = [...jobs, job];
    try {
      localStorage.setItem('restring-jobs', JSON.stringify(next));
    } catch {
      $('job-status').textContent = 'This browser could not save the restring.';
      return;
    }
    jobs = next;
    form.dispatchEvent(new CustomEvent('restring:saved', {detail: job}));
    show();
    form.reset();
    $('job-status').textContent = 'Restring saved.';
  });
  show();
})();
