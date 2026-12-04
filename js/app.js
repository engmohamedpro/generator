(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const PAGE = 50;
  const COLS = [
    ['name','Player'],['pos','Pos'],['age','Age'],['valueK','Value'],['overall','OVR'],
    ['attack','ATT'],['support','SUP'],['defence','DEF'],['goalkeeping','GK']
  ];
  let run = 0;
  let source = null, players = [], view = [], page = 0, sortKey = 'overall', sortDir = -1, selected = null;

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const money = k => !k ? '–' : k >= 1000 ? '€' + +(k / 1000).toFixed(1) + 'M' : '€' + k + 'k';
  const label = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).replace('Gk ', 'GK ');
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const status = t => $('status').textContent = t;

  /* Seasons are found by file name: data/players-YYYY.json.gz. To add a season, just add its file. */
  const FIRST_SEASON = 2026;
  const seasonName = y => String(y);
  const seasonPath = s => 'data/players-' + s + '.json.gz';
  let season = seasonName(FIRST_SEASON), custom = false;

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
      source = data; season = name; custom = false;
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
      status('No season file found. Choose a file from your device.');
      document.querySelector('details').open = true;
      return;
    }
    select.add(new Option('Choose a season', ''));
    for (const s of list) select.add(new Option(s, s));
    select.disabled = false;
    if (!source) status('Choose a season to generate its players.');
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

  async function build() {
    if (!source) return;
    const mine = ++run;
    const inputs = Engine.readDataset(source);
    const opts = { profiles: Profiles.profiles, eliteSlope: Number($('slope').value), season };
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
    players = out;
    columnar = null;
    for (const p of players) p.search = fold(p.name + ' ' + p.club);
    $('progress').hidden = true;
    $('results').hidden = false;
    status('Season ' + season + (custom ? ' (your file)' : '') + ': ' + players.length.toLocaleString() + ' players.');
    const est = k => players.filter(p => p.estimated.includes(k)).length.toLocaleString();
    $('note').textContent = 'Estimated because missing from your file: value ' + est('value') + ', height ' + est('height') + ', foot ' + est('foot') + ', age ' + est('age') + '.';
    fill($('fpos'), Engine.POSITIONS);
    fill($('fnat'), [...new Set(players.map(p => p.nat))].sort());
    selected = null;
    $('detail').replaceChildren(el('p', 'Select a player to see all attributes.', 'muted'));
    apply();
  }

  function fill(select, values) {
    const keep = select.value;
    select.length = 1;
    for (const v of values) select.add(new Option(v, v));
    select.value = values.includes(keep) ? keep : '';
  }

  function apply() {
    const q = fold($('q').value.trim()), pos = $('fpos').value, nat = $('fnat').value;
    view = players.filter(p => (!q || p.search.includes(q)) && (!pos || p.pos === pos || p.otherPos.includes(pos)) && (!nat || p.nat === nat));
    view.sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sortDir || b.valueK - a.valueK;
    });
    page = 0;
    ppage = 0;
    draw();
    preview();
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
        if (k === 'name') td.appendChild(el('small', p.club));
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
    box.replaceChildren(el('h2', p.name), el('p', [p.club, p.nat].filter(Boolean).join(' · '), 'muted'),
      el('p', p.age + ' yrs · ' + p.height + ' cm · ' + p.foot + ' foot · weak foot ' + p.weakFoot + '/5 · ' + money(p.valueK)));
    for (const t of [p.pos, ...p.otherPos, p.role]) box.appendChild(el('span', t, 'tag'));
    const cores = el('div', null, 'cores');
    for (const [k, t] of COLS.slice(4)) { const d = el('div'); d.append(el('b', p[k]), el('span', t)); cores.appendChild(d); }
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

  function columnarText(shown) {
    if (!columnar) {
      const data = Engine.toColumnar(players, source, season);
      columnar = { data, index: new Map(players.map((p, i) => [p, i])) };
    }
    const { data, index } = columnar;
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

  const plain = ({ search, ...p }) => p;

  function preview() {
    if ($('preview').hidden) return;
    const kind = $('kind').value;
    const pages = Math.max(1, Math.ceil(view.length / PPAGE));
    ppage = Math.min(ppage, pages - 1);
    const shown = view.slice(ppage * PPAGE, (ppage + 1) * PPAGE);
    $('code').textContent = !shown.length ? 'No players match the current search and filters.'
      : kind === 'csv' ? Engine.toCSVLines(shown).join('')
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

  async function exportAs(kind) {
    if (kind === 'csv') return save(['﻿', ...Engine.toCSVLines(players)], 'players-attributes-' + season + '.csv', 'text/csv');
    const data = kind === 'columnar' ? Engine.toColumnar(players, source, season) : players.map(plain);
    const name = kind === 'columnar' ? 'players_' + season + '.columnar.json.gz' : 'players-attributes-' + season + '.json.gz';
    const blob = await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
    save([blob], name, 'application/gzip');
  }

  async function open(file) {
    if (!file) return;
    try {
      run++;
      status('Reading ' + file.name + '…');
      const data = await readFile(file);
      source = data; custom = true;
      const fallback = $('season').value || seasonName(FIRST_SEASON);
      $('season').value = '';
      const named = /(?<!\d)20\d\d(?!\d)/.exec(file.name);
      season = named ? named[0] : fallback;
      await build();
    } catch (e) {
      $('progress').hidden = true;
      status('Could not read this file: ' + e.message);
    }
  }

  $('file').onchange = e => open(e.target.files[0]);
  $('slope').onchange = build;
  $('season').onchange = () => {
    if ($('season').value) return loadSeason($('season').value);
    run++;                                   // back to the placeholder: clear what is shown
    source = null; players = [];
    $('results').hidden = true; $('progress').hidden = true;
    status('Choose a season to generate its players.');
  };
  const drop = $('drop');
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); open(e.dataTransfer.files[0]); };
  let timer;
  $('q').oninput = () => { clearTimeout(timer); timer = setTimeout(apply, 200); };
  $('fpos').onchange = $('fnat').onchange = apply;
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
