((() => {
  const root = document.documentElement;
  if (root.hasAttribute('data-ext-themes'))
    return;
  root.setAttribute('data-ext-themes', chrome.runtime.id);
  const STYLE_ID = 'ext-themes-css';
  const LS_KEY = 'extTheme';
  const lsGet = () => {
    try {
      return localStorage.getItem(LS_KEY);
    } catch (_) {
      return null;
    }
  };
  const lsSet = id => {
    try {
      localStorage.setItem(LS_KEY, id);
    } catch (_) {
    }
  };
  let current = THEMES.find(x => x.id === lsGet()) || THEMES[0];
  let ready = false;
  let swap = null;
  const ui = `
.themes-tabmenu .tabs .themes-tab{display:flex;align-items:center;justify-content:center}
.themes-tabmenu.themes-on .tabs .tab.active:not(.themes-tab){background:transparent !important}
.themes-tabmenu.themes-on .tabs .themes-tab{background:rgba(0,0,0,.5)}
.themes-tabmenu.themes-on #customization{display:none !important}
.themes-tabmenu .themes-pane{display:none}
.themes-tabmenu.themes-on .themes-pane{display:flex;flex:1;min-height:0;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
/* a game window opened over the menu (Replays): hide the rest of the menu, keep the theme background */
#main-container:has(.modal) > :not(:has(.modal)),
#player-container:has(> .modal) > :not(.modal),
#overlay:has(#main-container .modal) .social-container{visibility:hidden !important}
#player-container:has(> .modal){background:transparent !important;border-color:transparent !important;
  box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important}
#player-container > .modal > .overlay{background:transparent !important}
/* "csslearn" glass badge next to the Discord / Tournaments / Skins buttons */
.social-container{align-items:center}
.social-container > a{white-space:nowrap}
.themes-tag{display:inline-flex;align-items:center;gap:8px;margin-left:10px;padding:5px 14px;border-radius:999px;cursor:pointer;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(14px) saturate(160%);
  -webkit-backdrop-filter:blur(14px) saturate(160%);box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12);
  font:700 15px Nunito,sans-serif;letter-spacing:.06em;user-select:none;transition:transform .15s,background .15s}
.themes-tag:hover{transform:translateY(-1px);background:rgba(255,255,255,.12)}
.themes-tag i{color:#8ea1ff;font-size:16px}
.themes-tag span{background:linear-gradient(90deg,var(--themes-accent,#8ea1ff),#fff 55%,var(--themes-accent,#8ea1ff));
  background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:themes-shine 4s linear infinite}
.themes-tag.copied span{animation:none;background:none;color:#7ee2a8}
@keyframes themes-shine{to{background-position:200% center}}
.themes-hint{font-size:11px;color:rgba(255,255,255,.45);padding:0 8px 6px;text-align:center;flex:none}
#overlay{background-image:radial-gradient(rgba(0,17,33,calc(.75*var(--ext-bg-op,1))) 300px,rgba(0,0,0,calc(.75*var(--ext-bg-op,1)))) !important}
#overlay > canvas{opacity:var(--ext-bg-op,1) !important}
html.ext-chat-hidden .chat-container{display:none !important}
.ext-section .ext-bind-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ext-section .ext-bind{all:unset;min-width:70px;max-width:150px;box-sizing:border-box;padding:3px 10px;border-radius:7px;cursor:pointer;
  text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 12px Nunito,sans-serif;color:#fff;
  background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.16);transition:border-color .15s,background .15s}
.ext-section .ext-bind:hover{border-color:var(--themes-accent,#8ea1ff)}
.ext-section .ext-hud-reset{margin-left:6px}
html.ext-hud-edit .stats,html.ext-hud-edit .chat-container,html.ext-hud-edit #leaderboard,html.ext-hud-edit .minimap-wrapper{
  pointer-events:auto !important;cursor:move !important;outline:2px dashed var(--themes-accent,#8ea1ff);outline-offset:3px;
  border-radius:8px;background-color:color-mix(in srgb,var(--themes-accent,#8ea1ff) 10%,transparent);z-index:2147483000}
html.ext-hud-edit .stats *,html.ext-hud-edit .chat-container *,html.ext-hud-edit #leaderboard *,html.ext-hud-edit .minimap-wrapper *{cursor:move !important}
html.ext-hud-edit [data-ext-hud]::before{content:attr(data-ext-hud);position:absolute;top:-9px;left:8px;padding:2px 8px;border-radius:6px;
  font:800 11px Nunito,sans-serif;color:#fff;background:var(--themes-accent,#8ea1ff);white-space:nowrap;pointer-events:none;z-index:5}
html.ext-hud-edit .stats{position:relative}
html.ext-hud-edit [data-ext-hud]{transition:translate .14s cubic-bezier(.2,.8,.3,1),scale .18s ease,box-shadow .18s ease,filter .18s ease}
html.ext-hud-edit .ext-hud-dragging{transition:scale .18s ease,box-shadow .18s ease,filter .18s ease !important;outline-style:solid !important;scale:1.03;filter:brightness(1.08);
  box-shadow:0 18px 40px rgba(0,0,0,.5),0 0 0 1px var(--themes-accent,#8ea1ff)}
html.ext-hud-edit .ext-hud-settle{transition:translate .45s cubic-bezier(.3,1.35,.5,1),scale .25s ease,box-shadow .25s ease}
.ext-hud-tip{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483600;display:flex;align-items:center;gap:8px;
  padding:7px 8px 7px 14px;border-radius:12px;font:700 12px Nunito,sans-serif;color:#fff;
  background:rgba(var(--ext-glass-rgb,0,17,33),.7);border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 55%,transparent);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(0,0,0,.45)}
.ext-hud-tip button{all:unset;cursor:pointer;padding:4px 10px;border-radius:8px;font:800 11px Nunito,sans-serif;
  background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 25%,transparent);border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 55%,transparent)}
.ext-hud-tip button:hover{background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 45%,transparent)}
.ext-section .ext-bind.capturing{color:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff);
  background:rgba(255,255,255,.06);animation:ext-bind-pulse 1s ease-in-out infinite}
/* HUD Themes picker (Themes tab) */
.themes-pane .ext-hudt{flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding:2px 8px 10px}
.themes-pane .ext-hudt-t{font:800 11px Nunito,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.themes-pane .ext-hudt-row{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}
.themes-pane .ext-hudt-row button{all:unset;cursor:pointer;display:flex;align-items:center;gap:5px;padding:4px 9px;border-radius:8px;
  font:700 11px Nunito,sans-serif;color:#fff;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.14);transition:border-color .15s,background .15s}
.themes-pane .ext-hudt-row button:hover{border-color:var(--themes-accent,#8ea1ff)}
.themes-pane .ext-hudt-row button.sel{background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 35%,transparent);border-color:var(--themes-accent,#8ea1ff)}
.themes-pane .ext-hudt-row i{width:12px;height:12px;border-radius:3px;display:block}
/* HUD themes: leaderboard, stats, minimap */
html[class*="ext-hudt-"] #leaderboard,html[class*="ext-hudt-"] #hud .stats{box-sizing:border-box;
  transition:background .25s,border-color .25s,box-shadow .25s}
html[class*="ext-hudt-"] #leaderboard,html[class*="ext-hudt-"] #hud .stats{padding:8px 12px !important;margin:8px !important}
html.ext-hudt-glass #leaderboard,html.ext-hudt-glass #hud .stats{
  background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,0) 45%),rgba(var(--ext-glass-rgb,0,17,33),.42) !important;
  backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.12);
  border-radius:14px;box-shadow:0 12px 34px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.1)}
html.ext-hudt-neon #leaderboard,html.ext-hudt-neon #hud .stats{
  background:rgba(0,0,0,.45) !important;border:1px solid var(--themes-accent,#8ea1ff);border-radius:10px;
  box-shadow:0 0 14px color-mix(in srgb,var(--themes-accent,#8ea1ff) 70%,transparent),inset 0 0 12px color-mix(in srgb,var(--themes-accent,#8ea1ff) 30%,transparent)}
html.ext-hudt-neon #leaderboard,html.ext-hudt-neon #hud .stats{text-shadow:0 0 6px var(--themes-accent,#8ea1ff)}
html.ext-hudt-neon .leaderboard-title{color:var(--themes-accent,#8ea1ff) !important}
html.ext-hudt-minimal #leaderboard,html.ext-hudt-minimal #hud .stats{background:transparent !important;
  border:0;box-shadow:none}
html.ext-hudt-minimal #leaderboard,html.ext-hudt-minimal #hud .stats{text-shadow:0 1px 3px rgba(0,0,0,.9)}
html.ext-hudt-minimal .leaderboard-title{font-size:11px !important;letter-spacing:.14em;text-transform:uppercase;opacity:.65}
html.ext-hudt-card #leaderboard,html.ext-hudt-card #hud .stats{
  background:rgba(var(--ext-glass-rgb,0,17,33),.92) !important;border-radius:14px;border:0;
  border-left:4px solid var(--themes-accent,#8ea1ff);box-shadow:0 16px 40px rgba(0,0,0,.55)}
html.ext-hudt-card .leaderboard-title{color:var(--themes-accent,#8ea1ff) !important;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:4px;margin-bottom:4px}
html.ext-hudt-outline #leaderboard,html.ext-hudt-outline #hud .stats{
  background:rgba(0,0,0,.12) !important;border:2px solid rgba(255,255,255,.55);border-radius:10px;box-shadow:none}
html.ext-hudt-outline .leaderboard-title{letter-spacing:.06em}
/* theme switch effect */
#ext-theme-fx{position:fixed;inset:0;z-index:2147483500;pointer-events:none}
/* first-run tour */
#ext-tour{position:fixed;inset:0;z-index:2147483550;pointer-events:auto}
#ext-tour .hole{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.62);outline:2px solid var(--themes-accent,#8ea1ff);
  outline-offset:2px;transition:all .35s cubic-bezier(.2,.8,.3,1);pointer-events:none}
#ext-tour .hole.none{left:50% !important;top:42% !important;width:0 !important;height:0 !important;outline-color:transparent}
#ext-tour .card{position:fixed;width:320px;box-sizing:border-box;padding:16px 16px 12px;border-radius:16px;color:#fff;font:600 13px/1.45 Nunito,sans-serif;
  background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,0) 45%),rgba(var(--ext-glass-rgb,0,17,33),.78);
  backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);border:1px solid rgba(255,255,255,.14);
  box-shadow:0 18px 50px rgba(0,0,0,.55);transition:left .35s cubic-bezier(.2,.8,.3,1),top .35s cubic-bezier(.2,.8,.3,1);animation:ext-tour-in .3s ease-out}
@keyframes ext-tour-in{from{opacity:0;transform:translateY(8px) scale(.97)}}
#ext-tour h3{margin:0 0 6px;font:800 16px Nunito,sans-serif;color:var(--themes-accent,#8ea1ff)}
#ext-tour p{margin:0 0 12px;color:rgba(255,255,255,.88)}
#ext-tour .nav{display:flex;align-items:center;gap:6px}
#ext-tour .dots{flex:1;display:flex;gap:4px}
#ext-tour .dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.25);transition:width .2s,background .2s}
#ext-tour .dots i.on{width:16px;background:var(--themes-accent,#8ea1ff)}
#ext-tour button{all:unset;cursor:pointer;padding:5px 12px;border-radius:8px;font:800 12px Nunito,sans-serif;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16)}
#ext-tour button:hover{border-color:var(--themes-accent,#8ea1ff)}
#ext-tour button.next{background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 45%,transparent);border-color:var(--themes-accent,#8ea1ff)}
#ext-tour button.skip{background:none;border-color:transparent;opacity:.6}
#ext-tour button.skip:hover{opacity:1}
@keyframes ext-bind-pulse{50%{box-shadow:0 0 10px var(--themes-accent,#8ea1ff)}}
`;
  const OP_KEY = 'extBgOpacity';
  let bgOp = ((() => {
    try {
      const v = parseInt(localStorage.getItem(OP_KEY), 10);
      return v >= 0 && v <= 100 ? v : 100;
    } catch (_) {
      return 100;
    }
  })());
  function setOp(v) {
    bgOp = v;
    root.style.setProperty('--ext-bg-op', String(v / 100));
    try {
      localStorage.setItem(OP_KEY, String(v));
    } catch (_) {
    }
  }
  setOp(bgOp);
  function mountExt() {
    const cont = document.querySelector('.content.fade-box > .container');
    if (!cont || cont.querySelector('.ext-section'))
      return;
    const ref = cont.querySelector('.section');
    const refRow = cont.querySelector('.option-row');
    if (!ref || !refRow || !ref.querySelector('.header') || !ref.querySelector('.options'))
      return;
    const sec = ref.cloneNode(false);
    sec.classList.add('ext-section');
    const head = ref.querySelector('.header').cloneNode(false);
    head.textContent = 'Ext';
    const opts = ref.querySelector('.options').cloneNode(false);
    const row = refRow.cloneNode(true);
    row.removeAttribute('tip');
    for (const n of [...row.childNodes])
      if (n.nodeType === 3)
        n.remove();
    row.prepend(document.createTextNode('Opacity '));
    const span = row.querySelector('.right');
    const inp = row.querySelector('input');
    if (!span || !inp)
      return;
    inp.min = '0';
    inp.max = '100';
    inp.step = '1';
    inp.value = String(bgOp);
    span.textContent = bgOp + '%';
    inp.addEventListener('input', () => {
      setOp(+inp.value);
      span.textContent = inp.value + '%';
    });
    opts.appendChild(row);
    opts.appendChild(bindRow(refRow, 'Hide Chat ', BIND_KEY));
    opts.appendChild(hudRow(refRow));
    sec.append(head, opts);
    cont.prepend(sec);
  }
  const BIND_KEY = 'extHideChatBind';
  const HIDDEN_KEY = 'extChatHidden';
  const MODS = new Set([
    'ControlLeft',
    'ControlRight',
    'ShiftLeft',
    'ShiftRight',
    'AltLeft',
    'AltRight',
    'MetaLeft',
    'MetaRight'
  ]);
  const ls = {
    get: k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    set: (k, v) => {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch (_) {
      }
    }
  };
  const comboOf = e => {
    if (MODS.has(e.code))
      return null;
    const p = [];
    if (e.ctrlKey)
      p.push('Ctrl');
    if (e.altKey)
      p.push('Alt');
    if (e.shiftKey)
      p.push('Shift');
    if (e.metaKey)
      p.push('Meta');
    p.push(e.code || e.key);
    return p.join('+');
  };
  const bindLabel = b => b ? b.split('+').map(x => x.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ')).join(' + ') : 'None';
  function setChatHidden(h) {
    root.classList.toggle('ext-chat-hidden', h);
    ls.set(HIDDEN_KEY, h ? '1' : null);
  }
  setChatHidden(ls.get(HIDDEN_KEY) === '1');
  let capturing = null;
  function stopCapture() {
    if (!capturing)
      return;
    capturing.btn.classList.remove('capturing');
    capturing.btn.textContent = bindLabel(ls.get(capturing.key));
    capturing = null;
  }
  function bindRow(refRow, label, key) {
    const r = refRow.cloneNode(false);
    r.removeAttribute('tip');
    r.classList.add('ext-bind-row');
    r.append(document.createTextNode(label));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ext-bind';
    btn.title = 'Click, then press a key or combination. Esc cancels, Backspace clears';
    btn.textContent = bindLabel(ls.get(key));
    btn.addEventListener('mousedown', e => e.stopPropagation());
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (capturing)
        return stopCapture();
      capturing = {
        btn,
        key
      };
      btn.classList.add('capturing');
      btn.textContent = 'Press keys\u2026';
    });
    r.appendChild(btn);
    return r;
  }
  document.addEventListener('keydown', e => {
    if (capturing) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code === 'Escape')
        return stopCapture();
      if ((e.code === 'Backspace' || e.code === 'Delete') && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
        ls.set(capturing.key, null);
        return stopCapture();
      }
      const c = comboOf(e);
      if (!c)
        return;
      ls.set(capturing.key, c);
      return stopCapture();
    }
    if (hudEdit && e.code === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      return setHudEdit(false);
    }
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable))
      return;
    const combo = comboOf(e);
    if (!combo)
      return;
    let act = null;
    if (combo === ls.get(BIND_KEY))
      act = () => setChatHidden(!root.classList.contains('ext-chat-hidden'));
    else if (combo === ls.get(HUD_BIND))
      act = () => setHudEdit(!hudEdit);
    if (!act)
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat)
      act();
  }, true);
  const HUD_BIND = 'extHudBind';
  const HUD_POS = 'extHudPos';
  const HUD_PARTS = [
    [
      '.stats',
      'Stats'
    ],
    [
      '.chat-container',
      'Chat'
    ],
    [
      '#leaderboard',
      'Leaderboard'
    ],
    [
      '.minimap-wrapper',
      'Minimap'
    ]
  ];
  let hudPos = {};
  try {
    hudPos = JSON.parse(ls.get(HUD_POS)) || {};
  } catch (_) {
  }
  let hudEdit = false, hudTip = null, hudDrag = null;
  const hudEl = sel => document.querySelector('#hud ' + sel) || document.querySelector(sel);
  function applyHud() {
    for (const [sel, name] of HUD_PARTS) {
      const el = hudEl(sel);
      if (!el)
        continue;
      const p = hudPos[sel];
      const v = p ? p.x + 'px ' + p.y + 'px' : '';
      if (el.style.translate !== v)
        el.style.translate = v;
      if (el.dataset.extHud !== name)
        el.dataset.extHud = name;
    }
  }
  setInterval(applyHud, 500);
  const saveHud = () => ls.set(HUD_POS, Object.keys(hudPos).length ? JSON.stringify(hudPos) : null);
  function resetHud() {
    hudPos = {};
    saveHud();
    applyHud();
  }
  function setHudEdit(on) {
    hudEdit = on;
    root.classList.toggle('ext-hud-edit', on);
    applyHud();
    if (on && !hudTip) {
      hudTip = document.createElement('div');
      hudTip.className = 'ext-hud-tip';
      const txt = document.createElement('span');
      txt.textContent = 'Drag the HUD. Double-click a block to put it back. Esc to finish';
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Reset all';
      reset.addEventListener('click', resetHud);
      const done = document.createElement('button');
      done.type = 'button';
      done.textContent = 'Done';
      done.addEventListener('click', () => setHudEdit(false));
      hudTip.append(txt, reset, done);
      for (const ev of [
          'mousedown',
          'pointerdown',
          'wheel'
        ])
        hudTip.addEventListener(ev, e => e.stopPropagation());
      document.body.appendChild(hudTip);
    } else if (!on && hudTip) {
      hudTip.remove();
      hudTip = null;
    }
  }
  const partOf = t => {
    for (const [sel] of HUD_PARTS) {
      const el = t && t.closest && t.closest(sel);
      if (el)
        return [
          sel,
          el
        ];
    }
    return null;
  };
  const swallow = e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  document.addEventListener('pointerdown', e => {
    if (!hudEdit || e.button !== 0)
      return;
    const hit = partOf(e.target);
    if (!hit)
      return;
    swallow(e);
    const [sel, el] = hit;
    const p = hudPos[sel] || {
      x: 0,
      y: 0
    };
    const r = el.getBoundingClientRect();
    hudDrag = {
      sel,
      el,
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      x0: p.x,
      y0: p.y,
      r,
      cx: p.x,
      cy: p.y,
      tx: p.x,
      ty: p.y
    };
    el.classList.add('ext-hud-dragging');
    requestAnimationFrame(glide);
  }, true);
  function glide() {
    const d = hudDrag;
    if (!d)
      return;
    d.cx += (d.tx - d.cx) * 0.2;
    d.cy += (d.ty - d.cy) * 0.2;
    if (Math.abs(d.tx - d.cx) < 0.3)
      d.cx = d.tx;
    if (Math.abs(d.ty - d.cy) < 0.3)
      d.cy = d.ty;
    d.el.style.translate = d.cx.toFixed(1) + 'px ' + d.cy.toFixed(1) + 'px';
    requestAnimationFrame(glide);
  }
  document.addEventListener('pointermove', e => {
    if (!hudDrag || e.pointerId !== hudDrag.id)
      return;
    swallow(e);
    const d = hudDrag;
    let dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    dx = Math.max(30 - d.r.right, Math.min(innerWidth - 30 - d.r.left, dx));
    dy = Math.max(30 - d.r.bottom, Math.min(innerHeight - 30 - d.r.top, dy));
    hudPos[d.sel] = {
      x: Math.round(d.x0 + dx),
      y: Math.round(d.y0 + dy)
    };
    d.tx = hudPos[d.sel].x;
    d.ty = hudPos[d.sel].y;
  }, true);
  const SNAP = 28;
  const endDrag = e => {
    if (!hudDrag || e.pointerId !== hudDrag.id)
      return;
    swallow(e);
    const d = hudDrag;
    hudDrag = null;
    const p = hudPos[d.sel];
    if (p) {
      const left = d.r.left + (p.x - d.x0), top = d.r.top + (p.y - d.y0);
      const right = left + d.r.width, bottom = top + d.r.height;
      if (left < SNAP)
        p.x -= left;
      else if (innerWidth - right < SNAP)
        p.x += innerWidth - right;
      if (top < SNAP)
        p.y -= top;
      else if (innerHeight - bottom < SNAP)
        p.y += innerHeight - bottom;
      p.x = Math.round(p.x);
      p.y = Math.round(p.y);
    }
    d.el.classList.remove('ext-hud-dragging');
    d.el.classList.add('ext-hud-settle');
    if (p)
      d.el.style.translate = p.x + 'px ' + p.y + 'px';
    setTimeout(() => d.el.classList.remove('ext-hud-settle'), 380);
    saveHud();
  };
  document.addEventListener('pointerup', endDrag, true);
  document.addEventListener('pointercancel', endDrag, true);
  for (const ev of [
      'mousedown',
      'mouseup',
      'click',
      'contextmenu',
      'wheel'
    ]) {
    document.addEventListener(ev, e => {
      if (hudEdit && partOf(e.target))
        swallow(e);
    }, {
      capture: true,
      passive: false
    });
  }
  document.addEventListener('dblclick', e => {
    if (!hudEdit)
      return;
    const hit = partOf(e.target);
    if (!hit)
      return;
    swallow(e);
    delete hudPos[hit[0]];
    saveHud();
    applyHud();
  }, true);
  function hudRow(refRow) {
    const r = bindRow(refRow, 'Move HUD ', HUD_BIND);
    r.title = 'Press this key in game to drag the stats, chat, leaderboard and minimap';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'ext-bind ext-hud-reset';
    reset.textContent = 'Reset';
    reset.title = 'Put every HUD block back in its place';
    reset.addEventListener('mousedown', e => e.stopPropagation());
    reset.addEventListener('click', e => {
      e.stopPropagation();
      resetHud();
      reset.textContent = 'Done';
      setTimeout(() => reset.textContent = 'Reset', 900);
    });
    r.appendChild(reset);
    return r;
  }
  document.addEventListener('mousedown', e => {
    if (capturing && !e.target.closest('.ext-bind'))
      stopCapture();
  }, true);
  function applyCss() {
    let st = document.getElementById(STYLE_ID);
    if (!st) {
      st = document.createElement('style');
      st.id = STYLE_ID;
    }
    const glassLinks = current.bg ? `
.social-container > a{background:rgba(${ current.glass },.45) !important;border:1px solid rgba(255,255,255,.12) !important;
  border-radius:999px !important;backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);
  box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.1) !important;color:#fff !important;transition:background .15s}
.social-container > a:hover{background:${ current.accent }40 !important}
.social-container > a i{color:${ current.accent }}` : '';
    const hexRgb = h => {
      const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
      if (!m)
        return null;
      const n = parseInt(m[1], 16);
      return `${ n >> 16 & 255 },${ n >> 8 & 255 },${ n & 255 }`;
    };
    const glassRgb = current.bg && current.glass || hexRgb(current.panelA) || '0,17,33';
    const a = current.accent;
    const xpCss = a ? `
.xp-progress{background:rgba(${ glassRgb },.45) !important;border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  box-shadow:inset 0 1px 3px rgba(0,0,0,.4),0 1px 0 rgba(255,255,255,.06) !important}
.xp-progress .progress-bar{background-color:${ a } !important;
  background-image:linear-gradient(-45deg,rgba(255,255,255,.22) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.22) 50%,rgba(255,255,255,.22) 75%,transparent 75%,transparent) !important;
  background-size:28px 28px !important;box-shadow:0 0 12px ${ a }88,inset 0 1px 0 rgba(255,255,255,.3);
  animation:ext-xp-stripes 1.6s linear infinite}
@keyframes ext-xp-stripes{to{background-position:28px 0}}` : '';
    st.textContent = `:root{--themes-accent:${ current.accent || '#8ea1ff' };--ext-glass-rgb:${ glassRgb }}` + ui + glassLinks + themeCss(current) + xpCss;
    (document.head || document.documentElement).appendChild(st);
  }
  const overlay = () => document.getElementById('overlay');
  const menuShown = () => {
    const ov = overlay();
    return !!ov && ov.style.display !== 'none' && getComputedStyle(ov).display !== 'none';
  };
  function sync() {
    if (!watched || !watched.isConnected)
      return;
    const shown = menuShown();
    if (!current.bg)
      BG.remove();
    else if (shown)
      BG.play(overlay(), current);
    else
      BG.stop();
    if (swap)
      shown ? swap.wake() : swap.sleep();
  }
  let watched = null;
  const ovObserver = new MutationObserver(sync);
  function watchOverlay() {
    const ov = overlay();
    if (!ov || ov === watched)
      return;
    watched = ov;
    ovObserver.disconnect();
    ovObserver.observe(ov, {
      attributes: true,
      attributeFilter: [
        'style',
        'class'
      ]
    });
    sync();
  }
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('#play-button, #spec-button')) {
      BG.stop();
      if (swap)
        swap.sleep();
    }
  }, true);
  function mountTab() {
    const cust = document.getElementById('customization');
    const menu = cust && cust.closest('.tab-menu');
    if (!menu)
      return;
    const tabs = menu.querySelector('.tabs');
    if (!tabs || tabs.querySelector('.themes-tab'))
      return;
    menu.classList.add('themes-tabmenu');
    const tab = document.createElement('div');
    tab.className = 'tab themes-tab';
    for (const a of tabs.firstElementChild.attributes)
      if (a.name.startsWith('data-v-'))
        tab.setAttribute(a.name, '');
    tab.textContent = 'Themes';
    tabs.appendChild(tab);
    tab.addEventListener('click', () => menu.classList.add('themes-on'));
    tabs.addEventListener('click', e => {
      if (!e.target.closest('.themes-tab'))
        menu.classList.remove('themes-on');
    }, true);
    let pane = menu.querySelector('.themes-pane');
    if (!pane) {
      pane = document.createElement('div');
      pane.className = 'themes-pane';
      menu.appendChild(pane);
    }
    if (!swap)
      swap = CardSwap.create(THEMES, current.id, pick, menuShown);
    const hint = document.createElement('div');
    hint.className = 'themes-hint';
    hint.textContent = 'click a card to apply \xB7 scroll or drag to flip';
    pane.replaceChildren(swap.root, hint, hudThemePicker());
    swap.wake();
  }
  const HUDT_KEY = 'extHudTheme';
  const HUD_THEMES = [
    [
      'game',
      'Game',
      'linear-gradient(135deg,#333,#111)'
    ],
    [
      'glass',
      'Glass',
      'linear-gradient(135deg,rgba(255,255,255,.5),rgba(80,120,200,.4))'
    ],
    [
      'neon',
      'Neon',
      'var(--themes-accent,#8ea1ff)'
    ],
    [
      'minimal',
      'Minimal',
      'transparent'
    ],
    [
      'card',
      'Card',
      'linear-gradient(90deg,var(--themes-accent,#8ea1ff) 30%,#0b1424 30%)'
    ],
    [
      'outline',
      'Outline',
      'transparent'
    ]
  ];
  function setHudTheme(id) {
    for (const [k] of HUD_THEMES)
      root.classList.toggle('ext-hudt-' + k, k === id && k !== 'game');
    try {
      id === 'game' ? localStorage.removeItem(HUDT_KEY) : localStorage.setItem(HUDT_KEY, id);
    } catch (_) {
    }
  }
  setHudTheme(((() => {
    try {
      return localStorage.getItem(HUDT_KEY) || 'game';
    } catch (_) {
      return 'game';
    }
  })()));
  function hudThemePicker() {
    const box = document.createElement('div');
    box.className = 'ext-hudt';
    const t = document.createElement('div');
    t.className = 'ext-hudt-t';
    t.textContent = 'HUD Themes';
    const row = document.createElement('div');
    row.className = 'ext-hudt-row';
    const cur = () => {
      try {
        return localStorage.getItem(HUDT_KEY) || 'game';
      } catch (_) {
        return 'game';
      }
    };
    for (const [id, name, sw] of HUD_THEMES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = id;
      const i = document.createElement('i');
      i.style.background = sw;
      if (id === 'outline' || id === 'minimal')
        i.style.border = '1.5px ' + (id === 'outline' ? 'solid' : 'dashed') + ' rgba(255,255,255,.7)';
      b.append(i, document.createTextNode(name));
      b.addEventListener('click', e => {
        e.stopPropagation();
        setHudTheme(id);
        for (const x of row.children)
          x.classList.toggle('sel', x.dataset.id === id);
      });
      row.appendChild(b);
    }
    for (const x of row.children)
      x.classList.toggle('sel', x.dataset.id === cur());
    box.append(t, row);
    return box;
  }
  let fxBusy = false;
  function themeFx(t, done) {
    if (fxBusy || !document.body)
      return done();
    fxBusy = true;
    const cv = document.createElement('canvas');
    cv.id = 'ext-theme-fx';
    const dpr = 1;
    const W = innerWidth, H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    document.body.appendChild(cv);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const col = t.snowColor || t.wave || t.colors && t.colors[0] || t.glowColor || t.accent || '#8ea1ff';
    const cols = t.colors || [
      col,
      t.secondaryColor || col
    ];
    const kind = t.bg || 'plain';
    const D = kind === 'plain' ? 650 : kind === 'flux' || kind === 'fibers' ? 1100 : 950;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const parts = [];
    if (kind === 'snow')
      for (let i = 0; i < 650; i++)
        parts.push({
          x: rnd(-W * 1.2, W * 0.2),
          y: rnd(-H * 0.6, H),
          s: rnd(1.5, 6),
          v: rnd(1.1, 1.9),
          w: rnd(-0.2, 0.25),
          r: rnd(0, 6.28)
        });
    if (kind === 'flux')
      for (let i = 0; i < 140; i++)
        parts.push({
          y: rnd(-0.2, 1.2) * H,
          d: rnd(0, 0.3),
          len: rnd(0.25, 0.7) * W,
          c: cols[i % cols.length],
          wd: rnd(1, 3.5)
        });
    if (kind === 'fibers')
      for (let i = 0; i < 90; i++)
        parts.push({
          a: rnd(0, 6.28),
          d: rnd(0, 0.25),
          c: i % 3 ? col : t.secondaryColor || '#fff',
          wd: rnd(0.8, 2.6),
          k: rnd(0.7, 1.3)
        });
    let glow = null;
    if (kind === 'fibers') {
      glow = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * 0.6);
      glow.addColorStop(0, col);
      glow.addColorStop(1, 'rgba(0,0,0,.9)');
    }
    const t0 = performance.now();
    let applied = false;
    const env = p => Math.sin(Math.PI * Math.min(1, Math.max(0, p)));
    const frame = now => {
      const p = (now - t0) / D;
      if (!applied && p >= 0.5) {
        applied = true;
        done();
      }
      if (p >= 1) {
        cv.remove();
        fxBusy = false;
        return;
      }
      g.clearRect(0, 0, W, H);
      const e = env(p);
      if (kind === 'snow') {
        g.fillStyle = 'rgba(235,242,255,' + 0.55 * e + ')';
        g.fillRect(0, 0, W, H);
        g.strokeStyle = col;
        g.fillStyle = col;
        g.lineCap = 'round';
        g.shadowColor = col;
        for (const f of parts) {
          const x = f.x + p * W * 2.2 * f.v, y = f.y + p * H * 0.55 * f.v + Math.sin(p * 9 + f.r) * 14;
          const len = f.s * 3.2 * f.v;
          g.globalAlpha = Math.min(1, e * 1.6) * (0.45 + f.s / 12);
          g.shadowBlur = f.s * 1.5;
          g.lineWidth = f.s * 0.8;
          g.beginPath();
          g.moveTo(x - len, y - len * 0.25);
          g.lineTo(x, y);
          g.stroke();
          g.beginPath();
          g.arc(x, y, f.s * 0.55, 0, 6.29);
          g.fill();
        }
        g.shadowBlur = 0;
        g.globalAlpha = 1;
      } else if (kind === 'waves') {
        const top = H * (1.05 - 1.25 * e);
        const grd = g.createLinearGradient(0, top, 0, H);
        grd.addColorStop(0, col);
        grd.addColorStop(1, 'rgba(0,10,25,.95)');
        g.fillStyle = grd;
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W + 20; x += 20)
          g.lineTo(x, top + Math.sin(x / 90 + p * 14) * 26 + Math.sin(x / 37 - p * 9) * 9);
        g.lineTo(W, H);
        g.closePath();
        g.globalAlpha = 0.96;
        g.fill();
        g.globalAlpha = 1;
      } else if (kind === 'flux') {
        g.fillStyle = 'rgba(5,5,15,' + 0.78 * e + ')';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (const l of parts) {
          const q = (p - l.d) / 0.7;
          if (q <= 0 || q >= 1)
            continue;
          const k = q * q * (3 - 2 * q);
          const a = Math.sin(Math.PI * q);
          const x = -l.len + k * (W + l.len * 2);
          g.strokeStyle = l.c;
          g.globalAlpha = a * 0.18;
          g.lineWidth = l.wd * 6;
          g.beginPath();
          g.moveTo(x, l.y);
          g.lineTo(x + l.len, l.y - l.len * 0.18);
          g.stroke();
          g.globalAlpha = a * 0.9;
          g.lineWidth = l.wd;
          g.stroke();
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      } else if (kind === 'fibers') {
        const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * 0.6;
        g.globalAlpha = 0.85 * e;
        g.fillStyle = glow;
        g.fillRect(0, 0, W, H);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (const fb of parts) {
          const q = (p - fb.d) / 0.72;
          if (q <= 0 || q >= 1)
            continue;
          const k = 1 - Math.pow(1 - q, 3);
          const r1 = R * k * fb.k, r0 = r1 * 0.35;
          const a = Math.sin(Math.PI * q);
          g.strokeStyle = fb.c;
          g.beginPath();
          g.moveTo(cx + Math.cos(fb.a) * r0, cy + Math.sin(fb.a) * r0);
          g.quadraticCurveTo(cx + Math.cos(fb.a + 0.3) * (r0 + r1) / 2, cy + Math.sin(fb.a + 0.3) * (r0 + r1) / 2, cx + Math.cos(fb.a) * r1, cy + Math.sin(fb.a) * r1);
          g.globalAlpha = a * 0.2;
          g.lineWidth = fb.wd * 5;
          g.stroke();
          g.globalAlpha = a * 0.9;
          g.lineWidth = fb.wd;
          g.stroke();
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      } else {
        const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2;
        const hole = R * (1 - e);
        g.fillStyle = col;
        g.globalAlpha = 0.9;
        g.beginPath();
        g.rect(0, 0, W, H);
        g.moveTo(cx + Math.max(0, hole), cy);
        g.arc(cx, cy, Math.max(0, hole), 0, 6.29, true);
        g.fill('evenodd');
        g.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  const TOUR_KEY = 'extTourDone';
  const ls2 = k => {
    try {
      return localStorage.getItem(k);
    } catch (_) {
      return null;
    }
  };
  if (!ls2(TOUR_KEY) && (ls2('extTheme') || ls2('extChatHistory') || ls2('extChatLog') || ls2('extBgOpacity') || ls2('extHideChatBind'))) {
    try {
      localStorage.setItem(TOUR_KEY, '1');
    } catch (_) {
    }
  }
  const TOUR = [
    {
      t: 'Welcome to ext',
      p: 'A quick look at what ext adds to the game. It takes a few seconds, or press Skip.'
    },
    {
      sel: '.themes-tab',
      t: 'Themes',
      p: 'Animated menu themes. Click a card to apply it. Under the cards, HUD Themes change the look of the leaderboard, stats and minimap.'
    },
    {
      sel: '.ext-section',
      t: 'Ext settings',
      p: 'In Settings: background opacity, a key to hide the chat, and Move HUD, a key that lets you drag the HUD anywhere in game.'
    },
    {
      sel: '.ext-cfg-tab',
      t: 'Configs',
      p: 'Save your game and ext settings as a config, load them later or share them with friends.'
    },
    {
      t: 'Chat',
      p: 'In game the chat gets: a T button to translate any message, a translator for your own messages, a chat log of every server with pins and TXT export, and a broom to clear the chat.'
    },
    {
      t: 'That\'s it',
      p: 'Have a good game! Everything can be changed later in Settings and the Themes tab.'
    }
  ];
  let tourEl = null;
  function startTour() {
    if (tourEl || ls2(TOUR_KEY))
      return;
    let i = 0;
    tourEl = document.createElement('div');
    tourEl.id = 'ext-tour';
    const hole = document.createElement('div');
    hole.className = 'hole none';
    const card = document.createElement('div');
    card.className = 'card';
    tourEl.append(hole, card);
    for (const ev of [
        'mousedown',
        'pointerdown',
        'click',
        'wheel',
        'keydown',
        'contextmenu'
      ])
      tourEl.addEventListener(ev, e => e.stopPropagation());
    document.body.appendChild(tourEl);
    const finish = () => {
      try {
        localStorage.setItem(TOUR_KEY, '1');
      } catch (_) {
      }
      tourEl.remove();
      tourEl = null;
    };
    const btn = (cls, text, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.textContent = text;
      b.addEventListener('click', fn);
      return b;
    };
    const show = () => {
      const st = TOUR[i];
      const el = st.sel && document.querySelector(st.sel);
      const r = el && el.getBoundingClientRect();
      const vis = r && r.width > 0 && r.height > 0;
      card.replaceChildren();
      const h = document.createElement('h3');
      h.textContent = st.t;
      const p = document.createElement('p');
      p.textContent = st.p;
      const nav = document.createElement('div');
      nav.className = 'nav';
      const dots = document.createElement('div');
      dots.className = 'dots';
      TOUR.forEach((_, k) => {
        const d = document.createElement('i');
        if (k === i)
          d.className = 'on';
        dots.appendChild(d);
      });
      nav.append(dots);
      if (i < TOUR.length - 1)
        nav.append(btn('skip', 'Skip', finish));
      if (i > 0)
        nav.append(btn('back', 'Back', () => {
          i--;
          show();
        }));
      nav.append(btn('next', i < TOUR.length - 1 ? 'Next' : 'Start', () => {
        if (i < TOUR.length - 1) {
          i++;
          show();
        } else
          finish();
      }));
      card.append(h, p, nav);
      const cw = 320, ch = card.offsetHeight || 150;
      if (vis) {
        hole.classList.remove('none');
        Object.assign(hole.style, {
          left: r.left - 6 + 'px',
          top: r.top - 6 + 'px',
          width: r.width + 12 + 'px',
          height: r.height + 12 + 'px'
        });
        let x = r.right + 18, y = r.top;
        if (x + cw > innerWidth - 10)
          x = r.left - cw - 18;
        if (x < 10) {
          x = Math.max(10, Math.min(r.left, innerWidth - cw - 10));
          y = r.bottom + 18;
        }
        if (y + ch > innerHeight - 10)
          y = Math.max(10, r.top - ch - 18);
        card.style.left = x + 'px';
        card.style.top = Math.max(10, y) + 'px';
      } else {
        hole.classList.add('none');
        card.style.left = (innerWidth - cw) / 2 + 'px';
        card.style.top = Math.max(10, innerHeight * 0.42 - ch / 2) + 'px';
      }
    };
    show();
  }
  function mountTag() {
    const box = document.querySelector('.social-container');
    if (!box || box.querySelector('.themes-tag'))
      return;
    const tag = document.createElement('div');
    tag.className = 'themes-tag';
    tag.title = 'Discord: csslearn (click to copy)';
    tag.innerHTML = '<i class="fab fa-discord"></i><span>csslearn</span>';
    tag.addEventListener('click', async e => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText('csslearn');
      } catch (_) {
      }
      const sp = tag.querySelector('span');
      tag.classList.add('copied');
      sp.textContent = 'copied!';
      setTimeout(() => {
        tag.classList.remove('copied');
        sp.textContent = 'csslearn';
      }, 1200);
    });
    box.appendChild(tag);
  }
  function pick(id) {
    const t = THEMES.find(x => x.id === id) || THEMES[0];
    if (t.id === current.id)
      apply(id);
    else
      themeFx(t, () => apply(id));
    try {
      chrome.storage.local.set({ theme: id }).catch(() => {
      });
    } catch (_) {
    }
  }
  function apply(id) {
    current = THEMES.find(x => x.id === id) || THEMES[0];
    lsSet(current.id);
    applyCss();
    sync();
    if (swap)
      swap.setActive(current.id);
  }
  applyCss();
  const stored = ((() => {
    try {
      return chrome.storage.local.get('theme');
    } catch (_) {
      return Promise.reject();
    }
  })());
  stored.then(d => {
    const id = d.theme || lsGet() || 'default';
    if (!d.theme && id !== 'default')
      chrome.storage.local.set({ theme: id });
    apply(id);
    ready = true;
  }).catch(() => {
    apply(current.id);
    ready = true;
  });
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === 'local' && ch.theme && ch.theme.newValue !== current.id)
      apply(ch.theme.newValue || 'default');
  });
  let tourWait = 0;
  document.addEventListener('DOMContentLoaded', () => {
    applyCss();
    setInterval(() => {
      watchOverlay();
      mountExt();
      if (menuShown()) {
        if (ready)
          mountTab();
        mountTag();
        if (ready && !tourEl && !ls2(TOUR_KEY)) {
          tourWait = tourWait || Date.now();
          if (Date.now() - tourWait > 1500)
            startTour();
        }
      }
    }, 700);
  });
})());
