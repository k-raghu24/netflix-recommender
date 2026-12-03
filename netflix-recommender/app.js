const T = DATA.titles;
const REC = DATA.recs;
const EXAMPLES = ['Ganglands', 'Midnight Mass', 'Sankofa', 'Dick Johnson Is Dead'];

let current = 0;
let count = 10;

const $ = id => document.getElementById(id);

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function indexOfTitle(name) {
  return T.findIndex(t => t.title === name);
}

function chipsFor(genres) {
  const wrap = el('div', undefined, 'chips');
  genres.split(',').map(g => g.trim()).filter(Boolean)
    .forEach(g => wrap.append(el('span', g, 'chip')));
  return wrap;
}

function badge(type) {
  return el('span', type, type === 'TV Show' ? 'badge tv' : 'badge');
}

function metaLine(t) {
  const parts = [t.release_year, t.country || 'Country not listed', t.rating];
  if (t.director) parts.push('Directed by ' + t.director);
  return parts.join(' · ');
}

function recCard(i, score) {
  const t = T[i];
  const pct = Math.round(score * 100);

  const card = el('article', undefined, 'rec');
  const head = el('h4', t.title);
  const meta = el('p', metaLine(t), 'meta');

  const label = el('div', undefined, 'sim-label');
  label.append(el('span', 'Similarity'), el('span', pct + '%'));
  const bar = el('div', undefined, 'bar');
  const fill = document.createElement('i');
  fill.style.width = pct + '%';
  bar.append(fill);
  const sim = el('div', undefined, 'sim');
  sim.append(label, bar);

  const top = el('div');
  top.append(badge(t.type));
  card.append(top, head, meta, chipsFor(t.genres), sim);
  card.addEventListener('click', () => show(i, true));
  return card;
}

function show(i, scroll) {
  current = i;
  const t = T[i];

  const sel = el('div', undefined, 'selected-card');
  const row = el('div');
  row.append(badge(t.type));
  sel.append(row, el('h3', t.title), el('p', metaLine(t), 'meta'), chipsFor(t.genres));
  $('selected').replaceChildren(sel);

  const cards = REC[i].slice(0, count).map(([j, s]) => recCard(j, s));
  $('recs').replaceChildren(...cards);

  $('searchBox').value = t.title;
  $('suggestions').replaceChildren();

  if (scroll) $('resultArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupSearch() {
  const box = $('searchBox');
  const list = $('suggestions');

  function suggest() {
    const q = box.value.trim().toLowerCase();
    list.replaceChildren();
    if (q.length < 2) return;

    const starts = [];
    const contains = [];
    for (let i = 0; i < T.length; i++) {
      const name = T[i].title.toLowerCase();
      if (name.startsWith(q)) starts.push(i);
      else if (name.includes(q)) contains.push(i);
      if (starts.length >= 8) break;
    }
    const hits = starts.concat(contains).slice(0, 8);

    hits.forEach(i => {
      const li = el('li');
      const b = el('button', T[i].title);
      b.append(el('span', T[i].type + ', ' + T[i].release_year));
      b.addEventListener('mousedown', e => { e.preventDefault(); show(i, false); });
      li.append(b);
      list.append(li);
    });

    if (!hits.length) {
      const li = el('li');
      li.append(el('button', 'No titles found'));
      list.append(li);
    }
  }

  box.addEventListener('input', suggest);
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = list.querySelector('button');
      if (first && first.textContent !== 'No titles found') first.dispatchEvent(new MouseEvent('mousedown'));
    }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrap')) list.replaceChildren();
  });
}

function init() {
  $('countSelect').addEventListener('change', e => {
    count = Number(e.target.value);
    show(current, false);
  });

  $('randomBtn').addEventListener('click', () => show(Math.floor(Math.random() * T.length), true));

  EXAMPLES.forEach(name => {
    const i = indexOfTitle(name);
    if (i < 0) return;
    const b = el('button', name, 'chip');
    b.addEventListener('click', () => show(i, true));
    $('examples').append(b);
  });

  const m = DATA.metrics;
  const kpi = (value, label) => {
    const d = el('div', undefined, 'kpi');
    d.append(el('strong', value), el('span', label));
    return d;
  };
  $('metrics').append(
    kpi(T.length.toLocaleString(), 'Titles'),
    kpi(DATA.features.toLocaleString(), 'Features (TF-IDF columns)'),
    kpi(m['precision@10'], 'Precision@10'),
    kpi(m['avg_jaccard'], 'Average genre overlap'),
    kpi(m['same_type_rate'], 'Same-type rate'),
    kpi(m['avg_similarity'], 'Average similarity')
  );

  setupSearch();
  const start = indexOfTitle('Ganglands');
  show(start >= 0 ? start : 0, false);
}

init();