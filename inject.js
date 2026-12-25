((() => {
  if (window.__extHooked)
    return;
  window.__extHooked = true;
  const PLAY_MS = 8000;
  const FORGET_MS = 300000;
  const NativeWS = window.WebSocket;
  const td8 = new TextDecoder('utf-8');
  const WATCH = new Uint8Array(256);
  for (const op of [
      4,
      12,
      15,
      16,
      23,
      49,
      62,
      63,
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
  class PlayerManager {
    constructor() {
      this.players = new Map();
      this.botCount = 0;
    }
    get playerCount() {
      let n = 0;
      for (const p of this.players.values())
        if (p.name && !p.bot && !p.goneAt)
          n++;
      return n;
    }
    getPlayer(pid) {
      return this.players.get(pid) || null;
    }
    entry(pid) {
      let p = this.players.get(pid);
      if (!p)
        this.players.set(pid, p = {
          pid,
          name: '',
          skin: '',
          color: '',
          bot: false,
          tagId: null,
          lastInfo: 0,
          lastPlay: 0,
          goneAt: 0
        });
      return p;
    }
    setPlayerData({pid, nickname, skin, skinUrl, perk_color, tagId, bot}, now) {
      const p = this.entry(pid);
      if (!!bot !== p.bot)
        this.botCount += bot ? 1 : -1;
      p.bot = !!bot;
      p.name = cleanName(nickname) || 'Unnamed';
      if (skin !== undefined || skinUrl !== undefined)
        p.skin = String(skinUrl || skin || '');
      if (perk_color !== undefined)
        p.color = String(perk_color || '');
      if (tagId !== undefined)
        p.tagId = tagId;
      p.lastInfo = now;
      p.goneAt = 0;
      if (p.name && p.name !== 'Unnamed') {
        for (const q of [...this.players.values()]) {
          if (q === p || q.goneAt || q.name !== p.name || q.skin !== p.skin || q.bot)
            continue;
          if (now - q.lastPlay < PLAY_MS)
            continue;
          this.removePlayer(q.pid);
        }
      }
      return p;
    }
    setPlaying(pid, now, name) {
      const known = this.players.get(pid);
      if (!known && !name) {
        this.entry(pid).lastPlay = now;
        return;
      }
      const p = known || this.entry(pid);
      p.lastPlay = now;
      if (!p.name && name)
        p.name = cleanName(name);
    }
    delayedRemovePlayer(pid, now) {
      const p = this.entry(pid);
      p.goneAt = now;
      p.lastPlay = 0;
    }
    removePlayer(pid) {
      const p = this.players.get(pid);
      if (!p)
        return;
      if (p.bot)
        this.botCount--;
      this.players.delete(pid);
    }
    sweepRemovedPlayers(now) {
      for (const p of [...this.players.values()]) {
        const done = p.goneAt ? now - p.goneAt : !p.name ? now - Math.max(p.lastInfo, p.lastPlay) : 0;
        if (done > FORGET_MS)
          this.removePlayer(p.pid);
      }
    }
    destroy() {
      this.players.clear();
      this.botCount = 0;
    }
  }
  function parse(sock, op, u) {
    const pm = sock.pm;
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
      pm.setPlayerData({
        pid,
        nickname: n.str,
        skinUrl: sk.str,
        perk_color: co.str,
        bot
      }, now);
      sock.active = true;
    } else if (op === 16) {
      const list = JSON.parse(readStr8(u, 1).str);
      if (!Array.isArray(list))
        return;
      for (const d of list)
        if (d && +d.pid)
          pm.setPlayerData({
            ...d,
            pid: +d.pid
          }, now);
      sock.active = true;
    } else if (op === 4) {
      for (let pos = 1; pos + 1 < u.length; pos += 2) {
        const pid = u16(u, pos);
        if (!pid)
          break;
        pm.delayedRemovePlayer(pid, now);
      }
    } else if (op === 246) {
      const pid = u16(u, 1);
      if (pid)
        pm.delayedRemovePlayer(pid, now);
    } else if (op === 12) {
      for (let pos = 1; pos + 1 < u.length; pos += 4) {
        const pid = u16(u, pos);
        if (!pid)
          break;
        pm.setPlaying(pid, now);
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
        pm.setPlaying(pid, now, n.str);
      }
      sock.lb = lb;
    } else if (op === 23) {
      sock.spectators = u16(u, 1);
    } else if (op === 62 && u.length === 12) {
      sock.connected = u16(u, 5);
      sock.connectedAt = now;
    } else if (op === 63 && u.length === 3) {
      sock.connected = u16(u, 1);
      sock.connectedAt = now;
    } else if (op === 254) {
      sock.stats = JSON.parse(readStr8(u, 1).str);
    }
  }
  const newSock = url => {
    const sock = {
      id: ++seq,
      url: String(url || ''),
      pm: new PlayerManager(),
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
      const p = s.pm.getPlayer(pid);
      if (!p)
        continue;
      if (p.goneAt > goneAt)
        goneAt = p.goneAt;
      if (p.lastInfo) {
        known = true;
        if (p.lastInfo > info)
          info = p.lastInfo;
      }
      if (p.lastPlay) {
        known = true;
        if (p.lastPlay > play)
          play = p.lastPlay;
      }
    }
    if (goneAt && goneAt >= info && goneAt >= play)
      return 'gone';
    if (play && now - play < PLAY_MS)
      return 'play';
    return known ? 'idle' : 'unknown';
  }
  let pruneTick = 0;
  let mismatchSince = 0, mismatchUrl = '';
  function prune(group, now) {
    for (const s of group)
      s.pm.sweepRemovedPlayers(now);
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
      for (const p of s.pm.players.values())
        if (p.name && (!all.has(p.pid) || !all.get(p.pid).skin && p.skin))
          all.set(p.pid, p);
    if (++pruneTick % 30 === 0)
      prune(group, now);
    const stateMap = new Map();
    for (const p of all.values())
      stateMap.set(p.pid, own.has(p.pid) ? 'self' : stateOf(group, p.pid, now));
    const unsure = new Set();
    if (typeof cur.connected === 'number') {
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
      if (live > limit) {
        if (!mismatchSince || mismatchUrl !== cur.url) {
          mismatchSince = now;
          mismatchUrl = cur.url;
        }
        if (now - mismatchSince > PLAY_MS + 2000) {
          if (idle.length && live - limit >= idle.length) {
            for (const pid of idle) {
              for (const s of group)
                s.pm.delayedRemovePlayer(pid, now);
              stateMap.set(pid, 'gone');
            }
          } else
            for (const pid of idle)
              unsure.add(pid);
        }
      } else
        mismatchSince = 0;
    }
    for (const p of all.values()) {
      if (p.bot || !p.name)
        continue;
      const state = stateMap.get(p.pid);
      if (state === 'unknown')
        continue;
      players.push({
        ...p,
        state,
        unsure: unsure.has(p.pid)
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
        p.unsure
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
            window.__extGame = game = a;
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
      if (/^https:\/\/skins-selfeed\.duckdns\.org\/s\/?$/i.test(skin))
        return location.origin + '/skins/' + '4908c425741a031914050d31';
      const sf = /^https:\/\/skins-selfeed\.duckdns\.org\/s\/([A-Za-z0-9_-]{1,64})$/i.exec(skin);
      if (sf)
        return location.origin + '/skins/' + sf[1];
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
  const RETRY_MS = 100;
  let sock = null, progress = -1, burst = false, timer = 0;
  const on = () => {
    try {
      return localStorage.getItem(KEY) === '1' || localStorage.getItem('extXpFarm') === '1';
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
((() => {
  if (window.__extFarmHooked)
    return;
  window.__extFarmHooked = true;
  const KEY = 'extXpFarm', SPLIT_MS = 500, FEED_MS = 2000;
  let running = false, lastSplit = 0, lastFeed = 0, badge = null;
  let pinned = null;
  const on = () => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (err) {
      return false;
    }
  };
  const ready = g => !!(g && g.Rd && g.Ua && !g.Qa && g.eb && g.eb.cb && g.wh && g.wh.readyState === 1);
  const alive = g => ready(g) && !!(g.ra && g.ra.Td);
  function mark(show) {
    if (!show) {
      if (badge)
        badge.remove();
      badge = null;
      return;
    }
    if (badge && badge.isConnected)
      return;
    if (!document.body)
      return;
    badge = document.createElement('div');
    badge.textContent = 'XP farm is on';
    badge.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147482000;pointer-events:none;padding:4px 14px;border-radius:999px;font:700 13px Nunito,sans-serif;color:#fff;background:rgba(17,17,17,.6);border:1px solid rgba(255,255,255,.18)';
    document.body.appendChild(badge);
  }
  function centre(g) {
    let x = 0, y = 0, w = 0;
    for (const id in g.Nf || {}) {
      const c = g.Mf && g.Mf[id], m = c ? c.Jf * c.Jf : 0;
      if (!(m > 0) || !Number.isFinite(m + c.Hf + c.If))
        continue;
      x += c.Hf * m;
      y += c.If * m;
      w += m;
    }
    return w ? {
      x: Math.round(x / w),
      y: Math.round(y / w)
    } : null;
  }
  function pin(g) {
    if (pinned && pinned.g === g)
      return true;
    unpin();
    const at = centre(g);
    if (!at || typeof g.ge !== 'function')
      return false;
    pinned = {
      g,
      ge: g.ge,
      ...at
    };
    const p = pinned;
    g.ge = function () {
      if (!g.Ae)
        return;
      g.Ae.Ha = p.x;
      g.Ae.Ia = p.y;
    };
    return true;
  }
  function unpin() {
    if (pinned)
      pinned.g.ge = pinned.ge;
    pinned = null;
  }
  function tick() {
    const g = window.__extGame, want = on();
    mark(want);
    try {
      if (want && alive(g)) {
        if (!pin(g))
          return;
        running = true;
        if (g.je)
          g.Rd.ee(false);
        const now = Date.now();
        if (now - lastSplit < SPLIT_MS)
          return;
        lastSplit = now;
        if (now - lastFeed >= FEED_MS) {
          lastFeed = now;
          g.Rd.be(true);
        }
        g.Rd.ne(6);
      } else if (running) {
        running = false;
        lastFeed = 0;
        unpin();
        if (!ready(g))
          return;
        g.Rd.be(false);
        if (g.bh && g.bh.showMenu)
          g.Rd.ee(true);
      }
    } catch (err) {
    }
  }
  setInterval(tick, 100);
})());
((() => {
  if (window.__extEjectHooked)
    return;
  window.__extEjectHooked = true;
  const KEY = 'extEjectSkin';
  const SIZE = 128, C = SIZE / 2;
  let skin = 'Default', tex = null, spin = 0, hooked = false;
  function star(g, points, outer, inner) {
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? inner : outer, a = Math.PI * i / points - Math.PI / 2;
      g.lineTo(C + r * Math.cos(a), C + r * Math.sin(a));
    }
    g.closePath();
  }
  const TAU = Math.PI * 2;
  function disc(g, r, fill, x = C, y = C) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  }
  function radial(g, inner, mid, outer, r = 58, dx = -14, dy = -16) {
    const f = g.createRadialGradient(C + dx, C + dy, 4, C, C, r);
    f.addColorStop(0, inner);
    f.addColorStop(0.55, mid);
    f.addColorStop(1, outer);
    return f;
  }
  function shine(g, x = C - 18, y = C - 22, rx = 16, ry = 8) {
    g.fillStyle = 'rgba(255,255,255,.45)';
    g.beginPath();
    g.ellipse(x, y, rx, ry, -0.6, 0, TAU);
    g.fill();
  }
  function starSkin(g, glow, light, mid, dark) {
    g.shadowColor = glow;
    g.shadowBlur = 14;
    star(g, 5, 56, 24);
    const f = g.createRadialGradient(C, C - 8, 4, C, C, 58);
    f.addColorStop(0, light);
    f.addColorStop(0.45, mid);
    f.addColorStop(1, dark);
    g.fillStyle = f;
    g.fill();
    g.shadowBlur = 0;
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.stroke();
  }
  function gem(g, light, mid, dark) {
    const top = 22, belt = 48, bottom = 112, w = 52, tw = 30;
    g.shadowColor = mid;
    g.shadowBlur = 12;
    g.beginPath();
    g.moveTo(C - tw, top);
    g.lineTo(C + tw, top);
    g.lineTo(C + w, belt);
    g.lineTo(C, bottom);
    g.lineTo(C - w, belt);
    g.closePath();
    const f = g.createLinearGradient(0, top, 0, bottom);
    f.addColorStop(0, light);
    f.addColorStop(0.4, mid);
    f.addColorStop(1, dark);
    g.fillStyle = f;
    g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,.7)';
    g.lineWidth = 2.5;
    g.stroke();
    g.beginPath();
    g.moveTo(C - w, belt);
    g.lineTo(C + w, belt);
    g.moveTo(C - tw, top);
    g.lineTo(C - 12, belt);
    g.lineTo(C, bottom);
    g.moveTo(C + tw, top);
    g.lineTo(C + 12, belt);
    g.lineTo(C, bottom);
    g.moveTo(C - 12, belt);
    g.lineTo(C, top);
    g.lineTo(C + 12, belt);
    g.strokeStyle = 'rgba(255,255,255,.35)';
    g.stroke();
  }
  function petals(g, n, len, wid, fill, rot = 0) {
    g.fillStyle = fill;
    for (let i = 0; i < n; i++) {
      g.save();
      g.translate(C, C);
      g.rotate(rot + TAU / n * i);
      g.beginPath();
      g.ellipse(0, -len / 2, wid, len / 2, 0, 0, TAU);
      g.fill();
      g.restore();
    }
  }
  const DRAW = {
    'Blue Stars': g => {
      g.shadowColor = '#4db8ff';
      g.shadowBlur = 14;
      star(g, 5, 56, 24);
      const f = g.createRadialGradient(C, C - 8, 4, C, C, 58);
      f.addColorStop(0, '#e6f6ff');
      f.addColorStop(0.45, '#5cc3ff');
      f.addColorStop(1, '#1565d8');
      g.fillStyle = f;
      g.fill();
      g.shadowBlur = 0;
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.stroke();
    },
    Hearts: g => {
      g.shadowColor = '#ff4d8d';
      g.shadowBlur = 12;
      g.beginPath();
      g.moveTo(C, 110);
      g.bezierCurveTo(10, 70, 12, 22, 46, 20);
      g.bezierCurveTo(58, 19, 64, 30, C, 38);
      g.bezierCurveTo(64, 30, 70, 19, 82, 20);
      g.bezierCurveTo(116, 22, 118, 70, C, 110);
      const f = g.createLinearGradient(0, 18, 0, 110);
      f.addColorStop(0, '#ff8fb8');
      f.addColorStop(1, '#e0185f');
      g.fillStyle = f;
      g.fill();
      g.shadowBlur = 0;
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.stroke();
    },
    Snowflakes: g => {
      g.shadowColor = '#bfe9ff';
      g.shadowBlur = 10;
      g.strokeStyle = '#f2fbff';
      g.lineCap = 'round';
      g.lineWidth = 7;
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i, cos = Math.cos(a), sin = Math.sin(a);
        const at = (d, side) => [
          C + d * cos - side * sin,
          C + d * sin + side * cos
        ];
        g.beginPath();
        g.moveTo(C, C);
        g.lineTo(...at(56, 0));
        for (const [d, w] of [
            [
              24,
              13
            ],
            [
              40,
              11
            ]
          ]) {
          g.moveTo(...at(d, 0));
          g.lineTo(...at(d + w, w));
          g.moveTo(...at(d, 0));
          g.lineTo(...at(d + w, -w));
        }
        g.stroke();
      }
    },
    Candy: g => {
      g.beginPath();
      g.arc(C, C, 58, 0, Math.PI * 2);
      g.fillStyle = '#fff';
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = '#e3263b';
      for (let i = 0; i < 8; i += 2) {
        g.beginPath();
        g.moveTo(C, C);
        g.arc(C, C, 60, Math.PI / 4 * i, Math.PI / 4 * (i + 1));
        g.closePath();
        g.fill();
      }
      g.restore();
      g.lineWidth = 4;
      g.strokeStyle = '#b5122a';
      g.beginPath();
      g.arc(C, C, 57, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.beginPath();
      g.ellipse(C - 18, C - 22, 18, 9, -0.6, 0, Math.PI * 2);
      g.fill();
    },
    Coins: g => {
      const f = g.createRadialGradient(C - 14, C - 16, 6, C, C, 60);
      f.addColorStop(0, '#fff3a6');
      f.addColorStop(0.55, '#f5c330');
      f.addColorStop(1, '#b77a06');
      g.beginPath();
      g.arc(C, C, 58, 0, Math.PI * 2);
      g.fillStyle = f;
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = '#a86c00';
      g.stroke();
      g.beginPath();
      g.arc(C, C, 44, 0, Math.PI * 2);
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(140,90,0,.55)';
      g.stroke();
      star(g, 5, 26, 11);
      g.fillStyle = '#fff6c2';
      g.fill();
    },
    'Neon Rings': g => {
      g.shadowColor = '#3dfff2';
      g.shadowBlur = 18;
      g.lineWidth = 12;
      g.strokeStyle = '#3dfff2';
      g.beginPath();
      g.arc(C, C, 46, 0, Math.PI * 2);
      g.stroke();
      g.shadowBlur = 0;
      g.lineWidth = 4;
      g.strokeStyle = '#e9fffe';
      g.stroke();
    },
    'Gold Stars': g => starSkin(g, '#ffcf3d', '#fffbe0', '#ffd23d', '#c77d00'),
    'Galaxy Stars': g => starSkin(g, '#b45cff', '#f6e6ff', '#a15cff', '#4b1aa8'),
    Fire: g => {
      g.shadowColor = '#ff7a1a';
      g.shadowBlur = 16;
      const flame = (s, fill) => {
        g.beginPath();
        g.moveTo(C, C - 56 * s);
        g.bezierCurveTo(C + 18 * s, C - 26 * s, C + 50 * s, C - 4 * s, C + 40 * s, C + 26 * s);
        g.bezierCurveTo(C + 32 * s, C + 52 * s, C - 32 * s, C + 52 * s, C - 40 * s, C + 26 * s);
        g.bezierCurveTo(C - 50 * s, C - 4 * s, C - 18 * s, C - 26 * s, C, C - 56 * s);
        g.fillStyle = fill;
        g.fill();
      };
      flame(1, '#ff4b1f');
      g.shadowBlur = 0;
      g.translate(0, 14);
      flame(0.68, '#ffa31a');
      g.translate(0, 10);
      flame(0.38, '#fff07a');
    },
    'Water Drops': g => {
      g.beginPath();
      g.moveTo(C, 8);
      g.bezierCurveTo(C + 22, 44, C + 48, 64, C + 48, 82);
      g.arc(C, 82, 48, 0, Math.PI);
      g.bezierCurveTo(C - 48, 64, C - 22, 44, C, 8);
      g.fillStyle = radial(g, '#e8fbff', '#3fb6ff', '#0a5bc4', 60, -10, 18);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.stroke();
      shine(g, C - 16, 78, 9, 15);
    },
    Leaves: g => {
      g.save();
      g.translate(C, C);
      g.rotate(-0.6);
      g.beginPath();
      g.moveTo(0, -58);
      g.bezierCurveTo(40, -30, 40, 30, 0, 58);
      g.bezierCurveTo(-40, 30, -40, -30, 0, -58);
      const f = g.createLinearGradient(-30, 0, 30, 0);
      f.addColorStop(0, '#2e9e3e');
      f.addColorStop(1, '#8de36a');
      g.fillStyle = f;
      g.fill();
      g.strokeStyle = '#e9ffd9';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, -50);
      g.lineTo(0, 54);
      for (const y of [
          -26,
          -4,
          18
        ]) {
        g.moveTo(0, y);
        g.lineTo(20, y - 14);
        g.moveTo(0, y);
        g.lineTo(-20, y - 14);
      }
      g.stroke();
      g.restore();
    },
    Flowers: g => {
      petals(g, 5, 56, 18, '#ff7ab6');
      petals(g, 5, 40, 11, '#ffc2dd', TAU / 10);
      disc(g, 14, radial(g, '#fff6a8', '#ffd23d', '#e09a00', 16, -3, -3));
    },
    Moons: g => {
      g.shadowColor = '#fff1a8';
      g.shadowBlur = 14;
      g.beginPath();
      g.arc(C, C, 52, 0, TAU);
      g.arc(C + 24, C - 14, 44, 0, TAU, true);
      g.fillStyle = radial(g, '#fffbe6', '#ffe680', '#e0b52a', 60, -20, 0);
      g.fill('evenodd');
    },
    Suns: g => {
      g.fillStyle = '#ffb21a';
      for (let i = 0; i < 12; i++) {
        g.save();
        g.translate(C, C);
        g.rotate(TAU / 12 * i);
        g.beginPath();
        g.moveTo(-8, -38);
        g.lineTo(0, -60);
        g.lineTo(8, -38);
        g.fill();
        g.restore();
      }
      disc(g, 38, radial(g, '#fffbd6', '#ffd84a', '#ff9a1a', 40, -10, -10));
    },
    Diamonds: g => gem(g, '#e8fbff', '#5ad7ff', '#1d6fd8'),
    Rubies: g => gem(g, '#ffd6de', '#ff3d5e', '#8e0a24'),
    Emeralds: g => gem(g, '#dcffe9', '#2fe07c', '#0a7a3a'),
    Lightning: g => {
      g.shadowColor = '#ffe94a';
      g.shadowBlur = 16;
      g.beginPath();
      g.moveTo(74, 6);
      g.lineTo(28, 70);
      g.lineTo(58, 70);
      g.lineTo(48, 122);
      g.lineTo(100, 52);
      g.lineTo(68, 52);
      g.closePath();
      g.fillStyle = '#ffe23a';
      g.fill();
      g.shadowBlur = 0;
      g.lineWidth = 3;
      g.strokeStyle = '#fff9c4';
      g.stroke();
    },
    Skulls: g => {
      g.fillStyle = '#f2f2f2';
      g.beginPath();
      g.arc(C, 54, 46, Math.PI * 0.85, Math.PI * 2.15);
      g.lineTo(C + 30, 104);
      g.lineTo(C - 30, 104);
      g.closePath();
      g.fill();
      g.fillStyle = '#1b1b22';
      for (const x of [
          C - 18,
          C + 18
        ]) {
        g.beginPath();
        g.ellipse(x, 58, 13, 15, 0, 0, TAU);
        g.fill();
      }
      g.beginPath();
      g.moveTo(C, 74);
      g.lineTo(C - 7, 86);
      g.lineTo(C + 7, 86);
      g.closePath();
      g.fill();
      g.fillRect(C - 20, 94, 40, 4);
      for (const x of [
          C - 10,
          C,
          C + 10
        ])
        g.fillRect(x - 1.5, 92, 3, 12);
    },
    Smileys: g => {
      disc(g, 56, radial(g, '#fff7b0', '#ffd93d', '#f0a800'));
      g.fillStyle = '#3a2a00';
      for (const x of [
          C - 18,
          C + 18
        ]) {
        g.beginPath();
        g.ellipse(x, C - 12, 6, 10, 0, 0, TAU);
        g.fill();
      }
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.strokeStyle = '#3a2a00';
      g.beginPath();
      g.arc(C, C + 4, 28, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    },
    Ornaments: g => {
      disc(g, 50, radial(g, '#ff9aa8', '#e3263b', '#7a0a18', 54), C, C + 10);
      g.strokeStyle = 'rgba(255,230,150,.85)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(C - 48, C + 2);
      g.quadraticCurveTo(C, C + 22, C + 48, C + 2);
      g.stroke();
      g.fillStyle = '#d9b24a';
      g.fillRect(C - 12, 6, 24, 16);
      shine(g, C - 18, C - 8);
    },
    Gifts: g => {
      g.fillStyle = '#2f7de1';
      g.fillRect(16, 44, 96, 72);
      g.fillStyle = '#3b8ff5';
      g.fillRect(10, 30, 108, 22);
      g.fillStyle = '#ffd23d';
      g.fillRect(C - 8, 30, 16, 86);
      g.fillRect(10, 36, 108, 10);
      g.beginPath();
      g.ellipse(C - 18, 22, 18, 10, 0.5, 0, TAU);
      g.ellipse(C + 18, 22, 18, 10, -0.5, 0, TAU);
      g.fill();
    },
    Clovers: g => {
      g.fillStyle = '#2fbf4f';
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(C, C);
        g.rotate(TAU / 4 * i + Math.PI / 4);
        g.beginPath();
        g.arc(-12, -26, 18, 0, TAU);
        g.arc(12, -26, 18, 0, TAU);
        g.moveTo(-28, -20);
        g.lineTo(0, 4);
        g.lineTo(28, -20);
        g.fill();
        g.restore();
      }
      disc(g, 8, '#a8f08a');
    },
    Planets: g => {
      g.save();
      g.translate(C, C);
      g.rotate(-0.35);
      g.lineWidth = 7;
      g.strokeStyle = '#ffd59a';
      g.beginPath();
      g.ellipse(0, 0, 60, 16, 0, Math.PI, TAU);
      g.stroke();
      g.restore();
      disc(g, 36, radial(g, '#ffe8c2', '#ff9a4a', '#b0451a', 40, -10, -10));
      g.save();
      g.translate(C, C);
      g.rotate(-0.35);
      g.beginPath();
      g.ellipse(0, 0, 60, 16, 0, 0, Math.PI);
      g.stroke();
      g.restore();
    },
    Donuts: g => {
      g.beginPath();
      g.arc(C, C, 56, 0, TAU);
      g.arc(C, C, 18, 0, TAU, true);
      g.fillStyle = '#d9954a';
      g.fill('evenodd');
      g.beginPath();
      g.arc(C, C, 48, 0, TAU);
      g.arc(C, C, 22, 0, TAU, true);
      g.fillStyle = '#ff8fc8';
      g.fill('evenodd');
      const sprinkles = [
        '#fff',
        '#4dd2ff',
        '#ffe23a',
        '#7dff8a'
      ];
      for (let i = 0; i < 16; i++) {
        const a = TAU / 16 * i + 0.2, r = 34 + i % 3 * 4;
        g.save();
        g.translate(C + r * Math.cos(a), C + r * Math.sin(a));
        g.rotate(a * 3);
        g.fillStyle = sprinkles[i % 4];
        g.fillRect(-4, -1.5, 8, 3);
        g.restore();
      }
    },
    Bubbles: g => {
      const f = g.createRadialGradient(C, C, 30, C, C, 58);
      f.addColorStop(0, 'rgba(180,230,255,.08)');
      f.addColorStop(0.8, 'rgba(160,200,255,.35)');
      f.addColorStop(1, 'rgba(255,170,240,.75)');
      disc(g, 56, f);
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(255,255,255,.8)';
      g.stroke();
      shine(g, C - 20, C - 24, 14, 7);
      disc(g, 5, 'rgba(255,255,255,.8)', C + 26, C + 22);
    },
    Eyes: g => {
      disc(g, 56, radial(g, '#ffffff', '#f1f1f1', '#c9c9d2'));
      disc(g, 26, radial(g, '#9fe6ff', '#2a9bd8', '#0b4c7a', 28, 0, 0));
      disc(g, 12, '#0a0a12');
      disc(g, 5, 'rgba(255,255,255,.9)', C - 8, C - 8);
      g.strokeStyle = 'rgba(220,40,60,.45)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (const a of [
          0.3,
          1.6,
          2.9,
          4.2,
          5.4
        ]) {
        g.moveTo(C + 54 * Math.cos(a), C + 54 * Math.sin(a));
        g.lineTo(C + 36 * Math.cos(a + 0.2), C + 36 * Math.sin(a + 0.2));
      }
      g.stroke();
    }
  };
  const SPIN = {
    'Blue Stars': 1.2,
    'Gold Stars': 1.2,
    'Galaxy Stars': 1.2,
    Snowflakes: 0.8,
    Candy: 2,
    Suns: 0.6,
    Flowers: 0.7,
    Clovers: 0.7,
    Donuts: 1
  };
  let previews = null;
  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || e.data.extEject !== 'previews?')
      return;
    if (!previews) {
      previews = Object.keys(DRAW).map(name => {
        const c = document.createElement('canvas');
        c.width = c.height = SIZE;
        DRAW[name](c.getContext('2d'));
        return [
          name,
          c.toDataURL('image/png')
        ];
      });
    }
    window.postMessage({
      extEject: 'previews',
      list: previews
    }, '*');
  });
  function makeTexture(name) {
    const c = document.createElement('canvas');
    c.width = c.height = SIZE;
    DRAW[name](c.getContext('2d'));
    return window.PIXI.Texture.from(c);
  }
  function readSkin() {
    let v = 'Default';
    try {
      v = localStorage.getItem(KEY) || 'Default';
    } catch (err) {
    }
    if (!DRAW[v])
      v = 'Default';
    if (v === skin)
      return;
    skin = v;
    if (tex) {
      const old = tex;
      setTimeout(() => old.destroy(true), 2000);
    }
    tex = v === 'Default' || !window.PIXI ? null : makeTexture(v);
    spin = SPIN[v] || 0;
  }
  function hook() {
    const g = window.__extGame;
    if (hooked || !g || !g.Jb)
      return;
    const cell = g.Jb.find(m => m && m.vd === 3 && m.Dd);
    if (!cell)
      return;
    const proto = Object.getPrototypeOf(cell);
    const base = proto.Ff;
    if (typeof base !== 'function')
      return;
    hooked = true;
    proto.Ff = function (...a) {
      const r = base.apply(this, a);
      const sp = this.Dd;
      if (!sp)
        return r;
      if (tex) {
        if (sp.texture !== tex) {
          sp.texture = tex;
          sp.width = sp.height = 2 * (this.Sc || this.Jf || 0);
        }
        sp.rotation = spin ? (performance.now() / 1000 * spin + (this.Uc || 0)) % (Math.PI * 2) : 0;
      } else if (sp.texture !== this.Ab) {
        sp.texture = this.Ab;
        sp.width = sp.height = 2 * (this.Sc || this.Jf || 0);
        sp.rotation = 0;
      }
      return r;
    };
  }
  setInterval(() => {
    readSkin();
    hook();
  }, 500);
})());
