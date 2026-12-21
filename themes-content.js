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
.themes-tabmenu.themes-on .tabs .tab.active:not(.themes-tab){background:transparent !important;box-shadow:none !important}
.themes-tabmenu.themes-on .tabs .themes-tab{background:rgba(0,0,0,.5);box-shadow:inset 0 -2px 0 var(--themes-accent,#8ea1ff)}
.themes-tabmenu.themes-on #customization{display:none !important}
.themes-tabmenu .themes-pane{display:none}
.themes-tabmenu.themes-on .themes-pane{display:flex;flex:1;min-height:0;flex-direction:column;align-items:center;overflow:hidden auto;
  scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.35) transparent}
/* centred while everything fits, scrolls from the top when it does not */
.themes-pane > *{flex:none}
.themes-pane > :first-child{margin-top:auto}
.themes-pane > :last-child{margin-bottom:auto}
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
/* the site's own menu skin puts an opaque colour and picture under the menu, so the whole background is
   replaced here, not only the picture: at 0% the running game and the chat are fully visible */
#overlay{background:radial-gradient(rgba(2,17,31,var(--ext-bg-op,1)) 300px,rgba(2,4,6,var(--ext-bg-op,1))) !important}
/* an animated theme draws the background itself: nothing else may darken the game behind it */
#overlay:has(> canvas.themes-bg){background:transparent !important}
#overlay > canvas{opacity:var(--ext-bg-op,1) !important}
html.ext-chat-hidden .chat-container{display:none !important}
.ext-section .ext-bind-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ext-section .ext-bind{all:unset;min-width:70px;max-width:150px;box-sizing:border-box;padding:3px 10px;border-radius:7px;cursor:pointer;
  text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 12px Nunito,sans-serif;color:#fff;
  background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.16);transition:border-color .15s,background .15s}
