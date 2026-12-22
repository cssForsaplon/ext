((() => {
  if (window.__extCfg)
    return;
  window.__extCfg = true;
  const GAME_KEYS = [
    'settings',
    'hotkeys',
    'hotkeysVersion'
  ];
  const EXT_KEYS = [
    'extTheme',
    'extBgOpacity',
    'extTrFrom',
    'extTrTo',
    'extPanelCollapsed',
    'extDrawDelay',
    'extCameraMoveDelay',
    'extCameraZoomDelay',
    'extHudTheme',
    'extFont',
    'extHudPos',
    'extHudBind',
    'extHideChatBind',
    'extTrOut',
    'extAutoIce',
    'extEjectSkin',
    'extPet',
    'extPetName',
    'extPetSize',
    'extPetQuiet'
  ];
  const NAME_KEY = 'extConfigName';
  const CSS = `
:root{
  --ext-ff-back:color-mix(in srgb,rgb(var(--ext-glass-rgb,0,17,33)) 55%,color-mix(in srgb,var(--themes-accent,#8ea1ff) 18%,#6b6b78) 45%);
  --ext-ff-front:color-mix(in srgb,rgb(var(--ext-glass-rgb,0,17,33)) 40%,color-mix(in srgb,var(--themes-accent,#8ea1ff) 22%,#8a8a96) 60%);
  --ext-ff-spring:cubic-bezier(.34,1.57,.64,1);--ext-ff-out:cubic-bezier(.23,1,.32,1)}
.tabs .ext-cfg-tab{display:flex;align-items:center;justify-content:center;cursor:pointer}
.ext-mini-folder{position:relative;width:24px;height:17px;margin-top:4px;pointer-events:none}
.ext-mini-folder .b{position:absolute;inset:0;border-radius:4px;background:var(--ext-ff-back)}
.ext-mini-folder .b::before{content:"";position:absolute;top:-3px;left:0;width:45%;height:7px;border-radius:3px 3px 0 0;background:inherit}
.ext-mini-folder .f{position:absolute;left:0;right:0;bottom:0;height:74%;border-radius:4px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--ext-ff-front) 86%,#fff),var(--ext-ff-front) 60%);
  box-shadow:0 -2px 5px rgba(0,0,0,.25);transform:perspective(60px) rotateX(-14deg);transform-origin:50% 100%;transition:transform .3s var(--ext-ff-out)}
.ext-cfg-tab:hover .ext-mini-folder .f,.ext-cfg-on .ext-cfg-tab .ext-mini-folder .f{transform:perspective(60px) rotateX(-34deg)}
.ext-cfg-on > :not(.tabs):not(.ext-cfg-pane){display:none !important}
.ext-cfg-on .tabs .tab.active:not(.ext-cfg-tab){background:transparent !important}
.ext-cfg-on .tabs .ext-cfg-tab{background:rgba(0,0,0,.35)}
.ext-cfg-pane{display:none}
.ext-cfg-on .ext-cfg-pane{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;
  box-sizing:border-box;padding:14px 16px 18px;overflow:hidden;position:relative}
.ext-cfg-close{all:unset;position:absolute;top:8px;right:8px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;
  border-radius:7px;cursor:pointer;color:rgba(255,255,255,.7);background:rgba(var(--ext-glass-rgb,0,17,33),.45);
  border:1px solid rgba(255,255,255,.12);transition:background .15s,color .15s,border-color .15s;z-index:5}
.ext-cfg-close:hover{color:#fff;border-color:var(--themes-accent,#8ea1ff);background:rgba(var(--ext-glass-rgb,0,17,33),.7)}
.ext-cfg-close svg{width:13px;height:13px}
.ext-ff{position:relative;width:170px;padding-top:12px;font-size:13px;font-weight:600;line-height:1;user-select:none}
.ext-ff-folder{position:relative;width:170px;height:112px}
.ext-ff-back{position:absolute;inset:0;border-radius:13px;background:var(--ext-ff-back);transform:perspective(600px) rotateX(8deg);transform-origin:50% 100%}
.ext-ff-back::before{content:"";position:absolute;top:-12px;left:0;width:42%;height:25px;border-radius:13px 13px 0 0;background:inherit}
.ext-ff-paper{position:absolute;top:10%;left:8%;right:8%;height:50%;border-radius:6px;background:#f5f5f5;opacity:0;transform:translateY(10px);
  transition:transform .31s var(--ext-ff-out),opacity .31s ease}
.ext-ff-front{position:absolute;left:0;right:0;bottom:0;height:76%;border-radius:13px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--ext-ff-front) 90%,#fff),var(--ext-ff-front) 60%);
  box-shadow:0 -10px 24px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.18);
  transform:perspective(600px) rotateX(-16deg);transform-origin:50% 100%;transition:transform .52s var(--ext-ff-out)}
.ext-ff-trigger{all:unset;position:absolute;left:0;right:0;bottom:0;height:76%;z-index:3;border-radius:13px;cursor:pointer}
.ext-ff[data-open] .ext-ff-front{transform:perspective(600px) rotateX(-34deg)}
.ext-ff[data-open] .ext-ff-paper{opacity:1;transform:none;transition:transform .52s var(--ext-ff-out),opacity .2s ease}
.ext-ff-items{position:absolute;top:12px;left:50%;width:0;height:0;z-index:1}
.ext-ff-item{all:unset;position:absolute;top:0;left:0;height:32px;padding:0 15px;border-radius:16px;white-space:nowrap;cursor:pointer;
  display:flex;align-items:center;gap:7px;font:700 13px Nunito,sans-serif;color:#fff;
  background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,.04)),rgba(var(--ext-glass-rgb,0,17,33),.7);
  border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 55%,transparent);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 16px rgba(0,0,0,.3);
  opacity:0;pointer-events:none;transform:translate(-50%,44px) scale(.6);
  transition:transform .31s var(--ext-ff-out) calc((1 - var(--i)) * 22ms),opacity .16s ease calc((1 - var(--i)) * 22ms + 140ms),scale .16s var(--ext-ff-out)}
.ext-ff-item svg{width:14px;height:14px;color:var(--themes-accent,#8ea1ff)}
.ext-ff[data-open] .ext-ff-item{opacity:1;pointer-events:auto;transform:translate(calc(-50% + var(--x)),var(--y)) rotate(var(--r)) scale(1);
  transition:transform .52s var(--ext-ff-spring) calc(var(--i) * 45ms),opacity .16s ease calc(var(--i) * 45ms),scale .16s var(--ext-ff-out)}
.ext-ff[data-open] .ext-ff-item:hover{scale:1.06;border-color:var(--themes-accent,#8ea1ff)}
.ext-ff[data-open] .ext-ff-item:active{scale:.96}
.ext-cfg-name{width:200px;box-sizing:border-box;padding:7px 11px;border-radius:9px;outline:none;color:#fff;font:600 13px Nunito,sans-serif;text-align:center;
  background:rgba(var(--ext-glass-rgb,0,17,33),.45);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.ext-cfg-name:focus{border-color:var(--themes-accent,#8ea1ff)}
.ext-cfg-name::placeholder{color:rgba(255,255,255,.4)}
.ext-cfg-hint{display:flex;flex-direction:column;align-items:center;gap:3px;font:700 12px Nunito,sans-serif;
  color:rgba(255,255,255,.7);letter-spacing:.02em;transition:opacity .25s ease,transform .25s ease;pointer-events:none}
.ext-cfg-hint svg{width:14px;height:14px;color:var(--themes-accent,#8ea1ff);animation:ext-cfg-nudge 1.4s ease-in-out infinite}
@keyframes ext-cfg-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.ext-cfg-pane:has(.ext-ff[data-open]) .ext-cfg-hint{opacity:0;transform:translateY(-6px)}
.ext-cfg-slots{align-self:stretch;margin-bottom:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-right:30px}
.ext-slot{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:9px 4px 7px;border-radius:12px;cursor:pointer;
  background:rgba(var(--ext-glass-rgb,0,17,33),.4);border:1px solid rgba(255,255,255,.1);transition:border-color .15s,background .15s,transform .15s}
.ext-slot:hover{border-color:var(--themes-accent,#8ea1ff);background:rgba(var(--ext-glass-rgb,0,17,33),.6);transform:translateY(-2px)}
.ext-slot:active{transform:scale(.97)}
.ext-slot.empty{border-style:dashed;opacity:.75}
.ext-slot .fold{position:relative;width:34px;height:24px;margin-top:4px}
.ext-slot .fold .b{position:absolute;inset:0;border-radius:5px;background:var(--ext-ff-back)}
.ext-slot .fold .b::before{content:"";position:absolute;top:-4px;left:0;width:45%;height:8px;border-radius:4px 4px 0 0;background:inherit}
.ext-slot .fold .p{position:absolute;left:12%;right:12%;top:8%;height:55%;border-radius:3px;background:#f5f5f5;opacity:0;transition:opacity .2s,transform .3s;transform:translateY(4px)}
.ext-slot .fold .f{position:absolute;left:0;right:0;bottom:0;height:74%;border-radius:5px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--ext-ff-front) 86%,#fff),var(--ext-ff-front) 60%);
  transform:perspective(80px) rotateX(-14deg);transform-origin:50% 100%;transition:transform .3s cubic-bezier(.23,1,.32,1)}
.ext-slot:not(.empty) .fold .p{opacity:1;transform:none}
.ext-slot:hover .fold .f{transform:perspective(80px) rotateX(-34deg)}
.ext-slot .nm{max-width:100%;padding:0 4px;box-sizing:border-box;font:700 11px Nunito,sans-serif;color:#fff;text-align:center;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ext-slot.empty .nm{color:rgba(255,255,255,.55);font-weight:600}
.ext-slot .num{position:absolute;top:4px;left:7px;font:800 10px Nunito,sans-serif;color:var(--themes-accent,#8ea1ff);opacity:.8}
.ext-slot .acts{position:absolute;top:3px;right:3px;display:flex;gap:2px;opacity:0;transition:opacity .15s}
.ext-slot:hover .acts{opacity:1}
.ext-slot .acts button{all:unset;width:17px;height:17px;display:flex;align-items:center;justify-content:center;border-radius:5px;cursor:pointer;
  color:rgba(255,255,255,.8);background:rgba(0,0,0,.35)}
.ext-slot .acts button:hover{color:#fff;background:var(--themes-accent,#8ea1ff)}
.ext-slot .acts svg{width:11px;height:11px}
.ext-slot.flash{animation:ext-slot-flash .6s ease-out}
@keyframes ext-slot-flash{0%{box-shadow:0 0 0 0 var(--themes-accent,#8ea1ff)}100%{box-shadow:0 0 0 10px transparent}}
.ext-cfg-status{min-height:15px;font-size:12px;color:rgba(255,255,255,.6);text-align:center}
.ext-cfg-status.ok{color:var(--themes-accent,#8ea1ff)}
.ext-cfg-status.err{color:#ff8a80}
`;
  const ICON_SAVE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
  const ICON_LOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M5 3h14"/></svg>';
  function addCss() {
    if (document.getElementById('ext-cfg-css') || !document.head)
      return;
    const st = document.createElement('style');
    st.id = 'ext-cfg-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const lsGet = k => {
    try {
      return localStorage.getItem(k);
    } catch (_) {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (_) {
    }
  };
  function collect(name) {
    const game = {};
    for (const k of GAME_KEYS) {
      const v = lsGet(k);
      if (v !== null)
        game[k] = v;
    }
    const ext = {};
    for (const k of EXT_KEYS) {
      const v = lsGet(k);
      if (v !== null)
        ext[k] = v;
    }
    return {
      format: 'ext-config',
      version: 1,
      name,
      savedAt: new Date().toISOString(),
      game,
      ext
    };
  }
  const safeName = s => String(s || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').slice(0, 60);
  let statusEl = null;
  function status(text, kind) {
    if (!statusEl)
      return;
    statusEl.textContent = text;
    statusEl.className = 'ext-cfg-status' + (kind ? ' ' + kind : '');
  }
  async function saveConfig(nameInput) {
    const name = safeName(nameInput.value) || 'ext-config';
    const json = JSON.stringify(collect(name), null, 2);
    const fileName = name + '.json';
    try {
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{
              description: 'Ext config',
              accept: { 'application/json': ['.json'] }
            }]
        });
        const w = await handle.createWritable();
        await w.write(json);
        await w.close();
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          URL.revokeObjectURL(a.href);
          a.remove();
        }, 1000);
      }
      lsSet(NAME_KEY, name);
      status('Saved \u201C' + name + '\u201D', 'ok');
    } catch (e) {
      if (e && e.name === 'AbortError')
        status('');
      else
        status('Could not save the file', 'err');
    }
  }
  function pickFile() {
    return new Promise(resolve => {
      if (window.showOpenFilePicker) {
        window.showOpenFilePicker({
          types: [{
              description: 'Ext config',
              accept: { 'application/json': ['.json'] }
            }]
        }).then(([h]) => h.getFile()).then(resolve).catch(() => resolve(null));
        return;
      }
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,application/json';
      inp.onchange = () => resolve(inp.files && inp.files[0] ? inp.files[0] : null);
      inp.click();
    });
  }
  function applyConfig(cfg, nameInput) {
    for (const k of GAME_KEYS)
      if (typeof cfg.game[k] === 'string')
        lsSet(k, cfg.game[k]);
    const ext = cfg.ext && typeof cfg.ext === 'object' ? cfg.ext : {};
    for (const k of EXT_KEYS)
      if (typeof ext[k] === 'string')
        lsSet(k, ext[k]);
    if (typeof ext.extTheme === 'string') {
      try {
        if (window.chrome && chrome.storage && chrome.storage.local)
          chrome.storage.local.set({ theme: ext.extTheme });
      } catch (_) {
      }
    }
    const name = safeName(cfg.name);
    if (name) {
      lsSet(NAME_KEY, name);
      if (nameInput)
        nameInput.value = name;
    }
    status('Loaded \u201C' + (name || 'config') + '\u201D, restarting\u2026', 'ok');
    setTimeout(() => location.reload(), 900);
  }
  const SLOTS_KEY = 'extCfgSlots';
  const readSlots = () => {
    try {
      const a = JSON.parse(lsGet(SLOTS_KEY));
      return Array.isArray(a) ? [
        a[0] || null,
        a[1] || null,
        a[2] || null
      ] : [
        null,
        null,
        null
      ];
    } catch (_) {
      return [
        null,
        null,
        null
      ];
    }
  };
  const writeSlots = a => lsSet(SLOTS_KEY, JSON.stringify(a));
  const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  function buildSlots(nameInput) {
    const wrap = document.createElement('div');
    wrap.className = 'ext-cfg-slots';
    const render = () => {
      const slots = readSlots();
      wrap.replaceChildren();
      slots.forEach((cfg, i) => {
        const el = document.createElement('div');
        el.className = 'ext-slot' + (cfg ? '' : ' empty');
        el.title = cfg ? 'Apply \u201C' + (cfg.name || 'Slot ' + (i + 1)) + '\u201D' : 'Save the current settings here';
        const num = document.createElement('span');
        num.className = 'num';
        num.textContent = String(i + 1);
        const fold = document.createElement('span');
        fold.className = 'fold';
        fold.innerHTML = '<span class="b"></span><span class="p"></span><span class="f"></span>';
        const nm = document.createElement('span');
        nm.className = 'nm';
        nm.textContent = cfg ? cfg.name || 'Slot ' + (i + 1) : 'Empty';
        el.append(num, fold, nm);
        const save = () => {
          const slotsNow = readSlots();
          slotsNow[i] = collect(safeName(nameInput.value) || 'Slot ' + (i + 1));
          writeSlots(slotsNow);
          render();
          const fresh = wrap.children[i];
          if (fresh)
            fresh.classList.add('flash');
          status('Saved to slot ' + (i + 1), 'ok');
        };
        if (cfg) {
          const acts = document.createElement('span');
          acts.className = 'acts';
          const over = document.createElement('button');
          over.type = 'button';
          over.title = 'Save the current settings over this slot';
          over.innerHTML = ICON_SAVE;
          over.addEventListener('click', e => {
            e.stopPropagation();
            save();
          });
          const del = document.createElement('button');
          del.type = 'button';
          del.title = 'Clear this slot';
          del.innerHTML = ICON_X;
          del.addEventListener('click', e => {
            e.stopPropagation();
            const slotsNow = readSlots();
            slotsNow[i] = null;
            writeSlots(slotsNow);
            render();
            status('Slot ' + (i + 1) + ' cleared');
          });
          acts.append(over, del);
          el.appendChild(acts);
        }
        el.addEventListener('click', e => {
          e.stopPropagation();
          if (!cfg)
            return save();
          if (typeof cfg.game !== 'object')
            return status('This slot is damaged', 'err');
          el.classList.add('flash');
          applyConfig(cfg, nameInput);
        });
        wrap.appendChild(el);
      });
    };
    render();
    return wrap;
  }
  async function loadConfig(nameInput) {
    const file = await pickFile();
    if (!file)
      return;
    let cfg;
    try {
      cfg = JSON.parse(await file.text());
    } catch (_) {
      return status('This file is not a config', 'err');
    }
    if (!cfg || cfg.format !== 'ext-config' || typeof cfg.game !== 'object')
      return status('This file is not an ext config', 'err');
    if (!safeName(cfg.name))
      cfg.name = safeName(file.name.replace(/\.json$/i, ''));
    applyConfig(cfg, nameInput);
  }
  function buildPane(box) {
    const pane = document.createElement('div');
    pane.className = 'ext-cfg-pane';
    const ff = document.createElement('div');
    ff.className = 'ext-ff';
    const items = document.createElement('div');
    items.className = 'ext-ff-items';
    const nameInput = document.createElement('input');
    nameInput.className = 'ext-cfg-name';
    nameInput.placeholder = 'Config name';
    nameInput.maxLength = 60;
    nameInput.spellcheck = false;
    nameInput.value = lsGet(NAME_KEY) || '';
    for (const ev of [
        'keydown',
        'keyup',
        'keypress'
      ])
      nameInput.addEventListener(ev, e => e.stopPropagation());
    const pills = [
      {
        label: 'Save config',
        icon: ICON_SAVE,
        x: -58,
        y: -40,
        r: -6,
        run: () => saveConfig(nameInput)
      },
      {
        label: 'Load config',
        icon: ICON_LOAD,
        x: 58,
        y: -50,
        r: 5,
        run: () => loadConfig(nameInput)
      }
    ];
    pills.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ext-ff-item';
      b.style.setProperty('--i', i);
      b.style.setProperty('--x', p.x + 'px');
      b.style.setProperty('--y', p.y + 'px');
      b.style.setProperty('--r', p.r + 'deg');
      b.innerHTML = p.icon;
      b.appendChild(document.createTextNode(p.label));
      b.addEventListener('click', e => {
        e.stopPropagation();
        p.run();
      });
      items.appendChild(b);
    });
    const folder = document.createElement('div');
    folder.className = 'ext-ff-folder';
    folder.innerHTML = '<span class="ext-ff-back"></span><span class="ext-ff-paper"></span><span class="ext-ff-front"></span>';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ext-ff-trigger';
    trigger.setAttribute('aria-label', 'Configs');
    trigger.addEventListener('click', () => {
      if (ff.hasAttribute('data-open'))
        ff.removeAttribute('data-open');
      else
        ff.setAttribute('data-open', '');
    });
    folder.appendChild(trigger);
    ff.append(items, folder);
    statusEl = document.createElement('div');
    statusEl.className = 'ext-cfg-status';
    const hint = document.createElement('div');
    hint.className = 'ext-cfg-hint';
    hint.innerHTML = '<span>Click the folder to open it</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13"/><path d="M6 12l6 6 6-6"/></svg>';
    pane.append(buildSlots(nameInput), hint, ff, nameInput, statusEl);
    pane.addEventListener('mousedown', e => e.stopPropagation());
    box.appendChild(pane);
    return pane;
  }
  function mount() {
    const cog = document.querySelector('.tabs > .fa-cog');
    const tabs = cog && cog.parentElement;
    const box = tabs && tabs.parentElement;
    if (!box || tabs.querySelector('.ext-cfg-tab'))
      return;
    const tab = document.createElement('i');
    tab.className = 'tab ext-cfg-tab';
    for (const a of cog.attributes)
      if (a.name.startsWith('data-v-'))
        tab.setAttribute(a.name, '');
    tab.setAttribute('tip', 'Configs');
    tab.innerHTML = '<span class="ext-mini-folder"><span class="b"></span><span class="f"></span></span>';
    tabs.appendChild(tab);
    const pane = box.querySelector('.ext-cfg-pane') || buildPane(box);
    const close = () => {
      box.classList.remove('ext-cfg-on');
      const ff = pane.querySelector('.ext-ff');
      if (ff)
        ff.removeAttribute('data-open');
    };
    if (!pane.querySelector('.ext-cfg-close')) {
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'ext-cfg-close';
      x.title = 'Close';
      x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      x.addEventListener('click', e => {
        e.stopPropagation();
        close();
      });
      pane.appendChild(x);
    }
    tab.addEventListener('click', e => {
      e.stopPropagation();
      if (box.classList.contains('ext-cfg-on'))
        return close();
      const content = [...box.children].find(c => c !== tabs && c !== pane);
      const h = content ? content.offsetHeight : 0;
      if (h)
        pane.style.height = h + 'px';
      box.classList.add('ext-cfg-on');
      status('');
    });
    tabs.addEventListener('click', e => {
      if (!e.target.closest('.ext-cfg-tab'))
        close();
    }, true);
    closeCurrent = close;
  }
  let closeCurrent = null;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !closeCurrent)
      return;
    const open = document.querySelector('.ext-cfg-on');
    if (!open)
      return;
    e.stopPropagation();
    closeCurrent();
  }, true);
  setInterval(() => {
    addCss();
    mount();
  }, 700);
})());
