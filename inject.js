((() => {
  if (window.__extHooked)
    return;
  window.__extHooked = true;
  const PLAY_MS = 8000;
  const COUNT_FRESH_MS = 30000;
  const FORGET_MS = 300000;
  const NativeWS = window.WebSocket;
  const td8 = new TextDecoder('utf-8');
  const WATCH = new Uint8Array(256);
  for (const op of [
      12,
      15,
      23,
      49,
      62,
      246,
      254
    ])
    WATCH[op] = 1;
  const sockets = new Set();
  let seq = 0;
  const u16 = (u, p) => u[p] | u[p + 1] << 8;
  function readStr8(u, pos) {
    let end = pos;
    while (end < u.length && u[end] !== 0)
      end++;
    return {
      str: td8.decode(u.subarray(pos, end)),
      pos: end + 1
    };
  }
  function cleanName(s) {
    return String(s || '').replace(/[\uFFFD\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '').trim();
  }
  function parse(sock, op, u) {
    const players = sock.players;
    const now = Date.now();
    if (op === 15) {
      if (u.length < 4)
        return;
      const pid = u16(u, 1);
      if (!pid)
        return;
      const n = readStr8(u, 3);
      const sk = readStr8(u, n.pos);
      const co = readStr8(u, sk.pos);
      const bot = co.pos + 1 < u.length ? !!u[co.pos + 1] : false;
      const name = cleanName(n.str) || 'Unnamed';
      players.set(pid, {
        pid,
        name,
        skin: sk.str,
        color: co.str,
        bot
      });
      sock.lastInfo.set(pid, now);
      sock.gone.delete(pid);
      sock.active = true;
    } else if (op === 246) {
      const pid = u16(u, 1);
      if (pid) {
        sock.gone.set(pid, now);
        sock.lastPlay.delete(pid);
      }
    } else if (op === 12) {
      for (let pos = 1; pos + 1 < u.length; pos += 4) {
        const pid = u16(u, pos);
        if (!pid)
          break;
        sock.lastPlay.set(pid, now);
      }
      sock.active = true;
    } else if (op === 49) {
      const cnt = u16(u, 1);
      const lb = [];
      let pos = 5;
      for (let i = 0; i < cnt && i < 100 && pos + 1 < u.length; i++) {
        const pid = u16(u, pos);
        const n = readStr8(u, pos + 2);
        pos = n.pos;
        if (!pid)
          continue;
        lb.push(pid);
        sock.lastPlay.set(pid, now);
        if (!players.has(pid)) {
          const name = cleanName(n.str);
          if (name)
            players.set(pid, {
              pid,
              name,
              skin: '',
              color: '',
              bot: false
            });
        }
      }
      sock.lb = lb;
    } else if (op === 23) {
      sock.spectators = u16(u, 1);
    } else if (op === 62 && u.length === 12) {
      sock.connected = u16(u, 5);
      sock.connectedAt = now;
    } else if (op === 254) {
      sock.stats = JSON.parse(readStr8(u, 1).str);
    }
  }
  const newSock = url => {
    const sock = {
      id: ++seq,
      url: String(url || ''),
      players: new Map(),
      lastInfo: new Map(),
      lastPlay: new Map(),
      gone: new Map(),
      lb: [],
      spectators: null,
      stats: null,
      active: false
    };
    sockets.add(sock);
    return sock;
  };
  const feed = (sock, d) => {
    if (!(d instanceof ArrayBuffer) || d.byteLength === 0)
      return;
    const u = new Uint8Array(d);
    if (!WATCH[u[0]])
      return;
    try {
      parse(sock, u[0], u);
    } catch (err) {
    }
  };
  const known = new WeakMap();
  if (typeof NativeWS === 'function') {
    class HookedWS extends NativeWS {
      constructor(...args) {
        super(...args);
        const sock = newSock(args[0]);
        known.set(this, sock);
        this.addEventListener('message', e => feed(sock, e.data));
        this.addEventListener('close', () => {
          sockets.delete(sock);
          changed = true;
        });
      }
    }
    window.WebSocket = HookedWS;
  }
  try {
    const desc = Object.getOwnPropertyDescriptor(MessageEvent.prototype, 'data');
    const getData = desc && desc.get;
    const seen = new WeakSet();
    const isSocket = t => !!t && typeof t.url === 'string' && 'binaryType' in t && 'bufferedAmount' in t;
    if (getData) {
      Object.defineProperty(MessageEvent.prototype, 'data', {
        configurable: true,
        enumerable: desc.enumerable,
        get() {
          const d = getData.call(this);
          const t = this.target;
          if (isSocket(t) && !seen.has(this)) {
            seen.add(this);
            let sock = known.get(t);
            if (!sock) {
              sock = newSock(t.url);
              sock.viaEvent = true;
              known.set(t, sock);
              t.addEventListener('close', () => {
                sockets.delete(sock);
                changed = true;
              });
            }
            if (sock.viaEvent)
              feed(sock, d);
          }
          return d;
        }
      });
    }
  } catch (err) {
  }
  function stateOf(group, pid, now) {
    let goneAt = 0, info = 0, play = 0, known = false;
    for (const s of group) {
      const g = s.gone.get(pid);
      if (g > goneAt)
        goneAt = g;
      const i = s.lastInfo.get(pid);
      if (i !== undefined) {
        known = true;
        if (i > info)
          info = i;
      }
      const p = s.lastPlay.get(pid);
      if (p !== undefined) {
        known = true;
        if (p > play)
          play = p;
      }
    }
    if (goneAt && goneAt >= info && goneAt >= play)
      return 'gone';
    if (play && now - play < PLAY_MS)
      return 'play';
    return known ? 'idle' : 'unknown';
  }
  let watchUrl = '';
  let watchers = [];
  const idleSince = new Map();
  const prevState = new Map();
  function updateWatchers(group, all, own, now, url, stateMap) {
    if (url !== watchUrl) {
      watchUrl = url;
      watchers = [];
      idleSince.clear();
      prevState.clear();
    }
    const states = new Map();
    for (const p of all.values()) {
      if (p.bot || own.has(p.pid))
        continue;
      const st = stateMap.get(p.pid);
      states.set(p.pid, st);
      if (st === 'idle' && prevState.get(p.pid) !== 'idle')
        idleSince.set(p.pid, now);
      prevState.set(p.pid, st);
    }
    watchers = watchers.filter(pid => states.get(pid) === 'idle');
    let count = 0;
    for (const s of group)
      count += s.spectators || 0;
    if (watchers.length < count) {
      const cands = [...states].filter(([pid, st]) => st === 'idle' && !watchers.includes(pid)).map(([pid]) => pid).sort((a, b) => (idleSince.get(b) || 0) - (idleSince.get(a) || 0));
      while (watchers.length < count && cands.length)
        watchers.push(cands.shift());
    }
    while (watchers.length > count)
      watchers.pop();
    return new Set(watchers);
  }
  function lastHeard(group, pid) {
    let t = 0;
    for (const s of group) {
      const i = s.lastInfo.get(pid);
      if (i > t)
        t = i;
      const p = s.lastPlay.get(pid);
      if (p > t)
        t = p;
    }
    return t;
  }
  let pruneTick = 0;
  function prune(group, now) {
    for (const s of group) {
      for (const pid of s.players.keys()) {
        const t = Math.max(s.lastInfo.get(pid) || 0, s.lastPlay.get(pid) || 0, s.gone.get(pid) || 0);
        if (now - t > FORGET_MS) {
          s.players.delete(pid);
          s.lastInfo.delete(pid);
          s.lastPlay.delete(pid);
          s.gone.delete(pid);
        }
      }
      for (const [pid, t] of s.lastPlay)
        if (!s.players.has(pid) && now - t > FORGET_MS)
          s.lastPlay.delete(pid);
      for (const [pid, t] of s.gone)
        if (!s.players.has(pid) && now - t > FORGET_MS)
          s.gone.delete(pid);
    }
  }
  let changed = false;
  let lastKey = '';
  setInterval(() => {
    let cur = null;
    for (const s of sockets)
      if (s.active && (!cur || s.id > cur.id))
        cur = s;
    if (!cur) {
      if (changed) {
        changed = false;
        lastKey = '';
        window.postMessage({
          __ext: true,
          players: [],
          leaderboard: [],
          spectators: null,
          max: null
        }, '*');
      }
      return;
    }
    changed = false;
    const now = Date.now();
    const players = [];
    const own = window.__extOwnPids || new Set();
    const group = [...sockets].filter(s => s.active && s.url === cur.url);
    const all = new Map();
    for (const s of group)
      for (const p of s.players.values())
        if (!all.has(p.pid) || !all.get(p.pid).skin && p.skin)
          all.set(p.pid, p);
    if (++pruneTick % 30 === 0)
      prune(group, now);
    const stateMap = new Map();
    for (const p of all.values())
      stateMap.set(p.pid, own.has(p.pid) ? 'self' : stateOf(group, p.pid, now));
    if (typeof cur.connected === 'number' && now - (cur.connectedAt || 0) < COUNT_FRESH_MS) {
      const limit = Math.max(0, cur.connected - group.length);
      let live = 0;
      const idle = [];
      for (const p of all.values()) {
        if (p.bot || !p.name)
          continue;
        const st = stateMap.get(p.pid);
        if (st === 'play')
          live++;
        else if (st === 'idle') {
          live++;
          idle.push(p.pid);
        }
      }
      let extra = live - limit;
      if (extra > 0) {
        idle.sort((a, b) => lastHeard(group, a) - lastHeard(group, b));
        for (let i = 0; i < idle.length && extra > 0; i++, extra--)
          stateMap.set(idle[i], 'unknown');
      }
    }
    const watching = updateWatchers(group, all, own, now, cur.url, stateMap);
    for (const p of all.values()) {
      if (p.bot || !p.name)
        continue;
      const state = stateMap.get(p.pid);
      if (state === 'unknown')
        continue;
      players.push({
        ...p,
        state,
        watching: watching.has(p.pid)
      });
    }
    const leaderboard = cur.lb.map(pid => all.get(pid)?.name).filter(Boolean);
    const msg = {
      __ext: true,
      server: cur.url,
      players,
      leaderboard,
      spectators: cur.spectators,
      max: cur.stats && cur.stats.playersLimit ? cur.stats.playersLimit : null,
      total: typeof cur.connected === 'number' ? cur.connected : null,
      ownConns: group.length
    };
    const key = JSON.stringify([
      cur.url,
      players.map(p => [
        p.pid,
        p.name,
        p.skin,
        p.color,
        p.state,
        p.watching
      ]),
      leaderboard,
      msg.spectators,
      msg.max,
      msg.total,
      msg.ownConns
    ]);
    if (key === lastKey)
      return;
    lastKey = key;
    window.postMessage(msg, '*');
  }, 1000);
})());
((() => {
  if (window.__extCardHooked)
    return;
  window.__extCardHooked = true;
  let game = null;
  const WRAP = [
    'world',
    'info',
    'leaderboard',
    'minimap',
    'activePid',
    'identify'
  ];
  function hookCompat() {
    const C = window.VanisCompat;
    if (!C || C.__extWrapped)
      return !!C;
    for (const k of WRAP) {
      const f = C[k];
      if (typeof f !== 'function')
        continue;
      C[k] = function (...args) {
        for (const a of args)
          if (a && typeof a === 'object' && a.Ya && a.Rd)
            game = a;
        return f.apply(this, args);
      };
    }
    C.__extWrapped = true;
    return true;
  }
  const hookTimer = setInterval(() => {
    if (hookCompat())
      clearInterval(hookTimer);
  }, 200);
  window.__extOwnPids = new Set();
  let ownUrl = '';
  setInterval(() => {
    if (!game || !game.Ya)
      return;
    const url = game.wh && game.wh.url || '';
    if (url !== ownUrl) {
      ownUrl = url;
      window.__extOwnPids = new Set();
    }
    const own = window.__extOwnPids;
    if (game.zb)
      own.add(game.zb);
    try {
      for (const p of Object.values(game.Ya.zc || {}))
        if (p && p.yb && p.Ga)
          own.add(p.Ga);
    } catch (err) {
    }
  }, 250);
  function skinLink(skin) {
    if (!skin)
      return '';
    if (/^https?:\/\//i.test(skin)) {
      const m = /^https:\/\/skins\.(?:mavor|vanis)\.io\/s\/([A-Za-z0-9_-]{1,64})$/.exec(skin);
      return m ? location.origin + '/skins/' + m[1] : skin;
    }
    const id = String(skin).replace(/^\/skins\//, '');
    return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? location.origin + '/skins/' + id : '';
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
  let card = null;
  function closeCard() {
    if (card)
      card.remove();
    card = null;
  }
  function injectStyles() {
    if (document.getElementById('ext-card-style'))
      return;
    const st = document.createElement('style');
    st.id = 'ext-card-style';
    st.textContent = `
#ext-card{position:fixed;z-index:2147483600;min-width:150px;max-width:220px;padding:12px 14px;box-sizing:border-box;
  background:rgba(17,17,17,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.12);
  border-radius:8px;color:#fff;font-family:inherit;font-size:14px;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.45);
  animation:ext-card-in .12s ease-out}
@keyframes ext-card-in{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}
#ext-card .sc-av{width:64px;height:64px;margin:0 auto 8px;border-radius:50%;background:#333 center/cover no-repeat;
  border:2px solid rgba(255,255,255,.25)}
#ext-card .sc-name{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px}
#ext-card .sc-pid{font-size:11px;opacity:.5;margin-bottom:8px}
#ext-card button{all:unset;display:block;width:100%;box-sizing:border-box;padding:6px 8px;border-radius:5px;cursor:pointer;
  background:rgba(255,255,255,.1);font-size:13px;text-align:center}
#ext-card button:hover{background:rgba(255,255,255,.2)}
#ext-card button:disabled{opacity:.4;cursor:default}`;
    (document.head || document.documentElement).appendChild(st);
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
  function openCard(player, x, y) {
    closeCard();
    injectStyles();
    const rawSkin = player.wb || player.vb && player.vb.skin || '';
    const link = skinLink(rawSkin);
    const copyLink = skinCopyLink(rawSkin);
    card = document.createElement('div');
    card.id = 'ext-card';
    const av = document.createElement('div');
    av.className = 'sc-av';
    if (player.Rb) {
      av.style.backgroundColor = player.Rb;
      av.style.borderColor = player.Rb;
    }
    if (link)
      av.style.backgroundImage = `url("${ link.replace(/"/g, '%22') }")`;
    const nm = document.createElement('div');
    nm.className = 'sc-name';
    nm.textContent = player.lb || '(no name)';
    const pid = document.createElement('div');
    pid.className = 'sc-pid';
    pid.textContent = 'pid ' + player.Ga;
    const btn = document.createElement('button');
    btn.textContent = link ? 'Copy skin link' : 'No skin';
    btn.disabled = !link;
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      btn.textContent = await copyText(copyLink) ? 'Copied \u2713' : 'Copy failed';
      setTimeout(closeCard, 700);
    });
    card.append(av, nm, pid, btn);
    card.addEventListener('mousedown', e => e.stopPropagation());
    card.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
    });
    document.body.appendChild(card);
    const r = card.getBoundingClientRect();
    card.style.left = Math.min(x + 8, window.innerWidth - r.width - 8) + 'px';
    card.style.top = Math.min(y + 8, window.innerHeight - r.height - 8) + 'px';
  }
  function playerUnderMouse() {
    if (!game)
      return null;
    try {
      const cell = game.Rd.xe();
      const p = cell && cell.ag;
      return p && p.Ga && !p.yb ? p : null;
    } catch (err) {
      return null;
    }
  }
  document.addEventListener('mousedown', e => {
    if (e.button !== 2 || !(e.target instanceof HTMLCanvasElement))
      return;
    if (!playerUnderMouse())
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener('mouseup', e => {
    if (e.button !== 2 || !(e.target instanceof HTMLCanvasElement) || !card)
      return;
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener('contextmenu', e => {
    if (!game || !(e.target instanceof HTMLCanvasElement))
      return;
    const player = playerUnderMouse();
    if (!player)
      return closeCard();
    e.preventDefault();
    openCard(player, e.clientX, e.clientY);
  }, true);
  const KEEP = [
    {
      key: 'drawDelay',
      field: 'Gf',
      store: 'extDrawDelay'
    },
    {
      key: 'cameraMoveDelay',
      field: 'qh',
      store: 'extCameraMoveDelay'
    },
    {
      key: 'cameraZoomDelay',
      field: 'rh',
      store: 'extCameraZoomDelay'
    }
  ];
  function wanted(k) {
    const raw = localStorage.getItem(k.store);
    const v = Number(raw);
    return raw !== null && Number.isFinite(v) && v >= 0 ? v : null;
  }
  const effective = v => v <= 0 ? 0.001 : v;
  document.addEventListener('input', e => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || !Number.isFinite(t.valueAsNumber))
      return;
    const k = KEEP.find(x => x.key === t.dataset.extPatched);
    if (!k)
      return;
    localStorage.setItem(k.store, String(t.valueAsNumber));
    setTimeout(keepDelays, 0);
  }, true);
  function keepDelays() {
    if (!game || !game.T)
      return;
    let saved = null;
    try {
      saved = JSON.parse(localStorage.settings || '{}');
    } catch (err) {
    }
    let dirty = false;
    for (const k of KEEP) {
      const want = wanted(k);
      if (want === null || typeof game.T[k.field] !== 'number')
        continue;
      if (game.T[k.field] !== effective(want))
        game.T[k.field] = effective(want);
      if (saved && saved[k.key] !== want) {
        saved[k.key] = want;
        dirty = true;
      }
    }
    if (dirty)
      localStorage.settings = JSON.stringify(saved);
  }
  setInterval(keepDelays, 500);
  document.addEventListener('mousedown', e => {
    if (card && !card.contains(e.target))
      closeCard();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape')
      closeCard();
  }, true);
})());
((() => {
  if (window.__extIceHooked)
    return;
  window.__extIceHooked = true;
  const KEY = 'extAutoIce';
  const NEEDED = 8;
  const RETRY_MS = 200;
  let sock = null, progress = -1, burst = false, timer = 0;
  const on = () => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (err) {
      return false;
    }
  };
  const press = () => {
    try {
      sock.iceEscape();
    } catch (err) {
    }
  };
  function stop() {
    clearInterval(timer);
    timer = 0;
    progress = -1;
    burst = false;
    sock = null;
  }
  function work() {
    if (!sock || sock.readyState !== 1)
      return stop();
    if (!on())
      return;
    if (!burst) {
      burst = true;
      for (let i = progress; i < NEEDED; i++)
        press();
    } else
      press();
  }
  function receive(s, state) {
    const p = state && state.progress;
    if (!Number.isInteger(p) || !s || typeof s.iceEscape !== 'function')
      return;
    if (p < 0 || p >= NEEDED)
      return stop();
    if (sock !== s)
      stop();
    sock = s;
    progress = p;
    if (timer)
      return;
    timer = setInterval(work, RETRY_MS);
    work();
  }
  function hook() {
    const C = window.VanisIceCamp;
    if (!C || typeof C.receive !== 'function')
      return false;
    if (C.__extWrapped)
      return true;
    window.VanisIceCamp = {
      ...C,
      __extWrapped: true,
      receive(s, state) {
        C.receive(s, state);
        receive(s, state);
      },
      clear(s) {
        C.clear(s);
        if (s === sock)
          stop();
      }
    };
    return true;
  }
  const t = setInterval(() => {
    if (hook())
      clearInterval(t);
  }, 200);
})());