.ext-section .ext-bind:hover{border-color:var(--themes-accent,#8ea1ff)}
.ext-section .ext-hud-reset{margin-left:6px}
.ext-section .ext-switch{all:unset;position:relative;flex:none;width:36px;height:20px;box-sizing:border-box;border-radius:10px;cursor:pointer;
  background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.22);transition:background .15s,border-color .15s}
.ext-section .ext-switch::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .15s}
.ext-section .ext-switch[aria-checked="true"]{background:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff)}
.ext-section .ext-switch[aria-checked="true"]::after{transform:translateX(16px);background:#10141f}
.ext-section .ext-switch:hover,.ext-section .ext-switch:focus-visible{border-color:#fff}
html.ext-hud-edit .stats,html.ext-hud-edit .chat-container,html.ext-hud-edit #leaderboard,html.ext-hud-edit .minimap-wrapper,html.ext-hud-edit .ext-keys{
  pointer-events:auto !important;cursor:move !important;outline:2px dashed var(--themes-accent,#8ea1ff);outline-offset:3px;
  border-radius:8px;background-color:color-mix(in srgb,var(--themes-accent,#8ea1ff) 10%,transparent);z-index:2147483000}
html.ext-hud-edit .stats *,html.ext-hud-edit .chat-container *,html.ext-hud-edit #leaderboard *,html.ext-hud-edit .minimap-wrapper *,html.ext-hud-edit .ext-keys *{cursor:move !important}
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
.themes-pane .ext-site-design{all:unset;cursor:pointer;margin-bottom:6px;padding:5px 12px;border-radius:9px;font:700 11px Nunito,sans-serif;
  color:#fff;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.18);transition:border-color .15s,background .15s}
.themes-pane .ext-site-design:hover:not(:disabled){border-color:var(--themes-accent,#8ea1ff);background:rgba(255,255,255,.08)}
.themes-pane .ext-site-design.on{background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 30%,transparent);border-color:var(--themes-accent,#8ea1ff)}
.themes-pane .ext-site-design:disabled{cursor:default;opacity:.7}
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
/* The browser blurs the live game picture again on every frame, so during the game the blur is small
   and only on the blocks themselves, not on the buttons and fields inside them. Full glass with the menu open. */
html.ext-playing *{backdrop-filter:none !important;-webkit-backdrop-filter:none !important}
html.ext-playing .chat-container .chatbox,html.ext-playing .chat-container .toast-list .message-row,
html.ext-playing.ext-hudt-glass #leaderboard,html.ext-playing.ext-hudt-glass #hud .stats,
html.ext-playing #ext-chatlog .lg-paper,html.ext-playing #ext-card{
  backdrop-filter:blur(4px) !important;-webkit-backdrop-filter:blur(4px) !important}
html.ext-playing .chat-container .chatbox,html.ext-playing .chat-container .toast-list .message-row,
html.ext-playing.ext-hudt-glass #leaderboard,html.ext-playing.ext-hudt-glass #hud .stats{
  background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,0) 45%),rgba(var(--ext-glass-rgb,0,17,33),.48) !important}
html.ext-playing #ext-chatlog .lg-paper{background:rgba(var(--ext-glass-rgb,0,17,33),.6) !important}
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
/* menu blocks come in one after another */
@keyframes ext-block-in{from{opacity:0;transform:translateY(18px) scale(.97);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
html:not(.ext-entered) #overlay .fade-box{opacity:0 !important}
#overlay .ext-block-in{animation:ext-block-in .55s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--ext-d,0s)}
/* Specular Play button */
#play-button.ext-spec{position:relative;isolation:isolate;overflow:visible !important;
  background:color-mix(in srgb,var(--themes-accent,#ffffff) 10%,rgba(255,255,255,.03)) !important;
  border:0 !important;box-shadow:0 10px 24px -14px rgba(0,0,0,.45) !important;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
#play-button.ext-spec:hover{background:color-mix(in srgb,var(--themes-accent,#ffffff) 18%,rgba(255,255,255,.04)) !important}
#play-button.ext-spec:active{transform:scale(.97)}
#play-button.ext-spec:disabled{opacity:.55}
#play-button .ext-spec-light{position:absolute;inset:-24px;width:calc(100% + 48px);height:calc(100% + 48px);pointer-events:none;z-index:1;display:block}
/* custom fonts */
html.ext-font *:not(i):not(.fa):not(.fas):not(.far):not(.fab):not([class*="fa-"]){font-family:var(--ext-font) !important}
html.ext-font-dancing body{letter-spacing:.01em}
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
    const isSettings = c => [...c.querySelectorAll('.section > .header')].some(h => /^(Renderer|Game)/.test(h.textContent.trim()));
    const cont = [...document.querySelectorAll('.content.fade-box > .container')].find(isSettings);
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
    opts.appendChild(switchRow(refRow, 'Auto Break Ice ', 'extAutoIce', 'When you get frozen for standing still, breaks the ice at once instead of 8 presses of Space'));
    opts.appendChild(switchRow(refRow, 'Key Overlay ', KEYS_ON, 'Shows your game keys on screen and lights up the ones you press. Drag it with Move HUD'));
    opts.appendChild(cycleRow(refRow, 'Key Overlay style ', KEYS_STYLE, KEYS_STYLES, 'Look of the key overlay. Click to change'));
    opts.appendChild(cycleRow(refRow, 'Key Overlay size ', KEYS_SIZE, KEYS_SIZES, 'Size of the key overlay. Click to change'));
    opts.appendChild(fontRow(refRow));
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
  function switchRow(refRow, label, key, tip) {
    const r = refRow.cloneNode(false);
    r.removeAttribute('tip');
    r.classList.add('ext-bind-row');
    r.title = tip;
    r.append(document.createTextNode(label));
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'ext-switch';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-label', label.trim());
    const paint = () => sw.setAttribute('aria-checked', String(ls.get(key) === '1'));
    paint();
    sw.addEventListener('mousedown', e => e.stopPropagation());
    sw.addEventListener('click', e => {
      e.stopPropagation();
      ls.set(key, ls.get(key) === '1' ? null : '1');
      paint();
      sw.blur();
    });
    r.appendChild(sw);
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
    ],
    [
      '.ext-keys',
      'Keys'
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
  const KEYS_ON = 'extKeys';
  const KEYS_STYLE = 'extKeysStyle';
  const KEYS_SIZE = 'extKeysSize';
  const KEYS_STYLES = [
    'Glass',
    'Neon',
    'Keycap',
    'Minimal',
    'RGB'
  ];
  const KEYS_SIZES = [
    'Small',
    'Medium',
    'Large'
  ];
  const KEY_ACTIONS = [
    [
      'switchMultibox',
      'Multi',
      'TAB'
    ],
    [
      'feed',
      'Feed',
      'W'
    ],
    [
      'feedMacro',
      'Macro',
      'E'
    ],
    [
      'splitx2',
      'Double',
      'G'
    ],
    [
      'splitx3',
      'Triple',
      'H'
    ],
    [
      'split64',
      '\xD764',
      'T'
    ],
    [
      'freezeMouse',
      'Freeze',
      'F'
    ],
    [
      'stopMovement',
      'Stop',
      'X'
    ],
    [
      'split',
      'Split',
      'SPACE'
    ]
  ];
  const keyName = code => String(code || '').toUpperCase().replace(/^(LEFT|RIGHT|NUMPAD|DIGIT|KEY)/, '');
  const capLabel = k => ({
    SPACE: 'Space',
    TAB: 'Tab',
    MOUSE0: 'LMB',
    MOUSE1: 'MMB',
    MOUSE2: 'RMB',
    SHIFTLEFT: 'Shift',
    SHIFTRIGHT: 'Shift',
    CONTROLLEFT: 'Ctrl',
    CONTROLRIGHT: 'Ctrl',
    ALTLEFT: 'Alt'
  }[k] || k);
  const cycleVal = (key, list) => list.includes(ls.get(key)) ? ls.get(key) : list[0];
  function cycleRow(refRow, label, key, list, tip) {
    const r = refRow.cloneNode(false);
    r.removeAttribute('tip');
    r.classList.add('ext-bind-row');
    r.title = tip;
    r.append(document.createTextNode(label));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ext-bind';
    btn.textContent = cycleVal(key, list);
    btn.addEventListener('mousedown', e => e.stopPropagation());
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const next = list[(list.indexOf(cycleVal(key, list)) + 1) % list.length];
      ls.set(key, next);
      btn.textContent = next;
      btn.blur();
      paintKeys();
    });
    r.appendChild(btn);
    return r;
  }
  const KEYS_CSS = `
.ext-keys{position:fixed;left:16px;bottom:200px;z-index:30;pointer-events:none;display:flex;flex-direction:column;gap:calc(5px*var(--ks));
  font:800 calc(13px*var(--ks)) Nunito,sans-serif;color:#fff;user-select:none;--ks:1;--ka:var(--themes-accent,#8ea1ff);
  contain:layout style paint;isolation:isolate}
.ext-keys[data-size="Small"]{--ks:.8}.ext-keys[data-size="Large"]{--ks:1.3}
.ext-keys .kr{display:flex;gap:calc(5px*var(--ks))}
.ext-keys .k{min-width:calc(44px*var(--ks));height:calc(44px*var(--ks));padding:0 calc(6px*var(--ks));box-sizing:border-box;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:calc(9px*var(--ks));contain:layout paint}
.ext-keys .k.w{flex:1}
.ext-keys .k small{font-size:.62em;font-weight:700;opacity:.6;letter-spacing:.02em}
.ext-keys .kps{align-self:flex-start;font-size:.75em;opacity:.75;padding-left:2px;font-variant-numeric:tabular-nums}
/* Glass (no backdrop blur: blurring the game canvas behind it costs a lot every frame) */
.ext-keys[data-style="Glass"] .k{background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.02)),rgba(var(--ext-glass-rgb,0,17,33),.72);
  border:1px solid rgba(255,255,255,.16)}
.ext-keys[data-style="Glass"] .k.on{background:color-mix(in srgb,var(--ka) 70%,#000);border-color:var(--ka);transform:scale(.94)}
/* Neon: the glow is only drawn while a key is held */
.ext-keys[data-style="Neon"] .k{background:rgba(5,5,12,.8);border:2px solid color-mix(in srgb,var(--ka) 35%,transparent);color:color-mix(in srgb,var(--ka) 60%,#fff)}
.ext-keys[data-style="Neon"] .k.on{border-color:var(--ka);color:#fff;box-shadow:0 0 10px var(--ka)}
/* Keycap */
.ext-keys[data-style="Keycap"] .k{background:linear-gradient(#3a3f4b,#262a33);border:1px solid #14161b;color:#e8ecf3;box-shadow:0 calc(4px*var(--ks)) 0 #111318}
.ext-keys[data-style="Keycap"] .k.on{transform:translateY(calc(3px*var(--ks)));box-shadow:0 1px 0 #111318;
  background:linear-gradient(color-mix(in srgb,var(--ka) 70%,#3a3f4b),color-mix(in srgb,var(--ka) 55%,#262a33))}
/* Minimal */
.ext-keys[data-style="Minimal"] .k{background:transparent;border:1px solid rgba(255,255,255,.35);color:rgba(255,255,255,.75)}
.ext-keys[data-style="Minimal"] .k.on{background:#fff;color:#000;border-color:#fff}
/* RGB: the colour moves in 12 steps per cycle (a few repaints a second), not every frame */
@keyframes ext-keys-rgb{0%{border-color:#ff3d6e}17%{border-color:#ffb43d}33%{border-color:#c9ff3d}50%{border-color:#3dffa8}
  67%{border-color:#3db4ff}83%{border-color:#b43dff}100%{border-color:#ff3d6e}}
.ext-keys[data-style="RGB"] .k{background:rgba(10,10,16,.75);border:2px solid #ff3d6e;animation:ext-keys-rgb 3s steps(12) infinite}
.ext-keys[data-style="RGB"] .k.on{background:#ff3d6e;transform:scale(.94)}
`;
  let keysEl = null, keysSig = '', kpsEl = null, kpsShown = -1, hkRaw = null, hkList = null;
  const keysDown = new Set();
  const pressTimes = [];
  const capsByKey = new Map();
  function gameHotkeys() {
    const raw = localStorage.getItem('hotkeys');
    if (raw === hkRaw && hkList)
      return hkList;
    hkRaw = raw;
    let saved = {};
    try {
      saved = JSON.parse(raw || '{}') || {};
    } catch (_) {
    }
    return hkList = KEY_ACTIONS.map(([act, cap, def]) => [
      act in saved ? saved[act] : def,
      cap
    ]).filter(([k]) => k);
  }
  function buildKeys() {
    const hk = gameHotkeys();
    const mouse = [
      [
        'MOUSE0',
        ''
      ],
      [
        'MOUSE2',
        ''
      ]
    ];
    for (const m of mouse) {
      const b = hk.find(([k]) => k === m[0]);
      if (b)
        m[1] = b[1];
    }
    const keys = hk.filter(([k]) => !k.startsWith('MOUSE'));
    const space = keys.filter(([k]) => k === 'SPACE');
    const rest = keys.filter(([k]) => k !== 'SPACE');
    const sig = JSON.stringify([
      rest,
      space,
      mouse
    ]);
    if (sig === keysSig && keysEl.childElementCount)
      return;
    keysSig = sig;
    capsByKey.clear();
    const frag = document.createDocumentFragment();
    const cap = (k, c, wide) => {
      const d = document.createElement('div');
      d.className = 'k' + (wide ? ' w' : '') + (keysDown.has(k) ? ' on' : '');
      d.append(capLabel(k));
      if (c) {
        const s = document.createElement('small');
        s.textContent = c;
        d.append(s);
      }
      if (!capsByKey.has(k))
        capsByKey.set(k, []);
      capsByKey.get(k).push(d);
      return d;
    };
    for (let i = 0; i < rest.length; i += 4) {
      const row = document.createElement('div');
      row.className = 'kr';
      for (const [k, c] of rest.slice(i, i + 4))
        row.append(cap(k, c));
      frag.append(row);
    }
    const last = document.createElement('div');
    last.className = 'kr';
    for (const [k, c] of space)
      last.append(cap(k, c, true));
    for (const [k, c] of mouse)
      last.append(cap(k, c));
    frag.append(last);
    kpsEl = document.createElement('div');
    kpsEl.className = 'kps';
    kpsShown = -1;
    frag.append(kpsEl);
    keysEl.replaceChildren(frag);
  }
  function showKps() {
    const now = performance.now();
    while (pressTimes.length && now - pressTimes[0] > 1000)
      pressTimes.shift();
    if (kpsEl && pressTimes.length !== kpsShown) {
      kpsShown = pressTimes.length;
      kpsEl.textContent = kpsShown + ' KPS';
    }
  }
  function paintKeys() {
    if (ls.get(KEYS_ON) !== '1') {
      if (keysEl)
        keysEl.remove();
      keysEl = kpsEl = null;
      keysSig = '';
      capsByKey.clear();
      return;
    }
    if (!document.body)
      return;
    if (!document.getElementById('ext-keys-css')) {
      const st = document.createElement('style');
      st.id = 'ext-keys-css';
      st.textContent = KEYS_CSS;
      document.head.appendChild(st);
    }
    if (!keysEl || !keysEl.isConnected) {
      keysEl = document.createElement('div');
      keysEl.className = 'ext-keys';
      keysSig = '';
      document.body.appendChild(keysEl);
      applyHud();
    }
    const style = cycleVal(KEYS_STYLE, KEYS_STYLES), size = cycleVal(KEYS_SIZE, KEYS_SIZES);
    if (keysEl.dataset.style !== style)
      keysEl.dataset.style = style;
    if (keysEl.dataset.size !== size)
      keysEl.dataset.size = size;
    buildKeys();
    showKps();
  }
  setInterval(paintKeys, 500);
  function setKey(k, down) {
    if (down) {
      if (keysDown.has(k))
        return;
      keysDown.add(k);
      if (!keysEl)
        return;
      pressTimes.push(performance.now());
    } else if (!keysDown.delete(k) || !keysEl)
      return;
    const els = capsByKey.get(k);
    if (els)
      for (const el of els)
        el.classList.toggle('on', down);
    if (down)
      showKps();
  }
  const typing = t => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  const kOpt = {
    capture: true,
    passive: true
  };
  window.addEventListener('keydown', e => {
    if (keysEl && !e.repeat && !typing(e.target))
      setKey(keyName(e.code), true);
  }, kOpt);
  window.addEventListener('keyup', e => {
    if (keysDown.size)
      setKey(keyName(e.code), false);
  }, kOpt);
  window.addEventListener('mousedown', e => {
    if (keysEl)
      setKey('MOUSE' + e.button, true);
  }, kOpt);
  window.addEventListener('mouseup', e => {
    if (keysDown.size)
      setKey('MOUSE' + e.button, false);
  }, kOpt);
  window.addEventListener('blur', () => {
    for (const k of [...keysDown])
      setKey(k, false);
  });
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
    const css = `:root{--themes-accent:${ current.accent || '#8ea1ff' };--ext-glass-rgb:${ glassRgb }}` + ui + glassLinks + themeCss(current) + xpCss;
    st.textContent = css + '\n@layer ext-theme{\n' + css + '\n}';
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
    root.classList.toggle('ext-playing', !shown);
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
    siteBtn = document.createElement('button');
    siteBtn.type = 'button';
    siteBtn.className = 'ext-site-design';
    siteBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (current.id !== 'default') {
        try {
          localStorage.setItem(LAST_THEME_KEY, current.id);
        } catch (_) {
        }
        pick('default');
      } else {
        let back = null;
        try {
          back = localStorage.getItem(LAST_THEME_KEY);
        } catch (_) {
        }
        if (back && THEMES.some(x => x.id === back && x.id !== 'default'))
          pick(back);
      }
    });
    paintSiteBtn();
    box.append(siteBtn, t, row);
    return box;
  }
  const LAST_THEME_KEY = 'extLastTheme';
  let siteBtn = null;
  function paintSiteBtn() {
    if (!siteBtn)
      return;
    if (current.id !== 'default') {
      siteBtn.textContent = '\u21BA Use the site\'s own design';
      siteBtn.title = 'Turns off your theme and shows the site\'s default menu';
      siteBtn.classList.remove('on');
      siteBtn.disabled = false;
      return;
    }
    let back = null;
    try {
      back = localStorage.getItem(LAST_THEME_KEY);
    } catch (_) {
    }
    const t = back && THEMES.find(x => x.id === back && x.id !== 'default');
    siteBtn.classList.add('on');
    siteBtn.textContent = t ? '\u21BA Back to ' + t.name : 'Site\'s own design is on';
    siteBtn.title = t ? 'Turn your theme back on' : 'Pick a theme card above to use a theme';
    siteBtn.disabled = !t;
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
      p: 'In Settings: background opacity (lower it to see the game behind the menu), a key to hide the chat, and Move HUD, a key that lets you drag the HUD anywhere in game.'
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
  const FONT_KEY = 'extFont';
  const FONTS = [
    [
      'default',
      'Default',
      '',
      ''
    ],
    [
      'pixel',
      'Pixel',
      '\'Pixelify Sans\',monospace',
      'Pixelify+Sans:wght@400;600;700'
    ],
    [
      'dancing',
      'Script',
      '\'Dancing Script\',cursive',
      'Dancing+Script:wght@500;700'
    ]
  ];
  function setFont(id) {
    const ft = FONTS.find(x => x[0] === id) || FONTS[0];
    for (const [k] of FONTS)
      root.classList.toggle('ext-font-' + k, k === ft[0] && k !== 'default');
    root.classList.toggle('ext-font', ft[0] !== 'default');
    if (ft[2])
      root.style.setProperty('--ext-font', ft[2]);
    else
      root.style.removeProperty('--ext-font');
    if (ft[3] && !document.getElementById('ext-font-' + ft[0])) {
      const link = document.createElement('link');
      link.id = 'ext-font-' + ft[0];
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=' + ft[3] + '&display=swap';
      (document.head || root).appendChild(link);
    }
    try {
      ft[0] === 'default' ? localStorage.removeItem(FONT_KEY) : localStorage.setItem(FONT_KEY, ft[0]);
    } catch (_) {
    }
  }
  setFont(((() => {
    try {
      return localStorage.getItem(FONT_KEY) || 'default';
    } catch (_) {
      return 'default';
    }
  })()));
  function fontRow(refRow) {
    const row = refRow.cloneNode(false);
    row.removeAttribute('tip');
    row.classList.add('ext-bind-row');
    row.append(document.createTextNode('Font '));
    const sel = document.createElement('select');
    sel.className = 'ext-bind';
    const cur = ((() => {
      try {
        return localStorage.getItem(FONT_KEY) || 'default';
      } catch (_) {
        return 'default';
      }
    })());
    for (const [id, name, fam] of FONTS) {
      const o = document.createElement('option');
      o.value = id;
      o.textContent = name;
      if (fam)
        o.style.fontFamily = fam;
      if (id === cur)
        o.selected = true;
      sel.appendChild(o);
    }
    for (const ev of [
        'mousedown',
        'keydown',
        'wheel'
      ])
      sel.addEventListener(ev, e => e.stopPropagation());
    sel.addEventListener('change', () => setFont(sel.value));
    row.appendChild(sel);
    return row;
  }
  let menuWasShown = false, blocksEntered = false;
  function enterBlocks() {
    const ov = overlay();
    if (!ov)
      return;
    root.classList.add('ext-entered');
    const boxes = [...ov.querySelectorAll('.fade-box')].filter(b => {
      if (b.parentElement.closest('.fade-box') || b.closest('.modal'))
        return false;
      const rc = b.getBoundingClientRect();
      return rc.width > 0 && rc.height > 0;
    });
    boxes.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.left - rb.left) > 40 ? ra.left - rb.left : ra.top - rb.top;
    });
    boxes.forEach((b, i) => {
      b.classList.remove('ext-block-in');
      void b.offsetWidth;
      b.style.setProperty('--ext-d', (i * 0.12).toFixed(2) + 's');
      b.classList.add('ext-block-in');
      setTimeout(() => b.classList.remove('ext-block-in'), 600 + i * 120 + 100);
    });
  }
  const SPEC_VS = '#version 300 es\nin vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.0,1.0);}';
  const SPEC_FS = String.raw`#version 300 es
precision highp float;
uniform vec2 uCenter;uniform vec2 uHalf;uniform float uRadius;uniform float uPx;uniform float uSpot;uniform vec2 uEntry;
uniform vec3 uLineColor;uniform vec3 uBaseColor;uniform float uIntensity;uniform vec2 uWindow;uniform float uThickness;uniform float uGlow;
out vec4 outColor;
float roundedBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
float loopPosition(vec2 p,vec2 b,float r){vec2 inner=b-r;float arc=1.5707963*r;float quarter=inner.x+inner.y+arc;vec2 a=abs(p);vec2 q=a-inner;
  float s=q.x>0.0&&q.y>0.0?inner.y+atan(q.y,q.x)*r:(q.x>q.y?min(a.y,inner.y):inner.y+arc+inner.x-min(a.x,inner.x));
  if(p.x<0.0)s=p.y>=0.0?2.0*quarter-s:2.0*quarter+s;else if(p.y<0.0)s=4.0*quarter-s;return s/max(4.0*quarter,0.0001);}
float lobe(float position,float center){float gap=abs(fract(position-center+0.5)-0.5);return 1.0-smoothstep(uWindow.x,uWindow.x+uWindow.y,gap);}
void main(){
  vec2 p=gl_FragCoord.xy-uCenter;float d=roundedBox(p,uHalf,uRadius);float position=loopPosition(p,uHalf,uRadius);
  float key=lobe(position,uSpot);float back=lobe(position,uSpot+0.5);float streak=key+back*0.45;
  float width=max(uThickness*uPx*mix(1.0,max(key,back),0.6),0.35);
  float band=smoothstep(-width-0.6,-width+0.6,d)*(1.0-smoothstep(-0.6,0.6,d));
  float hair=smoothstep(-uPx-0.6,-uPx+0.6,d)*(1.0-smoothstep(-0.6,0.6,d));
  float inside=1.0-smoothstep(-0.6,0.6,d);vec2 pool=(p-uEntry)/(uHalf.y*vec2(1.6,1.1));
  float glow=streak*0.2*exp(-abs(d+width*0.5)/(5.0*uPx))+inside*0.08*exp(-dot(pool,pool));
  float light=clamp((band*streak+glow*uGlow)*uIntensity,0.0,1.0);
  vec4 base=vec4(uBaseColor,1.0)*hair*0.6;outColor=vec4(uLineColor,1.0)*light+base*(1.0-light);
}`;
  const SPEC = {
    radius: 10,
    intensity: 1,
    idle: 0.35,
    shineSize: 10,
    shineFade: 34,
    thickness: 1.2,
    glow: 1,
    proximity: 250,
    PAD: 24
  };
  const wrap01 = v => v - Math.floor(v);
  const specLoop = (x, y, hx, hy, r) => {
    const ix = hx - r, iy = hy - r, arc = Math.PI / 2 * r, quarter = ix + iy + arc;
    const ax = Math.abs(x), ay = Math.abs(y), qx = ax - ix, qy = ay - iy;
    let sp;
    if (qx > 0 && qy > 0)
      sp = iy + Math.atan2(qy, qx) * r;
    else if (qx > qy)
      sp = Math.min(ay, iy);
    else
      sp = iy + arc + ix - Math.min(ax, ix);
    if (x < 0)
      sp = y >= 0 ? 2 * quarter - sp : 2 * quarter + sp;
    else if (y < 0)
      sp = 4 * quarter - sp;
    return wrap01(sp / Math.max(4 * quarter, 0.0001));
  };
  const specRim = (pos, hx, hy, r) => {
    const ix = hx - r, iy = hy - r, arc = Math.PI / 2 * r, quarter = ix + iy + arc;
    let sp = wrap01(pos) * 4 * quarter, sx = 1, sy = 1;
    if (sp > 3 * quarter) {
      sp = 4 * quarter - sp;
      sy = -1;
    } else if (sp > 2 * quarter) {
      sp -= 2 * quarter;
      sx = -1;
      sy = -1;
    } else if (sp > quarter) {
      sp = 2 * quarter - sp;
      sx = -1;
    }
    let x = ix - (sp - iy - arc), y = hy;
    if (sp <= iy) {
      x = hx;
      y = sp;
    } else if (sp <= iy + arc) {
      const a = (sp - iy) / Math.max(r, 0.0001);
      x = ix + Math.cos(a) * r;
      y = iy + Math.sin(a) * r;
    }
    return [
      x * sx,
      y * sy
    ];
  };
  const specProbe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const specRgb = v => {
    specProbe.clearRect(0, 0, 1, 1);
    specProbe.fillStyle = '#ffffff';
    specProbe.fillStyle = v || '#ffffff';
    specProbe.fillRect(0, 0, 1, 1);
    const d = specProbe.getImageData(0, 0, 1, 1).data;
    return [
      d[0] / 255,
      d[1] / 255,
      d[2] / 255
    ];
  };
  let spec = null;
  function mountSpecular() {
    const btn = document.getElementById('play-button');
    if (!btn || current.id === 'default')
      return;
    if (spec && spec.btn === btn && spec.canvas.isConnected)
      return;
    if (spec)
      spec.dispose();
    const canvas = document.createElement('canvas');
    canvas.className = 'ext-spec-light';
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!gl)
      return;
    const sh = (type, src) => {
      const o = gl.createShader(type);
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
    };
    const vs = sh(gl.VERTEX_SHADER, SPEC_VS), fs2 = sh(gl.FRAGMENT_SHADER, SPEC_FS);
    if (!vs || !fs2)
      return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs2);
    gl.bindAttribLocation(prog, 0, 'aPosition');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      return;
    const U = {};
    for (const n of [
        'uCenter',
        'uHalf',
        'uRadius',
        'uPx',
        'uSpot',
        'uEntry',
        'uLineColor',
        'uBaseColor',
        'uIntensity',
        'uWindow',
        'uThickness',
        'uGlow'
      ])
      U[n] = gl.getUniformLocation(prog, n);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      3,
      -1,
      -1,
      3
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    btn.classList.add('ext-spec');
    btn.appendChild(canvas);
    const view = {
      w: 1,
      h: 1,
      ratio: 1
    };
    const pointer = {
      x: 0,
      y: 0,
      known: false
    };
    const st = {
      spot: 0,
      level: 0,
      press: 0,
      ready: false
    };
    let raf = 0, last = 0;
    const cr = () => Math.min(SPEC.radius, view.w / 2, view.h / 2);
    const restSpot = () => {
      const rr = cr(), inset = rr * (1 - Math.SQRT1_2);
      return specLoop(inset - view.w / 2, view.h / 2 - inset, view.w / 2, view.h / 2, rr);
    };
    const aim = () => {
      if (!pointer.known || btn.disabled)
        return null;
      const rc = btn.getBoundingClientRect();
      const scale = rc.width / view.w || 1, hx = view.w / 2, hy = view.h / 2;
      const x = (pointer.x - rc.left - rc.width / 2) / scale, y = (rc.top + rc.height / 2 - pointer.y) / scale;
      const dist = Math.hypot(Math.max(Math.abs(x) - hx, 0), Math.max(Math.abs(y) - hy, 0));
      const t = Math.min(1, Math.max(0, 1 - dist / SPEC.proximity)), near = t * t * (3 - 2 * t);
      const nearest = specLoop(x, y, hx, hy, cr());
      if (dist > 0)
        return {
          spot: nearest,
          near
        };
      const depth = Math.min(1, Math.max(0, Math.min(hx - Math.abs(x), hy - Math.abs(y)) / (hy * 0.8)));
      const sway = restSpot() - x / hx * 0.06 - y / hy * 0.02;
      const off = sway - nearest - Math.round(sway - nearest);
      return {
        spot: wrap01(nearest + off * depth * depth * (3 - 2 * depth)),
        near
      };
    };
    const draw = () => {
      const {w, h} = view, P = SPEC.PAD;
      const sx = canvas.width / (w + P * 2), sy = canvas.height / (h + P * 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(U.uCenter, (P + w / 2) * sx, (P + h / 2) * sy);
      gl.uniform2f(U.uHalf, w / 2 * sx, h / 2 * sy);
      gl.uniform1f(U.uRadius, cr() * sx);
      gl.uniform1f(U.uPx, view.ratio);
      const rr = cr();
      const [rx, ry] = specRim(st.spot, w / 2, h / 2, rr);
      const pull = 1 - Math.min(0.35 * (h / 2), Math.hypot(rx, ry)) / Math.max(Math.hypot(rx, ry), 0.0001);
      gl.uniform1f(U.uSpot, st.spot);
      gl.uniform2f(U.uEntry, rx * pull * sx, ry * pull * sy);
      gl.uniform3fv(U.uLineColor, specRgb(current.accent || '#ffffff'));
      gl.uniform3fv(U.uBaseColor, specRgb('#525252'));
      gl.uniform1f(U.uIntensity, SPEC.intensity * (st.level + st.press * 0.8));
      gl.uniform2f(U.uWindow, SPEC.shineSize / 360 + st.press * 0.06, SPEC.shineFade / 360 + 0.0001);
      gl.uniform1f(U.uThickness, SPEC.thickness);
      gl.uniform1f(U.uGlow, SPEC.glow);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };
    const frame = now => {
      raf = 0;
      if (hidden()) {
        last = 0;
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = aim();
      const steering = !!target && target.near > 0;
      if (!st.ready) {
        st.spot = restSpot();
        st.level = SPEC.idle;
        st.ready = true;
      }
      let diff = (steering ? target.spot : restSpot()) - st.spot;
      diff -= Math.round(diff);
      st.spot = wrap01(st.spot + diff * (1 - Math.exp(-dt * 8)));
      const level = SPEC.idle + (1 - SPEC.idle) * (target ? target.near : 0);
      st.level += (level - st.level) * (1 - Math.exp(-dt * 7));
      st.press *= Math.exp(-dt * 5);
      draw();
      if (Math.abs(diff) > 0.0002 || Math.abs(level - st.level) > 0.001 || st.press > 0.002)
        raf = requestAnimationFrame(frame);
      else
        last = 0;
    };
    const hidden = () => {
      const ov = overlay();
      return !ov || ov.style.display === 'none';
    };
    const wake = () => {
      if (!raf && !hidden())
        raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      view.w = Math.max(1, btn.offsetWidth);
      view.h = Math.max(1, btn.offsetHeight);
      view.ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round((view.w + SPEC.PAD * 2) * view.ratio));
      canvas.height = Math.max(1, Math.round((view.h + SPEC.PAD * 2) * view.ratio));
      if (st.ready)
        draw();
      wake();
    };
    const onMove = e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.known = true;
      wake();
    };
    const onDown = e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.known = true;
      if (!btn.disabled)
        st.press = 1;
      wake();
    };
    const onLeave = () => {
      pointer.known = false;
      wake();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(btn);
    addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    btn.addEventListener('pointerdown', onDown);
    measure();
    spec = {
      btn,
      canvas,
      wake: () => {
        if (st.ready)
          draw();
        wake();
      },
      dispose() {
        cancelAnimationFrame(raf);
        ro.disconnect();
        removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
        btn.removeEventListener('pointerdown', onDown);
        canvas.remove();
        btn.classList.remove('ext-spec');
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose)
          lose.loseContext();
        spec = null;
      }
    };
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
    apply(id);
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
    if (current.id === 'default') {
      if (spec)
        spec.dispose();
    } else if (spec)
      spec.wake();
    else
      mountSpecular();
    paintSiteBtn();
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
    const firstEnter = () => {
      if (blocksEntered)
        return;
      const ov = overlay();
      const ready = menuShown() && ov && [...ov.querySelectorAll('.fade-box')].some(b => b.getBoundingClientRect().width > 0);
      if (ready) {
        blocksEntered = true;
        menuWasShown = true;
        enterBlocks();
      } else
        requestAnimationFrame(firstEnter);
    };
    requestAnimationFrame(firstEnter);
    setTimeout(() => {
      blocksEntered = true;
      root.classList.add('ext-entered');
    }, 5000);
    setInterval(() => {
      watchOverlay();
      mountExt();
      const shownNow = menuShown();
      if (shownNow && !menuWasShown && !blocksEntered) {
        blocksEntered = true;
        setTimeout(enterBlocks, 30);
      }
      menuWasShown = shownNow;
      if (shownNow) {
        if (ready)
          mountTab();
        mountTag();
        mountSpecular();
        if (ready && !tourEl && !ls2(TOUR_KEY)) {
          tourWait = tourWait || Date.now();
          if (Date.now() - tourWait > 1500)
            startTour();
        }
      }
    }, 700);
  });
})());
