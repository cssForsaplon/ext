((() => {
  if (!chrome.runtime || chrome.runtime.id === 'ext-loader')
    return;
  window.addEventListener('message', e => {
    const d = e.data;
    if (e.source !== window || !d || d.__extTrReq !== true)
      return;
    const reply = r => window.postMessage({
      __extTrRes: true,
      id: d.id,
      text: r.text,
      src: r.src,
      error: r.error
    }, '*');
    try {
      chrome.runtime.sendMessage({
        type: 'ext-translate',
        text: d.text,
        from: d.from,
        to: d.to
      }, res => {
        reply(res || { error: 'ext' });
      });
    } catch (_) {
      reply({ error: 'ext' });
    }
  });
})());
((() => {
  const SKIN_BASE = location.origin + '/skins/';
  let panel, titleEl, titleText, listEl;
  let lastKey = '';
  let leaderboard = [];
  let lbEl = null;
  let lbSearchAt = 0;
  let lastPos = '';
  let spectators = null;
  let maxPlayers = null;
  let inMenu = 0;
  const roster = new Map();
  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || !e.data.__ext)
      return;
    update(e.data);
  });
  function skinUrl(skin) {
    if (!skin)
      return '';
    if (/^https?:\/\//i.test(skin)) {
      if (/^https:\/\/skins-selfeed\.duckdns\.org\/s\/?$/i.test(skin))
        return SKIN_BASE + '4908c425741a031914050d31';
      const sf = /^https:\/\/skins-selfeed\.duckdns\.org\/s\/([A-Za-z0-9_-]{1,64})$/i.exec(skin);
      if (sf)
        return SKIN_BASE + sf[1];
      const m = /^https:\/\/skins\.(?:mavor|vanis)\.io\/s\/([A-Za-z0-9_-]{1,64})$/.exec(skin);
      return m ? SKIN_BASE + m[1] : skin;
    }
    const id = skin.replace(/^\/skins\//, '');
    return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? SKIN_BASE + id : '';
  }
  function colorCss(c) {
    return typeof c === 'string' && /^#?[0-9a-f]{6}$/i.test(c) ? '#' + c.replace(/^#/, '') : '';
  }
  let server = null;
  function update(msg) {
    if (msg.server && msg.server !== server) {
      server = msg.server;
      roster.clear();
      closeMenu();
    }
    leaderboard = msg.leaderboard || [];
    spectators = msg.spectators;
    maxPlayers = msg.max;
    const now = Date.now();
    const list = msg.players || [];
    const seenPids = list.filter(p => p.state === 'play' || p.state === 'idle').length;
    inMenu = typeof msg.total === 'number' ? Math.max(0, msg.total - (msg.ownConns || 1) - seenPids) : 0;
    if (!list.length && !leaderboard.length) {
      roster.clear();
      render();
      return;
    }
    const RANK = {
      play: 3,
      idle: 2,
      gone: 1
    };
    const groups = new Map();
    const mine = new Set();
    for (const p of list) {
      if (p.state === 'self' && p.name !== 'Unnamed')
        mine.add(p.name + '|' + (p.skin || ''));
    }
    for (const k of mine)
      roster.delete(k);
    for (const p of list) {
      if (p.bot || !p.name || !RANK[p.state])
        continue;
      const key = p.name + '|' + (p.skin || '');
      if (mine.has(key))
        continue;
      let g = groups.get(key);
      if (!g)
        groups.set(key, g = {
          name: p.name,
          skin: p.skin || '',
          color: p.color || '',
          state: 'gone',
          count: 0,
          unsure: true,
          pids: []
        });
      if (!p.unsure && p.state !== 'gone')
        g.unsure = false;
      if (p.pid && p.state !== 'gone')
        g.pids.push(p.pid);
      if (RANK[p.state] > RANK[g.state])
        g.state = p.state;
      if (p.state !== 'gone')
        g.count++;
      if (!g.color && p.color)
        g.color = p.color;
    }
    for (const [key, g] of groups) {
      const r = roster.get(key);
      if (!r) {
        if (g.state !== 'gone')
          roster.set(key, {
            key,
            name: g.name,
            skin: g.skin,
            color: g.color,
            state: g.state,
            online: true,
            count: g.count,
            leftAt: 0,
            joinedAt: now,
            unsure: g.unsure,
            pids: g.pids
          });
        continue;
      }
      r.unsure = g.unsure;
      if (g.pids.length)
        r.pids = g.pids;
      r.color = g.color || r.color;
      r.count = g.count;
      setState(r, g.state, now);
    }
    for (const [key, r] of roster)
      if (r.online && !groups.has(key))
        roster.delete(key);
    render();
  }
  function setState(r, state, now) {
    if (state === 'gone' && r.state !== 'gone')
      r.leftAt = now;
    if (state !== 'gone')
      r.leftAt = 0;
    r.state = state;
    r.online = state !== 'gone';
  }
  function render() {
    const rank = new Map(leaderboard.map((n, i) => [
      n,
      i
    ]));
    const order = {
      play: 0,
      idle: 1
    };
    const online = [...roster.values()].filter(r => r.online).sort((a, b) => order[a.state] - order[b.state] || (rank.get(a.name) ?? 999) - (rank.get(b.name) ?? 999) || a.joinedAt - b.joinedAt || a.name.localeCompare(b.name));
    const left = [...roster.values()].filter(r => !r.online).sort((a, b) => b.leftAt - a.leftAt);
    const rows = [
      ...online,
      ...left
    ];
    const key = JSON.stringify([
      rows.map(r => [
        r.key,
        r.online,
        r.state,
        r.count,
        r.color,
        !!r.unsure,
        (r.pids || []).join()
      ]),
      maxPlayers,
      inMenu
    ]);
    if (key === lastKey)
      return;
    lastKey = key;
    renderPanel(rows);
    const data = {
      count: online.reduce((n, r) => n + 1, 0),
      max: maxPlayers,
      spectators,
      players: online.map(r => ({ name: r.name }))
    };
    chrome.runtime.sendMessage({
      type: 'players',
      data
    }).catch(() => {
    });
  }
  function injectStyles() {
    if (document.getElementById('ext-style'))
      return;
    const st = document.createElement('style');
    st.id = 'ext-style';
    st.textContent = `
html:not(.ext-playing) #ext-panel,html:not(.ext-playing) #ext-menu{display:none !important}
#ext-panel{position:fixed;right:8px;top:340px;z-index:2147483000;width:190px;box-sizing:border-box;
  padding:8px 6px 8px 12px;background:rgba(17,17,17,.88);border-radius:4px;color:#fff;font-family:inherit;
  font-size:14px;line-height:1.3;user-select:none;contain:content}
#ext-panel .sp-title{font-size:18px;white-space:nowrap;display:flex;align-items:center;gap:6px}
#ext-panel{transition:background-color .3s ease,box-shadow .3s ease}
#ext-panel.collapsed{background-color:transparent !important;box-shadow:none !important;pointer-events:none}
#ext-panel .sp-title-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;transition:opacity .2s ease}
#ext-panel.collapsed .sp-title-text{opacity:0}
#ext-panel .sp-toggle{all:unset;flex:0 0 auto;width:22px;height:22px;display:flex;align-items:center;justify-content:center;
  border-radius:6px;cursor:pointer;color:rgba(255,255,255,.75);pointer-events:auto;
  transition:background-color .3s ease,color .15s,box-shadow .3s ease}
#ext-panel .sp-toggle:hover{background-color:rgba(255,255,255,.1);color:#fff}
#ext-panel.collapsed .sp-toggle{background-color:rgba(17,17,17,.88);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.4)}
#ext-panel.collapsed .sp-toggle:hover{background-color:rgba(40,40,40,.95)}
#ext-panel .sp-toggle svg{width:14px;height:14px;transition:transform .3s cubic-bezier(.4,0,.2,1)}
#ext-panel.collapsed .sp-toggle svg{transform:rotate(90deg)}
#ext-panel .sp-body{display:grid;grid-template-rows:1fr;margin-top:4px;opacity:1;
  transition:grid-template-rows .3s cubic-bezier(.4,0,.2,1),opacity .25s ease,margin-top .3s cubic-bezier(.4,0,.2,1)}
#ext-panel .sp-body > .sp-list{min-height:0}
#ext-panel.collapsed .sp-body{grid-template-rows:0fr;opacity:0;margin-top:0}
#ext-panel .sp-list{max-height:220px;overflow-y:auto;overscroll-behavior:contain;padding-right:6px;
  scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.25) transparent}
#ext-panel .sp-list::-webkit-scrollbar{width:5px}
#ext-panel .sp-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.25);border-radius:3px}
#ext-panel .sp-row{display:flex;align-items:center;gap:6px;margin:3px 0;padding:1px 2px;transition:opacity .4s}
#ext-panel .sp-av{flex:0 0 20px;width:20px;height:20px;border-radius:50%;box-sizing:border-box;
  border:2px solid #2ecc40;box-shadow:0 0 6px rgba(46,204,64,.7);background:#333;overflow:hidden}
#ext-panel .sp-row.left .sp-av{border-color:#e53935;box-shadow:0 0 6px rgba(229,57,53,.7)}
#ext-panel .sp-row.unsure .sp-av{border-color:#8a8a8a;box-shadow:none}
#ext-panel .sp-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
#ext-panel .sp-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1;font-size:13px}
#ext-panel .sp-name b{font-weight:700}
#ext-panel .sp-id{color:rgba(255,255,255,.5);font-weight:400}
/* in the menu (not playing): dimmed name, like the server list in old clients */
#ext-panel .sp-row.menu .sp-name b{opacity:.45}
#ext-panel .sp-row.unsure{opacity:.6}
#ext-panel .sp-row.left{opacity:.5}
#ext-panel .sp-row.left .sp-name b{color:#ff8a80;text-decoration:line-through;text-decoration-color:rgba(229,57,53,.8)}
#ext-panel .sp-x{flex:0 0 auto;font-size:11px;opacity:.6}
#ext-panel .sp-muted{opacity:.6;font-size:12px;margin-top:4px}
#ext-panel .sp-row{cursor:pointer;border-radius:4px}
#ext-panel .sp-row:hover{background:rgba(255,255,255,.08)}
#ext-panel .sp-row.sp-menu{cursor:default;opacity:.85}
#ext-panel .sp-row.sp-menu:hover{background:none}
#ext-panel .sp-row.sp-menu .sp-av{border-style:dashed;background:transparent}
#ext-panel .sp-row.sp-menu .sp-name{opacity:.45}
#ext-menu{position:fixed;z-index:2147483600;min-width:130px;padding:6px;box-sizing:border-box;
  background:rgba(17,17,17,.75);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  border:1px solid rgba(255,255,255,.12);border-radius:6px;color:#fff;font-family:inherit;font-size:13px;
  box-shadow:0 4px 14px rgba(0,0,0,.45);user-select:none}
#ext-menu .sm-name{padding:2px 6px 5px;opacity:.7;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}
#ext-menu button{all:unset;display:block;width:100%;box-sizing:border-box;padding:5px 8px;border-radius:4px;cursor:pointer}
#ext-menu button:hover{background:rgba(255,255,255,.12)}
#ext-menu button:disabled{opacity:.4;cursor:default;background:none}
#ext-menu button.sm-clear{color:#ff8a80}`;
    (document.head || document.documentElement).appendChild(st);
  }
  function createPanel() {
    injectStyles();
    panel = document.createElement('div');
    panel.id = 'ext-panel';
    titleEl = document.createElement('div');
    titleEl.className = 'sp-title';
    titleText = document.createElement('span');
    titleText.className = 'sp-title-text';
    const toggle = document.createElement('button');
    toggle.className = 'sp-toggle';
    toggle.title = 'Collapse / expand';
    toggle.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';
    toggle.addEventListener('click', e => {
      e.stopPropagation();
      const c = !panel.classList.contains('collapsed');
      panel.classList.toggle('collapsed', c);
      closeMenu();
      try {
        localStorage.setItem('extPanelCollapsed', c ? '1' : '0');
      } catch (_) {
      }
    });
    titleEl.append(titleText, toggle);
    listEl = document.createElement('div');
    listEl.className = 'sp-list';
    const body = document.createElement('div');
    body.className = 'sp-body';
    body.appendChild(listEl);
    try {
      if (localStorage.getItem('extPanelCollapsed') === '1')
        panel.classList.add('collapsed');
    } catch (_) {
    }
    panel.addEventListener('wheel', e => {
      e.stopPropagation();
      closeMenu();
    }, { passive: true });
    panel.addEventListener('mousedown', e => e.stopPropagation());
    listEl.addEventListener('click', e => {
      const row = e.target.closest('.sp-row');
      if (!row)
        return;
      const r = roster.get(row.dataset.key);
      if (r)
        openMenu(r, row);
    });
    panel.append(titleEl, body);
    document.body.appendChild(panel);
  }
  let menu = null;
  function closeMenu() {
    if (menu)
      menu.remove();
    menu = null;
  }
  function skinCopyLink(skin) {
    if (!skin)
      return '';
    const SITE = 'https://skins-selfeed.duckdns.org/s/';
    if (skin === SITE)
      return SITE + '4908c425741a031914050d31';
    const m = /^(?:https?:\/\/skins\.(?:mavor|vanis)\.io\/s\/|https?:\/\/[^/]+\/skins\/|\/skins\/)?([A-Za-z0-9_-]{1,64})$/.exec(String(skin));
    if (!m)
      return String(skin);
    return (/^[a-f0-9]{24}$/i.test(m[1]) ? SITE : 'https://skins.mavor.io/s/') + m[1];
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }
  function openMenu(r, row) {
    closeMenu();
    menu = document.createElement('div');
    menu.id = 'ext-menu';
    const nm = document.createElement('div');
    nm.className = 'sm-name';
    nm.textContent = r.name;
    const link = skinCopyLink(r.skin);
    const copy = document.createElement('button');
    copy.textContent = link ? 'Copy skin link' : 'No skin';
    copy.disabled = !link;
    copy.addEventListener('click', async () => {
      copy.textContent = await copyText(link) ? 'Copied \u2713' : 'Copy failed';
      setTimeout(closeMenu, 700);
    });
    const copyNick = document.createElement('button');
    copyNick.textContent = 'Copy nick';
    copyNick.addEventListener('click', async () => {
      copyNick.textContent = await copyText(r.name) ? 'Copied \u2713' : 'Copy failed';
      setTimeout(closeMenu, 700);
    });
    menu.append(nm, copy, copyNick);
    if (!r.online) {
      const clear = document.createElement('button');
      clear.className = 'sm-clear';
      clear.textContent = 'Clear';
      clear.addEventListener('click', () => {
        roster.delete(r.key);
        closeMenu();
        lastKey = '';
        render();
      });
      menu.appendChild(clear);
    }
    menu.addEventListener('mousedown', e => e.stopPropagation());
    document.body.appendChild(menu);
    const rr = row.getBoundingClientRect();
    const mr = menu.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    menu.style.left = Math.max(4, pr.left - mr.width - 6) + 'px';
    menu.style.top = Math.min(Math.max(4, rr.top - 4), window.innerHeight - mr.height - 4) + 'px';
  }
  document.addEventListener('mousedown', e => {
    if (menu && !menu.contains(e.target))
      closeMenu();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape')
      closeMenu();
  }, true);
  let drawn = new Map();
  function renderPanel(rows) {
    if (!document.body)
      return;
    if (!panel || !panel.isConnected)
      createPanel();
    titleText.textContent = '';
    const scroll = listEl.scrollTop;
    const next = [], now = new Map();
    for (const r of rows) {
      const sig = JSON.stringify([
        r.name,
        r.skin,
        r.color,
        r.online,
        r.state,
        r.count,
        !!(r.online && r.unsure),
        (r.pids || []).join()
      ]);
      const old = drawn.get(r.key);
      if (old && old.sig === sig && !(old.failedAt && Date.now() - old.failedAt > 30000)) {
        now.set(r.key, old);
        next.push(old.row);
        continue;
      }
      const item = {
        sig,
        row: null,
        failedAt: 0
      };
      const row = item.row = document.createElement('div');
      row.className = 'sp-row' + (r.online ? (r.state === 'play' ? ' playing' : ' menu') + (r.unsure ? ' unsure' : '') : ' left');
      if (r.online && r.unsure)
        row.title = 'In the menu, and the server\'s counter says someone left: may have left';
      row.dataset.key = r.key;
      const av = document.createElement('div');
      av.className = 'sp-av';
      const col = colorCss(r.color);
      if (col)
        av.style.backgroundColor = col;
      const url = skinUrl(r.skin);
      if (url) {
        const img = document.createElement('img');
        img.src = url;
        img.alt = '';
        img.onerror = () => {
          img.remove();
          item.failedAt = Date.now();
        };
        av.appendChild(img);
      }
      const nm = document.createElement('div');
      nm.className = 'sp-name';
      const b = document.createElement('b');
      b.textContent = r.name;
      nm.appendChild(b);
      const pids = r.pids || [];
      if (pids.length) {
        const id = document.createElement('span');
        id.className = 'sp-id';
        id.textContent = ' (pid: ' + pids.join(', ') + ')';
        nm.appendChild(id);
      }
      row.append(av, nm);
      if (r.online && r.count > 1) {
        const x = document.createElement('span');
        x.className = 'sp-x';
        x.textContent = 'x' + r.count;
        row.appendChild(x);
      }
      now.set(r.key, item);
      next.push(row);
    }
    drawn = now;
    const blanks = [...listEl.querySelectorAll('.sp-menu')];
    for (let i = 0; i < Math.min(inMenu, 25); i++) {
      if (blanks[i]) {
        next.push(blanks[i]);
        continue;
      }
      const m = document.createElement('div');
      m.className = 'sp-row sp-menu';
      m.title = 'Connected to this server but sitting in the menu: the server does not tell their names';
      const av = document.createElement('div');
      av.className = 'sp-av';
      const nm = document.createElement('div');
      nm.className = 'sp-name';
      nm.textContent = '...';
      m.append(av, nm);
      next.push(m);
    }
    const keep = new Set(next);
    for (const el of [...listEl.children])
      if (!keep.has(el))
        el.remove();
    next.forEach((el, i) => {
      if (listEl.children[i] !== el)
        listEl.insertBefore(el, listEl.children[i] || null);
    });
    if (listEl.scrollTop !== scroll)
      listEl.scrollTop = scroll;
    placePanel();
  }
  function findLeaderboard() {
    if (!leaderboard.length)
      return null;
    if (lbSearchAt >= 5)
      return null;
    lbSearchAt++;
    const first = leaderboard[0];
    const lastName = leaderboard[leaderboard.length - 1];
    let best = null, bestArea = 0;
    for (const el of document.querySelectorAll('div, section, aside')) {
      if (panel && (el === panel || panel.contains(el)))
        continue;
      const t = el.textContent;
      if (!t || t.length > 600 || !t.includes(first) || !t.includes(lastName))
        continue;
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 30)
        continue;
      if (r.left < window.innerWidth * 0.5 || r.top > window.innerHeight * 0.5)
        continue;
      const area = r.width * r.height;
      if (area > bestArea) {
        best = el;
        bestArea = area;
      }
    }
    return best;
  }
  function minimapTop() {
    const mm = document.getElementById('minimap');
    const r = mm && mm.getBoundingClientRect();
    return r && r.height > 0 ? r.top - 35 : window.innerHeight - 270;
  }
  function placePanel() {
    if (!panel || !panel.isConnected)
      return;
    if (!lbEl || !lbEl.isConnected)
      lbEl = findLeaderboard();
    let top = 340, right = 8, width = 190;
    if (lbEl) {
      const r = lbEl.getBoundingClientRect();
      if (r.width > 0) {
        top = Math.round(r.bottom + 50);
        right = Math.max(0, Math.round(window.innerWidth - r.right));
        width = Math.round(Math.max(170, r.width * 0.8));
      }
    }
    const listMax = Math.max(80, Math.round(minimapTop() - top - 40 - 10));
    const pos = `${ top }|${ right }|${ width }|${ listMax }`;
    if (pos === lastPos)
      return;
    lastPos = pos;
    panel.style.top = top + 'px';
    panel.style.right = right + 'px';
    panel.style.width = width + 'px';
    listEl.style.maxHeight = listMax + 'px';
  }
  window.addEventListener('resize', () => {
    lastPos = '';
    placePanel();
  });
})());
((() => {
  const SLIDERS = [
    {
      key: 'drawDelay',
      match: (el, label) => el.classList.contains('draw-delay') || /^Draw delay/i.test(label)
    },
    {
      key: 'cameraMoveDelay',
      match: (el, label) => /^Camera panning delay/i.test(label)
    },
    {
      key: 'cameraZoomDelay',
      match: (el, label) => /^Camera zooming delay/i.test(label)
    }
  ];
  function saved(key) {
    try {
      const v = JSON.parse(localStorage.settings || '{}')[key];
      return typeof v === 'number' ? v : null;
    } catch (e) {
      return null;
    }
  }
  function patchSliders() {
    for (const el of document.querySelectorAll('input.slider[type="range"]')) {
      if (el.dataset.extPatched)
        continue;
      const row = el.parentElement;
      const label = row ? row.textContent.trim() : '';
      const def = SLIDERS.find(d => d.match(el, label));
      if (!def)
        continue;
      el.dataset.extPatched = def.key;
      el.min = '0';
      el.step = '1';
      const v = saved(def.key);
      if (v !== null) {
        el.value = String(v);
        const right = row.querySelector('.right');
        const tn = right && right.firstChild;
        if (tn && tn.nodeType === 3)
          tn.data = v + 'ms';
      }
    }
  }
  let queued = false;
  new MutationObserver(() => {
    if (queued)
      return;
    queued = true;
    const work = () => {
      queued = false;
      patchSliders();
    };
    const ov = document.getElementById('overlay');
    if (ov && ov.style.display === 'none')
      setTimeout(work, 1000);
    else
      requestAnimationFrame(work);
  }).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
  patchSliders();
})());
((() => {
  const KEY = 'extAccounts';
  const TOKEN_RE = /^[a-f0-9]{64}$/i;
  let open = false;
  const load = async () => (await chrome.storage.local.get(KEY))[KEY] || [];
  const save = list => chrome.storage.local.set({ [KEY]: list });
  const currentToken = () => {
    const t = localStorage.getItem('vanisToken');
    return TOKEN_RE.test(t || '') ? t : null;
  };
  const checked = new Map();
  async function checkToken(token, fresh) {
    const c = checked.get(token);
    if (c && !fresh && Date.now() - c.at < 60000)
      return c.res;
    let res;
    try {
      const r = await fetch('/api/me', {
        headers: {
          Accept: 'application/json',
          Authorization: 'Vanis ' + token
        },
        cache: 'no-store'
      });
      if (r.status === 401)
        res = {
          ok: false,
          expired: true
        };
      else if (!r.ok)
        res = {
          ok: false,
          expired: false
        };
      else {
        const me = await r.json().catch(() => ({}));
        res = {
          ok: true,
          id: String(me.discordId || me.discord_id || me.id || '')
        };
      }
    } catch (e) {
      res = {
        ok: false,
        expired: false
      };
    }
    checked.set(token, {
      at: Date.now(),
      res
    });
    return res;
  }
  const isLoader = !!(chrome.runtime && chrome.runtime.id === 'ext-loader');
  let sessRid = 0;
  let sessErr = '';
  const sessWait = new Map();
  if (isLoader) {
    window.addEventListener('message', e => {
      const d = e.data;
      if (!d || d.__extSessRes !== true)
        return;
      const done = sessWait.get(d.rid);
      if (done) {
        sessWait.delete(d.rid);
        sessErr = d.ok ? '' : String(d.err || '');
        done(!!d.ok);
      }
    });
  }
  function session(op, id) {
    if (!id)
      return Promise.resolve(false);
    if (!isLoader) {
      try {
        return chrome.runtime.sendMessage({
          type: 'ext-session',
          op,
          id: String(id)
        }).then(r => !!(r && r.ok), () => false);
      } catch (_) {
        return Promise.resolve(false);
      }
    }
    return new Promise(resolve => {
      const rid = ++sessRid;
      sessWait.set(rid, resolve);
      window.postMessage({
        __extSessReq: true,
        rid,
        op,
        id: String(id)
      }, '*');
      setTimeout(() => {
        if (!sessWait.has(rid))
          return;
        sessWait.delete(rid);
        resolve(false);
      }, 6000);
    });
  }
  async function sessionAccount() {
    try {
      const r = await fetch('/api/me', {
        headers: { Accept: 'application/json' },
        credentials: 'include',
        cache: 'no-store'
      });
      if (!r.ok)
        return null;
      const me = await r.json().catch(() => ({}));
      const id = String(me.discordId || me.discord_id || me.id || '');
      return id ? {
        id,
        name: me.discord_name || me.perk_name_picked || 'another account'
      } : null;
    } catch (_) {
      return null;
    }
  }
  let sessionMismatch = '';
  let sessionSavedFor = '';
  async function rememberCurrent() {
    const token = currentToken();
    const nameEl = document.querySelector('.account-wrapper .account-name');
    if (!token || !nameEl)
      return;
    const name = nameEl.textContent.trim();
    const avatar = document.querySelector('.account-wrapper img.avatar')?.src || '';
    if (!name)
      return;
    const me = await checkToken(token);
    const id = me.ok ? me.id : '';
    if (id) {
      const sess = await sessionAccount();
      if (sess && sess.id === id) {
        sessionMismatch = '';
        if (sessionSavedFor !== id) {
          sessionSavedFor = id;
          session('save', id);
        }
      } else {
        sessionMismatch = sess ? sess.name : '';
        if (sessionMismatch && isLoader)
          await session('probe', id);
      }
      render();
    }
    const list = await load();
    let i = list.findIndex(a => a.token === token);
    if (i < 0 && id)
      i = list.findIndex(a => a.id && a.id === id);
    if (i < 0)
      i = list.findIndex(a => !a.id && a.name === name);
    const old = i >= 0 ? list[i] : null;
    if (old && old.token === token && old.name === name && old.avatar === avatar && !old.expired && (old.id || '') === id)
      return;
    const acc = {
      token,
      name,
      avatar,
      id: id || old && old.id || ''
    };
    if (i >= 0)
      list[i] = acc;
    else
      list.push(acc);
    await save(list);
    sessionStorage.removeItem('extRelogin');
  }
  function injectStyles() {
    if (document.getElementById('ext-acc-style'))
      return;
    const st = document.createElement('style');
    st.id = 'ext-acc-style';
    st.textContent = `
/* taller profile box: the menu column is a grid, its 2nd row (profile) goes 146px -> 176px */
div:has(> .account-wrapper){grid-template-rows:110px 176px 360px !important}
.account-wrapper .account > div:first-child{white-space:nowrap;margin-bottom:10px}
.account-wrapper .account .player-info{width:calc(100% - 92px);max-width:none;vertical-align:top;white-space:normal}
.account-wrapper .account .player-info .account-name{padding-right:20px;overflow-wrap:anywhere;white-space:normal;line-height:1.15}
/* row of buttons under the XP: previous / next account, account list */
.account .ext-acc-row{display:flex;gap:6px;margin-top:5px}
.account .ext-acc-arrow,.account .ext-acc-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:22px;
  border-radius:5px;background:rgba(255,255,255,.12);font-size:12px;cursor:pointer;opacity:.9;user-select:none}
.account .ext-acc-btn{font-size:14px}
.account .ext-acc-arrow:hover,.account .ext-acc-btn:hover{background:rgba(255,255,255,.25);opacity:1}
.account-wrapper .ext-acc-login{display:inline-block;margin-top:6px;font-size:13px;cursor:pointer;opacity:.75;user-select:none}
.account-wrapper .ext-acc-login:hover{opacity:1}
.account-wrapper.ext-acc-open{position:relative}
.account-wrapper.ext-acc-open > :not(.ext-acc-list){display:none !important}
.ext-acc-list{height:100%;box-sizing:border-box;display:flex;flex-direction:column;font-size:13px;user-select:none;text-align:left}
.ext-acc-list .sa-head{display:flex;align-items:center;margin:0 0 4px 2px}
.ext-acc-list .sa-title{flex:1;opacity:.6;font-size:12px}
.ext-acc-list .sa-back{cursor:pointer;opacity:.75;padding:0 6px;font-size:15px}
.ext-acc-list .sa-back:hover{opacity:1}
.ext-acc-list .sa-items{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.25) transparent}
.ext-acc-list .sa-row{display:flex;align-items:center;gap:8px;padding:3px 6px;border-radius:4px;cursor:pointer}
.ext-acc-list .sa-row:hover{background:rgba(255,255,255,.1)}
.ext-acc-list .sa-row.cur{cursor:default;background:rgba(46,204,64,.15)}
.ext-acc-list .sa-av{flex:0 0 20px;width:20px;height:20px;border-radius:50%;background:#5865f2 center/cover no-repeat}
.ext-acc-list .sa-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ext-acc-list .sa-x{opacity:.4;padding:0 4px}
.ext-acc-list .sa-x:hover{opacity:1;color:#ff8a80}
.ext-acc-list .sa-empty{opacity:.6;padding:2px 6px}
.ext-acc-list .sa-row.expired{opacity:.55}
.account-wrapper .ext-acc-hint{margin-top:6px;font-size:12px;color:#fdd835}
.ext-acc-list .sa-add{padding:3px 6px;border-radius:4px;cursor:pointer;opacity:.8}
.ext-acc-list .sa-add:hover{background:rgba(255,255,255,.1);opacity:1}`;
    (document.head || document.documentElement).appendChild(st);
  }
  async function switchTo(token) {
    const res = await checkToken(token, true);
    const list = await load();
    const acc = list.find(a => a.token === token);
    if (res.ok || !res.expired) {
      const id = res.ok && res.id || acc && acc.id || '';
      if (id)
        await session('restore', id);
      localStorage.setItem('vanisToken', token);
      location.reload();
      return;
    }
    if (acc) {
      acc.expired = true;
      await save(list);
    }
    sessionStorage.setItem('extRelogin', acc ? acc.name : '');
    localStorage.removeItem('vanisToken');
    location.reload();
  }
  function setOpen(v) {
    open = v;
    render();
  }
  let sessToast = null;
  let sessToastFor = '';
  function hideSessionToast() {
    if (sessToast) {
      sessToast.remove();
      sessToast = null;
    }
  }
  function showSessionToast() {
    const key = sessionMismatch + '|' + (sessErr ? 'blocked' : 'relogin');
    let dismissed = '';
    try {
      dismissed = sessionStorage.getItem('extSessToastOff') || '';
    } catch (_) {
    }
    if (dismissed === key)
      return hideSessionToast();
    if (sessToast && sessToastFor === key)
      return;
    hideSessionToast();
    sessToastFor = key;
    if (!document.getElementById('ext-sess-toast-css')) {
      const st = document.createElement('style');
      st.id = 'ext-sess-toast-css';
      st.textContent = `
.ext-sess-toast{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483600;max-width:min(560px,92vw);
  display:flex;align-items:flex-start;gap:10px;padding:12px 12px 12px 15px;border-radius:12px;font:600 13px/1.4 Nunito,sans-serif;color:#fff;
  background:linear-gradient(135deg,rgba(60,30,20,.92),rgba(40,20,15,.92));border:1px solid rgba(253,216,53,.5);
  box-shadow:0 14px 40px rgba(0,0,0,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:ext-sess-in .25s ease-out}
@keyframes ext-sess-in{from{opacity:0;transform:translate(-50%,-10px)}}
.ext-sess-toast .ic{flex:none;color:#fdd835;font-size:17px;line-height:1.2}
.ext-sess-toast .tx{flex:1;min-width:0}
.ext-sess-toast .tx b{color:#fdd835}
.ext-sess-toast .x{all:unset;flex:none;cursor:pointer;width:22px;height:22px;display:flex;align-items:center;justify-content:center;
  border-radius:6px;color:rgba(255,255,255,.7);font-size:15px;line-height:1}
.ext-sess-toast .x:hover{background:rgba(255,255,255,.14);color:#fff}`;
      (document.head || document.documentElement).appendChild(st);
    }
    sessToast = document.createElement('div');
    sessToast.className = 'ext-sess-toast';
    const ic = document.createElement('span');
    ic.className = 'ic';
    ic.textContent = '\u26A0';
    const tx = document.createElement('div');
    tx.className = 'tx';
    if (sessErr) {
      tx.innerHTML = 'The game server will log you in as <b></b>. To switch it too, let Tampermonkey access cookies: ' + 'Dashboard \u2192 Settings \u2192 Config mode <b>Advanced</b> \u2192 Security \u2192 <b>Allow scripts to access cookies: All</b>, then reload.';
    } else {
      tx.innerHTML = 'The game server will log you in as <b></b>. Log in with Discord once on this account to fix switching.';
    }
    tx.querySelector('b').textContent = sessionMismatch;
    const x = document.createElement('button');
    x.className = 'x';
    x.title = 'Dismiss';
    x.textContent = '\u2715';
    x.addEventListener('click', e => {
      e.stopPropagation();
      try {
        sessionStorage.setItem('extSessToastOff', key);
      } catch (_) {
      }
      hideSessionToast();
    });
    sessToast.append(ic, tx, x);
    (document.body || document.documentElement).appendChild(sessToast);
  }
  async function fillList(box, loggedIn) {
    let list = await load();
    let changed = false;
    for (const a of list) {
      const r = await checkToken(a.token);
      if (r.ok && a.expired) {
        a.expired = false;
        changed = true;
      }
      if (!r.ok && r.expired && !a.expired) {
        a.expired = true;
        changed = true;
      }
    }
    if (changed)
      await save(list);
    list = await load();
    const cur = currentToken();
    const head = document.createElement('div');
    head.className = 'sa-head';
    const title = document.createElement('div');
    title.className = 'sa-title';
    title.textContent = 'Discord accounts';
    const back = document.createElement('span');
    back.className = 'sa-back';
    back.textContent = '\u21C4';
    back.title = 'Back';
    back.addEventListener('click', e => {
      e.stopPropagation();
      setOpen(false);
    });
    head.append(title, back);
    const items = document.createElement('div');
    items.className = 'sa-items';
    if (!list.length) {
      const e = document.createElement('div');
      e.className = 'sa-empty';
      e.textContent = 'No saved accounts yet';
      items.appendChild(e);
    }
    for (const acc of list) {
      const row = document.createElement('div');
      row.className = 'sa-row' + (acc.token === cur ? ' cur' : '');
      const av = document.createElement('div');
      av.className = 'sa-av';
      if (acc.avatar)
        av.style.backgroundImage = `url("${ acc.avatar.replace(/"/g, '%22') }")`;
      const nm = document.createElement('div');
      nm.className = 'sa-name';
      nm.textContent = acc.name + (acc.token === cur ? '  \u2713' : acc.expired ? '  (log in again)' : '');
      if (acc.expired && acc.token !== cur)
        row.classList.add('expired');
      const x = document.createElement('span');
      x.className = 'sa-x';
      x.textContent = '\u2715';
      x.title = 'Forget this account';
      x.addEventListener('click', async e => {
        e.stopPropagation();
        await save((await load()).filter(a => a.token !== acc.token));
        if (acc.id)
          session('forget', acc.id);
        fillList(box, loggedIn);
      });
      row.append(av, nm, x);
      if (acc.token !== cur)
        row.addEventListener('click', () => switchTo(acc.token));
      items.appendChild(row);
    }
    if (loggedIn) {
      const add = document.createElement('div');
      add.className = 'sa-add';
      add.textContent = '+ Add account';
      add.title = 'Logs out here so you can log in with another Discord account';
      add.addEventListener('click', async () => {
        await rememberCurrent();
        localStorage.removeItem('vanisToken');
        location.reload();
      });
      items.appendChild(add);
    }
    box.replaceChildren(head, items);
  }
  let arrowsBusy = false;
  let arrowsCheckedAt = 0;
  async function addArrows(row) {
    if (arrowsBusy || row.querySelector('.ext-acc-arrow'))
      return;
    if (Date.now() - arrowsCheckedAt < 3000)
      return;
    arrowsCheckedAt = Date.now();
    arrowsBusy = true;
    try {
      const list = await load();
      if (list.length < 2 || !row.isConnected || row.querySelector('.ext-acc-arrow'))
        return;
      const step = async dir => {
        const all = await load();
        const cur = currentToken();
        const i = all.findIndex(a => a.token === cur);
        const next = all[((i < 0 ? 0 : i) + dir + all.length) % all.length];
        if (next && next.token !== cur)
          switchTo(next.token);
      };
      const mk = (icon, dir, title) => {
        const b = document.createElement('span');
        b.className = 'ext-acc-arrow';
        const i = document.createElement('i');
        i.className = 'fas ' + icon;
        b.appendChild(i);
        b.title = title;
        b.addEventListener('click', e => {
          e.stopPropagation();
          step(dir);
        });
        return b;
      };
      row.prepend(mk('fa-chevron-left', -1, 'Previous account'), mk('fa-chevron-right', 1, 'Next account'));
    } finally {
      arrowsBusy = false;
    }
  }
  function render() {
    const wrap = document.querySelector('.account-wrapper');
    if (!wrap)
      return;
    injectStyles();
    const account = wrap.querySelector('.account');
    const loggedIn = !!account;
    if (loggedIn) {
      const info = account.querySelector('.player-info') || account;
      let row = info.querySelector('.ext-acc-row');
      if (!row) {
        row = document.createElement('div');
        row.className = 'ext-acc-row';
        const btn = document.createElement('span');
        btn.className = 'ext-acc-btn';
        btn.textContent = '\u21C4';
        btn.title = 'Discord accounts';
        btn.addEventListener('click', e => {
          e.stopPropagation();
          setOpen(true);
        });
        row.appendChild(btn);
        info.appendChild(row);
        arrowsCheckedAt = 0;
        rememberCurrent();
      }
      addArrows(row);
      wrap.querySelector('.ext-acc-login')?.remove();
    }
    if (loggedIn && sessionMismatch)
      showSessionToast();
    else
      hideSessionToast();
    const relogin = sessionStorage.getItem('extRelogin');
    if (!loggedIn && relogin && !wrap.querySelector('.ext-acc-hint')) {
      const h = document.createElement('div');
      h.className = 'ext-acc-hint';
      h.textContent = 'Session of ' + relogin + ' has ended - log in with Discord as ' + relogin + ' to renew it';
      wrap.appendChild(h);
    }
    if (!loggedIn && !wrap.querySelector('.ext-acc-login')) {
      const btn = document.createElement('span');
      btn.className = 'ext-acc-login';
      btn.textContent = '\u21C4 Saved accounts';
      btn.addEventListener('click', e => {
        e.stopPropagation();
        setOpen(true);
      });
      wrap.appendChild(btn);
    }
    let box = wrap.querySelector('.ext-acc-list');
    wrap.classList.toggle('ext-acc-open', open);
    if (open && !box) {
      box = document.createElement('div');
      box.className = 'ext-acc-list';
      wrap.appendChild(box);
      fillList(box, loggedIn);
    } else if (!open && box) {
      box.remove();
    }
  }
  let queued = false;
  new MutationObserver(() => {
    if (queued)
      return;
    queued = true;
    const work = () => {
      queued = false;
      render();
    };
    const ov = document.getElementById('overlay');
    if (ov && ov.style.display === 'none')
      setTimeout(work, 1000);
    else
      requestAnimationFrame(work);
  }).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
  render();
})());
