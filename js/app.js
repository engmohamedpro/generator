(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const PAGE = 50;
  let COLS;
  const PLAYER_COLS = [
    ['name','Player'],['pos','Pos'],['age','Age'],['valueK','Value'],['overall','OVR'],
    ['attack','ATT'],['support','SUP'],['defence','DEF'],['goalkeeping','GK']
  ];
  const ICON_COLS = PLAYER_COLS.map(c => c[0] === 'age' ? ['era','Era'] : c).filter(c => c[0] !== 'valueK');
  COLS = PLAYER_COLS;
  let icons = false;
  let run = 0;
  let source = null, players = [], view = [], page = 0, sortKey = 'overall', sortDir = -1, selected = null;

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const money = k => !k ? '–' : k >= 1000 ? '€' + +(k / 1000).toFixed(1) + 'M' : '€' + k + 'k';
  const label = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).replace('Gk ', 'GK ');
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const status = t => $('status').textContent = t;

  /* Seasons are found by file name: data/players-YYYY.json.gz. To add a season, just add its file. */
  const FIRST_SEASON = 2026;
  const seasonName = y => String(y);
  const seasonPath = s => 'data/players-' + s + '.json.gz';
  let season = seasonName(FIRST_SEASON);

  async function findSeasons() {
    const years = [];
    for (let y = FIRST_SEASON; y <= Math.max(FIRST_SEASON, new Date().getFullYear() + 1); y++) years.push(y);
    const found = await Promise.all(years.map(async y => {
      try { return (await fetch(seasonPath(seasonName(y)), { method: 'HEAD', cache: 'no-cache' })).ok ? seasonName(y) : null; }
      catch { return null; }
    }));
    return found.filter(Boolean).reverse();
  }

  async function loadSeason(name) {
    const mine = ++run;
    $('results').hidden = true;
    status('Loading season ' + name + '…');
    try {
      const response = await fetch(seasonPath(name), { cache: 'no-cache' });
      if (!response.ok) throw new Error('the file could not be downloaded (' + response.status + ').');
      const data = await readFile(await response.blob());
      if (mine !== run) return;
      source = data; season = name;
      await build();
    } catch (e) {
      if (mine !== run) return;
      $('progress').hidden = true;
      status('Could not load season ' + name + ': ' + e.message);
    }
  }

  async function start() {
    const list = await findSeasons();
    const select = $('season');
    if (!list.length) {
      status('No season file found in the data folder.');
      return;
    }
    select.add(new Option('Choose a season', ''));
    for (const s of list) select.add(new Option(s, s));
    select.disabled = false;
    status('Choose a season to generate its players.');
  }

  async function readFile(file) {
    const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    let stream = file.stream();
    if (head[0] === 0x1f && head[1] === 0x8b) {
      if (!window.DecompressionStream) throw new Error('This browser cannot unzip .gz files. Update it or unzip the file first.');
      stream = stream.pipeThrough(new DecompressionStream('gzip'));
    }
    return JSON.parse(await new Response(stream).text());
  }

  const fresh = list => { for (const p of list) p.search = fold(p.name + ' ' + p.club); return list; };

  function show() {
    $('results').hidden = false;
    columnar = null;
    fill($('fpos'), Engine.POSITIONS);
    fill($('fnat'), [...new Set(players.map(p => p.nat))].sort());
    fill($('fera'), [...new Set(players.map(p => p.era).filter(Boolean))].sort());
    $('fera').hidden = !icons;
    selected = null;
    $('detail').replaceChildren(el('p', 'Select a player to see all attributes.', 'muted'));
    apply();
  }

  /* Image links for icons: data/icon-images.csv, one "id,name,image_url" line per player.
     They fill the img column, so the list and every download include them. */
  async function addIconImages(data) {
    const response = await fetch('data/icon-images.csv', { cache: 'no-cache' });
    if (!response.ok) return;
    const urls = new Map();
    for (const line of (await response.text()).split(/\r?\n/)) {
      const id = /^\uFEFF?"?(\d+)/.exec(line), url = /https?:\/\/.*$/.exec(line);
      if (id && url) urls.set(id[1], url[0].replace(/["',;\s]+$/, ''));
    }
    const idAt = data.cols.indexOf('id'), imgAt = data.cols.indexOf('img');
    for (const row of data.rows) if (urls.has(String(row[idAt]))) row[imgAt] = urls.get(String(row[idAt]));
  }

  async function loadIcons() {
    const mine = ++run;
    $('results').hidden = true; $('progress').hidden = true;
    status('Loading icons…');
    try {
      const response = await fetch('data/icons.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('the file could not be downloaded (' + response.status + ').');
      const data = await response.json();
      await addIconImages(data);
      if (mine !== run) return;
      source = data;
      players = fresh(Engine.readIcons(data).map(Engine.generateIcon));
      status('Icons: ' + players.length + ' players.');
      $('note').textContent = 'Names, positions, eras and team ratings come from the icons file. Detailed attributes and weak foot are generated; height, foot, styles and ratings are editorial. Birth dates and World Cups: Fjelstul World Cup Database (CC BY-SA 4.0).';
      show();
    } catch (e) {
      if (mine === run) status('Could not load the icons: ' + e.message);
    }
  }

  function setTab(toIcons) {
    if (toIcons === icons) return;
    icons = toIcons;
    COLS = icons ? ICON_COLS : PLAYER_COLS;
    sortKey = 'overall'; sortDir = -1; source = null; players = []; $('q').value = '';
    $('fpos').value = $('fnat').value = $('fera').value = '';
    $('tab-icons').setAttribute('aria-pressed', icons);
    $('tab-players').setAttribute('aria-pressed', !icons);
    $('playeropts').hidden = icons;
    if (icons) return loadIcons();
    if ($('season').value) return loadSeason($('season').value);
    run++; $('results').hidden = true; $('progress').hidden = true;
    status('Choose a season to generate its players.');
  }

  async function build() {
    if (!source || icons) return;
    const mine = ++run;
    const inputs = Engine.readDataset(source);
    const opts = { profiles: Profiles.profiles, season };
    const out = [];
    $('progress').hidden = false;
    $('results').hidden = true;
    for (let i = 0; i < inputs.length; i += 4000) {
      for (const p of inputs.slice(i, i + 4000)) out.push(Engine.generate(p, opts));
      $('progress').value = out.length / inputs.length;
      status('Generating ' + out.length.toLocaleString() + ' of ' + inputs.length.toLocaleString() + ' players…');
      await new Promise(r => setTimeout(r));
      if (mine !== run) return;
    }
    players = fresh(out);
    $('progress').hidden = true;
    status('Season ' + season + ': ' + players.length.toLocaleString() + ' players.');
    const est = k => players.filter(p => p.estimated.includes(k)).length.toLocaleString();
    $('note').textContent = 'Estimated because missing from your file: value ' + est('value') + ', height ' + est('height') + ', foot ' + est('foot') + ', age ' + est('age') + '.';
    show();
  }

  function fill(select, values) {
    const keep = select.value;
    select.length = 1;
    for (const v of values) select.add(new Option(v, v));
    select.value = values.includes(keep) ? keep : '';
  }

  function apply() {
    const q = fold($('q').value.trim()), pos = $('fpos').value, nat = $('fnat').value, era = $('fera').value;
    view = players.filter(p => (!q || p.search.includes(q)) && (!pos || p.pos === pos || p.otherPos.includes(pos)) && (!nat || p.nat === nat) && (!era || p.era === era));
    view.sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sortDir || b.valueK - a.valueK;
    });
    page = 0;
    ppage = 0;
    draw();
    preview();
  }

  /* Season photos come from the season file. Icons use their img value, or photos/<id>.jpg. */
  function photoUrl(p) {
    if (!icons) return p.photo && source.photoBase ? source.photoBase + p.photo : '';
    return p.photo || 'photos/' + p.id + '.jpg';
  }

  /* Initials stay visible until a picture loads, and remain if there is none. */
  function avatar(p, cls) {
    const box = el('span', p.name.split(/\s+/).map(w => w[0]).slice(0, 2).join(''), cls), url = photoUrl(p);
    if (url) {
      const img = el('img');
      img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
      img.onerror = () => img.remove();
      img.src = url;
      box.appendChild(img);
    }
    return box;
  }

  function draw() {
    $('head').replaceChildren(...COLS.map(([k, t]) => {
      const th = el('th', t + (k === sortKey ? (sortDir < 0 ? ' ↓' : ' ↑') : ''), k === sortKey ? 'on' : '');
      th.onclick = () => { sortDir = sortKey === k ? -sortDir : (k === 'name' || k === 'pos' ? 1 : -1); sortKey = k; apply(); };
      return th;
    }));
    const pages = Math.max(1, Math.ceil(view.length / PAGE));
    $('body').replaceChildren(...view.slice(page * PAGE, (page + 1) * PAGE).map(p => {
      const tr = el('tr', null, p === selected ? 'sel' : '');
      tr.tabIndex = 0;
      for (const [k] of COLS) {
        const td = el('td', k === 'valueK' ? money(p.valueK) : p[k]);
        if (k === 'name') {
          const who = el('div', null, 'who'), text = el('div', p.name);
          text.appendChild(el('small', p.club));
          who.append(avatar(p, 'face'), text);
          td.replaceChildren(who);
        }
        tr.appendChild(td);
      }
      tr.onclick = () => { selected = p; draw(); detail(p); if (innerWidth <= 960) $('detail').scrollIntoView({ behavior: 'smooth' }); };
      tr.onkeydown = e => { if (e.key === 'Enter') tr.onclick(); };
      return tr;
    }));
    $('page').textContent = 'Page ' + (page + 1) + ' of ' + pages + ' · ' + view.length.toLocaleString() + ' players';
    $('prev').disabled = page === 0;
    $('next').disabled = page >= pages - 1;
  }

  function detail(p) {
    const box = $('detail');
    box.replaceChildren(avatar(p, 'face big'), el('h2', p.name), el('p', (icons ? p.nats.join(' / ') : [p.club, p.nat].filter(Boolean).join(' · ')), 'muted'),
      el('p', (icons ? p.era : p.age + ' yrs') + ' · ' + p.height + ' cm · ' + p.foot + ' foot · weak foot ' + p.weakFoot + '/5' + (icons ? '' : ' · ' + money(p.valueK))));
    if (p.born) box.appendChild(el('p', 'Born ' + p.born + ' · World Cups: ' + p.worldCups.join(', '), 'muted'));
    for (const t of [p.pos, ...p.otherPos, p.role]) box.appendChild(el('span', t, 'tag'));
    const cores = el('div', null, 'cores');
    for (const [k, t] of COLS.filter(c => ['overall','attack','support','defence','goalkeeping'].includes(c[0]))) { const d = el('div'); d.append(el('b', p[k]), el('span', t)); cores.appendChild(d); }
    box.appendChild(cores);
    const groups = Object.entries(Engine.GROUPS);
    if (p.pos === 'GK') groups.unshift(groups.pop());
    for (const [title, keys] of groups) {
      if (title === 'Goalkeeping' && p.pos !== 'GK') continue;
      box.appendChild(el('h3', title));
      for (const k of keys) {
        const v = p.attrs[k], r = el('div', null, 'attr'), bar = el('i'), s = el('s');
        s.style.width = v + '%';
        s.style.background = v >= 80 ? '#35d07f' : v >= 65 ? '#a6d65a' : v >= 50 ? '#e8c35a' : '#d9735f';
        bar.appendChild(s);
        r.append(el('span', label(k)), bar, el('b', v));
        box.appendChild(r);
      }
    }
    const notes = [];
    if (p.profiled) notes.push('Uses a hand-written profile for this player.');
    if (p.estimated.length) notes.push('Estimated: ' + p.estimated.map(label).join(', ').toLowerCase() + '.');
    if (notes.length) box.appendChild(el('p', notes.join(' '), 'muted'));
  }

  function save(parts, name, type) {
    const a = el('a');
    a.href = URL.createObjectURL(new Blob(parts, { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* Preview: the real files are many megabytes, so show them a few players at a time,
     following the current search and filters. */
  const PPAGE = 10, SHORT = 12;
  let ppage = 0, columnar = null;

  /* Keys removed from downloads and previews. */
  const DROP = {
    players: ['age', 'weakFoot', 'valueK', 'role', 'estimated', 'profiled'],
    icons: ['club', 'clubId', 'age', 'weakFoot', 'valueK', 'role', 'estimated', 'profiled', 'born', 'worldCups', 'nats']
  };
  const dropped = () => icons ? DROP.icons : DROP.players;

  function columnarData() {
    const data = icons ? Engine.toIconsFile(players, source) : Engine.toColumnar(players, source, season);
    const gone = new Set(dropped());
    const keep = data.cols.map(n => !gone.has(n));
    const pick = a => a.filter((_, i) => keep[i]);
    const cols = pick(data.cols);
    return icons ? { ...data, cols, rows: data.rows.map(pick) }
                 : { ...data, cols, columns: pick(data.columns) };
  }

  function csvCell(v) {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // stop spreadsheet formula injection
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csvRows(list) {
    const stats = [['overall', p => p.overall], ['attack', p => p.attack], ['support', p => p.support],
      ['defence', p => p.defence], ['goalkeeping', p => p.goalkeeping], ...Engine.ALL.map(k => [k, p => p.attrs[k]])];
    const cols = icons
      ? [['id', p => p.id], ['name', p => p.name], ['era', p => p.era], ['nationality', p => p.nats.join(' / ')],
         ['heightCm', p => p.height], ['foot', p => p.foot], ['position', p => p.pos],
         ['otherPositions', p => p.otherPos.join(' ')], ...stats, ['imageUrl', p => p.photo]]
      : [['id', p => p.id], ['name', p => p.name], ['club', p => p.club], ['nationality', p => p.nat],
         ['heightCm', p => p.height], ['foot', p => p.foot], ['position', p => p.pos],
         ['otherPositions', p => p.otherPos.join(' ')], ...stats];
    return [cols.map(c => c[0]).join(',') + '\n',
      ...list.map(p => cols.map(([, f]) => csvCell(f(p))).join(',') + '\n')];
  }

  function columnarText(shown) {
    if (!columnar) {
      const data = columnarData();
      columnar = { data, index: new Map(players.map((p, i) => [p, i])) };
    }
    const { data, index } = columnar;
    if (icons) {                              // the icons file stores one row per player
      const { rows, ...top } = data;
      return JSON.stringify(top).slice(0, -1) + ',\n"rows":[\n' + shown.map(p => JSON.stringify(rows[index.get(p)])).join(',\n') + '\n]}';
    }
    const rows = shown.map(p => index.get(p));
    const list = a => a.length <= SHORT ? JSON.stringify(a)
      : JSON.stringify(a.slice(0, SHORT)).slice(0, -1) + ', … ' + (a.length - SHORT) + ' more]';
    const lines = Object.entries(data).filter(([k]) => k !== 'columns' && k !== 'cols')
      .map(([k, v]) => '  "' + k + '": ' + (Array.isArray(v) ? list(v) : JSON.stringify(v)));
    lines.push('  "cols": ' + JSON.stringify(data.cols));
    lines.push('  "columns": [\n' + data.cols.map((name, c) =>
      '    /* ' + name + ' */ ' + JSON.stringify(rows.map(i => data.columns[c][i]))).join(',\n') + '\n  ]');
    return '{\n' + lines.join(',\n') + '\n}';
  }

  const plain = ({ search, ...p }) => { for (const k of dropped()) delete p[k]; return p; };

  function preview() {
    if ($('preview').hidden) return;
    const kind = $('kind').value;
    const pages = Math.max(1, Math.ceil(view.length / PPAGE));
    ppage = Math.min(ppage, pages - 1);
    const shown = view.slice(ppage * PPAGE, (ppage + 1) * PPAGE);
    $('code').textContent = !shown.length ? 'No players match the current search and filters.'
      : kind === 'csv' ? csvLines(shown).join('')
      : kind === 'columnar' ? columnarText(shown)
      : JSON.stringify(shown.map(plain), null, 2);
    $('code').scrollTop = $('code').scrollLeft = 0;
    $('pinfo').textContent = 'Showing ' + shown.length + ' of ' + view.length.toLocaleString() + ' matching players.' +
      (kind === 'columnar' ? ' Long lists are shortened here.' : '') +
      ' The download contains all ' + players.length.toLocaleString() + '.';
    $('ppage').textContent = 'Page ' + (ppage + 1) + ' of ' + pages.toLocaleString();
    $('pprev').disabled = ppage === 0;
    $('pnext').disabled = ppage >= pages - 1;
    $('copy').textContent = 'Copy preview';
  }

  const csvLines = csvRows;

  async function exportAs(kind) {
    const tag = icons ? 'icons' : season;
    if (kind === 'csv') return save(['\ufeff', ...csvLines(players)], 'players-attributes-' + tag + '.csv', 'text/csv');
    const data = kind !== 'columnar' ? players.map(plain) : columnarData();
    const name = kind !== 'columnar' ? 'players-attributes-' + tag + '.json.gz'
      : icons ? 'icon_players.compact.json.gz' : 'players_' + season + '.columnar.json.gz';
    const blob = await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
    save([blob], name, 'application/gzip');
  }

  $('season').onchange = () => {
    if ($('season').value) return loadSeason($('season').value);
    run++;                                   // back to the placeholder: clear what is shown
    source = null; players = [];
    $('results').hidden = true; $('progress').hidden = true;
    status('Choose a season to generate its players.');
  };
  let timer;
  $('q').oninput = () => { clearTimeout(timer); timer = setTimeout(apply, 200); };
  $('fpos').onchange = $('fnat').onchange = $('fera').onchange = apply;
  $('tab-players').onclick = () => setTab(false);
  $('tab-icons').onclick = () => setTab(true);
  $('prev').onclick = () => { page--; draw(); };
  $('next').onclick = () => { page++; draw(); };
  $('download').onclick = () => exportAs($('kind').value);
  $('show').onclick = () => { $('preview').hidden = false; ppage = 0; preview(); };
  $('close').onclick = () => { $('preview').hidden = true; };
  $('kind').onchange = preview;
  $('pprev').onclick = () => { ppage--; preview(); };
  $('pnext').onclick = () => { ppage++; preview(); };
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('code').textContent); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Copy failed: select the text instead'; }
  };
  start();
})();
