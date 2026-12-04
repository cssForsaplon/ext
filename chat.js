((() => {
  if (window.__extChat)
    return;
  window.__extChat = true;
  const KEY = 'extChatLog';
  const MAX = 100;
  const FIELDS = [
    'gi',
    'hi',
    'ki',
    'li',
    'ii',
    'fi',
    'mi',
    'Ga',
    'ji',
    'extT',
    'extTr'
  ];
  const pad = n => (n < 10 ? '0' : '') + n;
  const fmt = t => {
    const d = new Date(t);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  const CSS = `
.chat-container .chatbox{
  background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,0) 45%),rgba(var(--ext-glass-rgb,0,17,33),.38) !important;
  backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);
  border:1px solid rgba(255,255,255,.13);border-radius:14px !important;box-sizing:border-box;padding:6px 8px;
  box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12),inset 0 0 22px rgba(var(--ext-glass-rgb,0,17,33),.25)}
.chat-container .message-row{padding:1px 5px;border-radius:7px;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.chat-container .message-row:hover{background:rgba(255,255,255,.07)}
.chat-container .chatbox{position:relative}
.chat-container .ext-tr-btn{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:5px;
  vertical-align:1px;border-radius:4px;font:800 10px Nunito,sans-serif;color:#fff;cursor:pointer;user-select:none;
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);opacity:.55;transition:opacity .15s,background .15s}
.chat-container .message-row:hover .ext-tr-btn{opacity:.9}
.chat-container .ext-tr-btn:hover{opacity:1;background:var(--themes-accent,#8ea1ff);border-color:transparent}
.chat-container .message-row[data-ext-tr] .ext-tr-btn{opacity:1;background:var(--themes-accent,#8ea1ff);border-color:transparent}
.chat-container .ext-tr-langs{position:absolute;right:14px;bottom:11px;z-index:2;display:flex;align-items:center;gap:3px;
  padding:1px 4px;border-radius:7px;background:rgba(var(--ext-glass-rgb,0,17,33),.55);border:1px solid rgba(255,255,255,.14);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:700 11px Nunito,sans-serif;color:rgba(255,255,255,.7)}
.chat-container .ext-tr-langs select{all:unset;cursor:pointer;color:#fff;font:800 11px Nunito,sans-serif;padding:1px 2px;border-radius:4px}
.chat-container .ext-tr-langs select:hover{background:rgba(255,255,255,.1)}
.chat-container .ext-tr-langs select:focus{color:var(--themes-accent,#8ea1ff)}
.chat-container .ext-tr-langs option{background:#15171c;color:#fff;font-weight:600}
.chat-container .ext-tr-langs .ext-tr-t{color:var(--themes-accent,#8ea1ff);font-weight:800;margin-right:2px}
.chat-container .chatbox.ext-has-langs #chatbox-input{padding-right:128px !important}
.chat-container .ext-chat-clear{all:unset;position:absolute;top:6px;right:16px;z-index:3;width:28px;height:28px;display:flex;align-items:center;
  justify-content:center;border-radius:8px;cursor:pointer;color:rgba(255,255,255,.85);opacity:.7;
  background:rgba(var(--ext-glass-rgb,0,17,33),.55);border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .15s,color .15s,border-color .15s,transform .15s}
.chat-container .chatbox:hover .ext-chat-clear{opacity:1}
.chat-container .ext-chat-clear:hover{color:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff);transform:scale(1.08)}
.chat-container .ext-chat-clear:active{transform:scale(.94)}
.chat-container .ext-chat-clear svg{width:19px;height:19px;overflow:visible}
.chat-container .ext-chat-clear::after{content:"Clear";position:absolute;top:calc(100% + 6px);right:0;padding:3px 9px;border-radius:7px;
  font:700 11px Nunito,sans-serif;color:#fff;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(-3px);
  background:rgba(var(--ext-glass-rgb,0,17,33),.9);border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 60%,transparent);
  box-shadow:0 6px 16px rgba(0,0,0,.4);transition:opacity .15s,transform .15s}
.chat-container .ext-chat-clear:hover::after{opacity:1;transform:none}
.chat-container .ext-chat-clear.done{color:var(--themes-accent,#8ea1ff)}
.chat-container .message-text[data-ext-time]::after{content:"  " attr(data-ext-time);font-size:11px;
  color:var(--themes-accent,#8ea1ff);opacity:.85;white-space:nowrap}
.chat-container .message-row[data-ext-tr]::after{content:"\\2014  " attr(data-ext-tr);display:block;margin:1px 0 2px 10px;
  font-weight:800;font-size:13px;color:var(--themes-accent,#8ea1ff);white-space:pre-wrap;word-break:break-word}
.chat-container .message-row[data-ext-tr-busy]::after{opacity:.6;font-weight:600}
.chat-container .message-list::-webkit-scrollbar{width:6px}
.chat-container .message-list::-webkit-scrollbar-track{background:transparent}
.chat-container .message-list::-webkit-scrollbar-thumb{background:var(--themes-accent,#8ea1ff);border-radius:3px}
.chat-container #chatbox-input{background:rgba(var(--ext-glass-rgb,0,17,33),.35) !important;
  border:1px solid rgba(255,255,255,.14) !important;border-radius:9px !important;color:#fff !important;
  box-sizing:border-box;padding:4px 9px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.chat-container #chatbox-input::placeholder{color:rgba(255,255,255,.45)}
.chat-container #chatbox-input:focus{border-color:var(--themes-accent,#8ea1ff) !important;outline:none;
  box-shadow:0 0 0 2px rgba(255,255,255,.04),0 0 12px var(--themes-accent,#8ea1ff)}
.chat-container .toast-list .message-row{
  background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,0) 50%),rgba(var(--ext-glass-rgb,0,17,33),.42) !important;
  backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);
  border:1px solid rgba(255,255,255,.12);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
`;
  function addCss() {
    if (document.getElementById('ext-chat-css') || !document.head)
      return;
    const st = document.createElement('style');
    st.id = 'ext-chat-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function load() {
    try {
      const a = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(a) ? a : [];
    } catch (_) {
      return [];
    }
  }
  function save(vm) {
    try {
      const list = vm.Pk.slice(-MAX).map(m => {
        const o = {};
        for (const f of FIELDS)
          if (m[f] !== undefined && m[f] !== null)
            o[f] = m[f];
        return o;
      });
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (_) {
    }
  }
  let saveTimer = 0;
  function saveSoon(vm) {
    if (!vm)
      return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => save(vm), 300);
  }
  const setData = (el, key, val) => {
    if (!el)
      return;
    if ((el.dataset[key] || '') === (val || ''))
      return;
    if (val)
      el.dataset[key] = val;
    else
      delete el.dataset[key];
  };
  let chatVm = null;
  function sync() {
    let stamped = false;
    for (const row of document.querySelectorAll('.chat-container .message-row')) {
      const v = row.__vue__;
      const msg = v && v.gb;
      if (msg && msg.extT == null) {
        msg.extT = Date.now();
        stamped = true;
      }
      const text = row.querySelector('.message-text');
      setData(text, 'extTime', msg && msg.extT && msg.gi ? fmt(msg.extT) : '');
      if (msg && msg.hi && !row.querySelector('.ext-tr-btn')) {
        const b = document.createElement('span');
        b.className = 'ext-tr-btn';
        b.textContent = 'T';
        b.title = 'Translate';
        row.appendChild(b);
      }
      setData(row, 'extTr', msg && msg.extTr ? msg.extTr : '');
      setData(row, 'extTrBusy', msg && msg.extTrBusy ? '1' : '');
    }
    if (stamped)
      saveSoon(chatVm);
  }
  const lsGet = (k, d) => {
    try {
      return localStorage.getItem(k) || d;
    } catch (_) {
      return d;
    }
  };
  const NAMES = {
    ru: 'Russian',
    en: 'English',
    uk: 'Ukrainian',
    de: 'German',
    fr: 'French',
    es: 'Spanish',
    pt: 'Portuguese',
    it: 'Italian',
    pl: 'Polish',
    tr: 'Turkish',
    nl: 'Dutch',
    sv: 'Swedish',
    cs: 'Czech',
    ro: 'Romanian',
    ar: 'Arabic',
    'zh-CN': 'Chinese',
    ja: 'Japanese',
    ko: 'Korean',
    vi: 'Vietnamese',
    id: 'Indonesian'
  };
  let reqId = 0;
  const pending = new Map();
  window.addEventListener('message', e => {
    const d = e.data;
    if (!d || d.__extTrRes !== true)
      return;
    const done = pending.get(d.id);
    if (!done)
      return;
    pending.delete(d.id);
    done(d);
  });
  function translate(text, from, to) {
    return new Promise(res => {
      const id = ++reqId;
      pending.set(id, res);
      window.postMessage({
        __extTrReq: true,
        id,
        text,
        from,
        to
      }, '*');
      setTimeout(() => {
        if (!pending.has(id))
          return;
        pending.delete(id);
        res({ error: 'timeout' });
      }, 10000);
    });
  }
  const LANGS = [
    [
      'ru',
      'RU'
    ],
    [
      'en',
      'EN'
    ],
    [
      'uk',
      'UK'
    ],
    [
      'de',
      'DE'
    ],
    [
      'fr',
      'FR'
    ],
    [
      'es',
      'ES'
    ],
    [
      'pt',
      'PT'
    ],
    [
      'it',
      'IT'
    ],
    [
      'pl',
      'PL'
    ],
    [
      'tr',
      'TR'
    ],
    [
      'nl',
      'NL'
    ],
    [
      'sv',
      'SV'
    ],
    [
      'cs',
      'CS'
    ],
    [
      'ro',
      'RO'
    ],
    [
      'ar',
      'AR'
    ],
    [
      'zh-CN',
      'ZH'
    ],
    [
      'ja',
      'JA'
    ],
    [
      'ko',
      'KO'
    ],
    [
      'vi',
      'VI'
    ],
    [
      'id',
      'ID'
    ]
  ];
  const defaultTo = () => 'en';
  function langSelect(key, list, def) {
    const sel = document.createElement('select');
    const cur = lsGet(key, def);
    for (const [code, label] of list) {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = label;
      o.title = NAMES[code] || 'Auto detect';
      if (code === cur)
        o.selected = true;
      sel.appendChild(o);
    }
    sel.title = key === 'extTrFrom' ? 'Translate from' : 'Translate to';
    sel.addEventListener('change', () => {
      try {
        localStorage.setItem(key, sel.value);
      } catch (_) {
      }
    });
    for (const ev of [
        'mousedown',
        'keydown',
        'keyup',
        'wheel'
      ])
      sel.addEventListener(ev, e => e.stopPropagation());
    return sel;
  }
  const ICON_BROOM = '<svg viewBox="0 0 24 24"><g transform="rotate(38 12 12)">' + '<path d="M12 0.5V10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/>' + '<rect x="8.6" y="9.6" width="6.8" height="2.6" rx="0.9" fill="currentColor"/>' + '<path d="M8.9 12.9h6.2l4.1 8.2c.3.7-.2 1.4-.9 1.4H5.7c-.7 0-1.2-.7-.9-1.4z" fill="currentColor"/>' + '<path d="M10.6 14.6l-1.9 6.4M12 14.6v6.5M13.4 14.6l1.9 6.4" stroke="rgba(0,0,0,.55)" stroke-width="1" stroke-linecap="round" fill="none"/>' + '</g></svg>';
  function mountClear() {
    const box = document.querySelector('.chat-container .chatbox');
    if (!box || box.querySelector('.ext-chat-clear'))
      return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ext-chat-clear';
    b.setAttribute('aria-label', 'Clear');
    b.innerHTML = ICON_BROOM;
    b.addEventListener('mousedown', e => e.stopPropagation());
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (chatVm) {
        chatVm.Pk.splice(0, chatVm.Pk.length);
        if (Array.isArray(chatVm.Kk))
          chatVm.Kk.splice(0, chatVm.Kk.length);
      }
      clearTimeout(saveTimer);
      try {
        localStorage.removeItem(KEY);
      } catch (_) {
      }
      b.classList.add('done');
      setTimeout(() => b.classList.remove('done'), 700);
    });
    box.appendChild(b);
  }
  function mountLangs() {
    const box = document.querySelector('.chat-container .chatbox');
    if (!box || box.querySelector('.ext-tr-langs'))
      return;
    const wrap = document.createElement('div');
    wrap.className = 'ext-tr-langs';
    const t = document.createElement('span');
    t.className = 'ext-tr-t';
    t.textContent = 'T';
    const arrow = document.createElement('span');
    arrow.textContent = '\u2192';
    wrap.append(t, langSelect('extTrFrom', [[
        'auto',
        'AUTO'
      ]].concat(LANGS), 'auto'), arrow, langSelect('extTrTo', LANGS, defaultTo()));
    wrap.addEventListener('mousedown', e => e.stopPropagation());
    box.appendChild(wrap);
    box.classList.add('ext-has-langs');
  }
  document.addEventListener('click', async e => {
    const btn = e.target && e.target.closest && e.target.closest('.chat-container .ext-tr-btn');
    if (!btn)
      return;
    const row = btn.closest('.message-row');
    const msg = row && row.__vue__ && row.__vue__.gb;
    if (!msg || !msg.hi || msg.extTrBusy)
      return;
    e.stopPropagation();
    if (msg.extTr) {
      msg.extTr = null;
      sync();
      saveSoon(chatVm);
      return;
    }
    const from = lsGet('extTrFrom', 'auto');
    const to = lsGet('extTrTo', defaultTo());
    msg.extTrBusy = true;
    msg.extTr = '...';
    sync();
    const r = await translate(String(msg.ki || msg.hi), from, to);
    msg.extTrBusy = false;
    if (r.error)
      msg.extTr = 'translation failed';
    else if (r.src && r.src.toLowerCase() === to.toLowerCase().slice(0, 2) && r.text.trim() === String(msg.hi).trim())
      msg.extTr = 'already ' + (NAMES[to] || to);
    else
      msg.extTr = r.text;
    sync();
    saveSoon(chatVm);
  }, true);
  function hook(vm) {
    if (vm.__extHooked)
      return;
    vm.__extHooked = true;
    chatVm = vm;
    for (const m of vm.Pk)
      if (m.extT == null)
        m.extT = Date.now();
    vm.dl = function () {
      this.Kk.splice(0, this.Kk.length);
    };
    if (!vm.Pk.length) {
      const saved = load();
      if (saved.length) {
        for (const m of saved) {
          m.Uc = vm.Wk++;
          m.bl = 0;
        }
        vm.Pk.push(...saved);
      }
    }
  }
  let observed = null;
  const observer = new MutationObserver(sync);
  setInterval(() => {
    addCss();
    const c = document.querySelector('.chat-container');
    if (!c)
      return;
    const vm = c.__vue__;
    if (vm && Array.isArray(vm.Pk) && typeof vm.al === 'function')
      hook(vm);
    mountLangs();
    mountClear();
    if (observed !== c) {
      observed = c;
      observer.disconnect();
      observer.observe(c, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
    sync();
  }, 500);
})());
