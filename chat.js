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
.chat-container .ext-chat-btn{all:unset;position:absolute;top:6px;right:16px;z-index:3;width:28px;height:28px;display:flex;align-items:center;
  justify-content:center;border-radius:8px;cursor:pointer;color:rgba(255,255,255,.85);opacity:.7;
  background:rgba(var(--ext-glass-rgb,0,17,33),.55);border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .15s,color .15s,border-color .15s,transform .15s}
.chat-container .ext-chat-log{right:50px}
.chat-container .ext-chat-out{right:84px}
.chat-container .ext-chat-out.on{color:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff)}
.chat-container .ext-chat-out .lang{position:absolute;bottom:-4px;right:-5px;padding:0 3px;border-radius:4px;font:900 8px Nunito,sans-serif;
  color:#fff;background:var(--themes-accent,#8ea1ff);line-height:12px}
.ext-out-menu{position:fixed;z-index:2147483400;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:8px;border-radius:12px;
  background:rgba(var(--ext-glass-rgb,0,17,33),.82);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  box-shadow:0 14px 36px rgba(0,0,0,.5);font:700 11px Nunito,sans-serif;color:#fff;animation:ext-log-in .15s ease-out}
.ext-out-menu .t{grid-column:1/-1;padding:0 2px 4px;opacity:.7;font-weight:800}
.ext-out-menu button{all:unset;cursor:pointer;text-align:center;padding:4px 8px;border-radius:7px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
.ext-out-menu button:hover{border-color:var(--themes-accent,#8ea1ff)}
.ext-out-menu button.sel{background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 40%,transparent);border-color:var(--themes-accent,#8ea1ff)}
.ext-out-menu button.off{grid-column:1/-1}
.chat-container .chatbox:hover .ext-chat-btn{opacity:1}
.chat-container .ext-chat-btn:hover{color:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff);transform:scale(1.08)}
.chat-container .ext-chat-btn:active{transform:scale(.94)}
.chat-container .ext-chat-btn svg{width:19px;height:19px;overflow:visible}
.chat-container .ext-chat-btn::after{content:attr(data-tip);position:absolute;top:calc(100% + 6px);right:0;padding:3px 9px;border-radius:7px;
  font:700 11px Nunito,sans-serif;color:#fff;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(-3px);
  background:rgba(var(--ext-glass-rgb,0,17,33),.9);border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 60%,transparent);
  box-shadow:0 6px 16px rgba(0,0,0,.4);transition:opacity .15s,transform .15s}
.chat-container .ext-chat-btn:hover::after{opacity:1;transform:none}
.chat-container .ext-chat-btn.done,.chat-container .ext-chat-log.on{color:var(--themes-accent,#8ea1ff)}
#ext-chatlog{--lg-acc:var(--themes-accent,#8ea1ff);--lg-ink:color-mix(in srgb,var(--lg-acc) 75%,transparent);--lg-ink2:color-mix(in srgb,var(--lg-acc) 70%,#fff);--lg-text:#fff;--lg-p0:rgba(255,255,255,.22);--lg-p1:rgba(var(--ext-glass-rgb,0,17,33),.5);--lg-p2:rgba(var(--ext-glass-rgb,0,17,33),.62);--lg-p3:rgba(var(--ext-glass-rgb,0,17,33),.85)}
#ext-chatlog{position:fixed;z-index:2147483300;left:24px;top:90px;width:380px;height:440px;min-width:260px;min-height:210px;
  max-width:90vw;max-height:85vh;resize:both;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;padding:2px 4px;
  color:var(--lg-text);font:14px Georgia,"Times New Roman",serif;
  animation:ext-log-in .2s ease-out}
@keyframes ext-log-in{from{opacity:0;transform:translateY(8px) scale(.97)}}
#ext-chatlog .lg-roll{flex:none;position:relative;z-index:3;height:24px;box-sizing:border-box;border-radius:12px;
  border:2px solid var(--lg-ink);background:linear-gradient(180deg,var(--lg-p0) 0%,var(--lg-p2) 45%,var(--lg-p3) 100%);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 5px color-mix(in srgb,var(--lg-ink) 25%,transparent)}
#ext-chatlog .lg-roll::before{content:"";position:absolute;top:1px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;
  border:2px solid var(--lg-ink);background:radial-gradient(circle,var(--lg-ink) 0 2px,var(--lg-p2) 2.5px 5px,var(--lg-ink) 5.5px 6.5px,var(--lg-p0) 7px)}
#ext-chatlog .lg-roll.top::before{left:2px}
#ext-chatlog .lg-roll.bot::before{right:2px}
#ext-chatlog .lg-wrap{position:relative;flex:1;min-height:0;margin:-9px 7px;z-index:1}
#ext-chatlog .lg-edge,#ext-chatlog .lg-paper{position:absolute;inset:0}
#ext-chatlog .lg-edge{background:var(--lg-ink)}
#ext-chatlog .lg-paper{display:flex;flex-direction:column;padding:12px 4px 12px;box-sizing:border-box;
  background:radial-gradient(ellipse at 18% 22%,color-mix(in srgb,var(--lg-ink) 14%,transparent),transparent 42%),
    radial-gradient(ellipse at 82% 68%,color-mix(in srgb,var(--lg-ink) 13%,transparent),transparent 46%),
    radial-gradient(ellipse at 50% 100%,color-mix(in srgb,var(--lg-ink) 12%,transparent),transparent 55%),
    linear-gradient(180deg,var(--lg-p1),var(--lg-p2))}
#ext-chatlog .lg-head{display:flex;align-items:center;gap:8px;padding:4px 10px 7px 12px;cursor:move;user-select:none;
  border-bottom:1px dashed color-mix(in srgb,var(--lg-ink) 45%,transparent)}
#ext-chatlog .lg-head svg.ic{width:19px;height:19px;color:var(--lg-ink);flex:none}
#ext-chatlog .lg-title{font-weight:700;font-size:16px;color:var(--lg-text);letter-spacing:.02em}
#ext-chatlog .lg-count{font:600 11px Nunito,sans-serif;color:var(--lg-ink);opacity:.75;flex:1}
#ext-chatlog .lg-btn{all:unset;cursor:pointer;height:24px;padding:0 10px;border-radius:7px;display:flex;align-items:center;gap:5px;
  font:700 11px Nunito,sans-serif;color:var(--lg-ink2);background:color-mix(in srgb,var(--lg-ink) 12%,transparent);border:1px solid color-mix(in srgb,var(--lg-ink) 50%,transparent);
  transition:background .15s,border-color .15s,color .15s}
#ext-chatlog .lg-btn:hover{background:color-mix(in srgb,var(--lg-ink) 24%,transparent);border-color:var(--lg-ink)}
#ext-chatlog .lg-btn.sure{background:#b3261e;border-color:#7a1a14;color:#fff}
#ext-chatlog .lg-btn.x{width:24px;padding:0;justify-content:center;font-size:16px}
#ext-chatlog .lg-list{flex:1;overflow-y:auto;padding:6px 8px 4px 12px;overscroll-behavior:contain;
  scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--lg-ink) 60%,transparent) transparent}
#ext-chatlog .lg-list::-webkit-scrollbar{width:6px}
#ext-chatlog .lg-list::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--lg-ink) 60%,transparent);border-radius:3px}
#ext-chatlog .lg-row{padding:2px 4px;border-radius:5px;line-height:1.38;word-break:break-word}
#ext-chatlog .lg-row:hover{background:color-mix(in srgb,var(--lg-ink) 10%,transparent)}
#ext-chatlog .lg-time{font:700 11px Nunito,sans-serif;color:var(--lg-ink2);margin-right:6px;white-space:nowrap}
#ext-chatlog .lg-srv{font:600 10px Nunito,sans-serif;color:var(--lg-ink2);opacity:.6;margin-right:6px;white-space:nowrap}
#ext-chatlog .lg-name{font-weight:700;color:var(--lg-text)}
#ext-chatlog .lg-row.sys .lg-text{opacity:.6;font-style:italic}
#ext-chatlog .lg-day{display:flex;align-items:center;gap:8px;margin:9px 0 5px;font:700 11px Nunito,sans-serif;color:var(--lg-ink);opacity:.7;letter-spacing:.05em}
#ext-chatlog .lg-day::before,#ext-chatlog .lg-day::after{content:"";flex:1;border-top:1px solid color-mix(in srgb,var(--lg-ink) 40%,transparent)}
#ext-chatlog .lg-empty{opacity:.55;text-align:center;margin-top:30px;font-size:13px;font-style:italic}
#ext-chatlog .lg-paper,#ext-chatlog .lg-roll{backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%)}
#ext-chatlog .lg-roll{border-width:1px;box-shadow:0 8px 22px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.25),inset 0 -4px 8px rgba(0,0,0,.3)}
#ext-chatlog .lg-roll::before{border-width:1px;top:2px;background:radial-gradient(circle,var(--lg-acc) 0 2px,transparent 2.5px 5px,var(--lg-acc) 5.5px 6.5px,rgba(255,255,255,.12) 7px)}
#ext-chatlog .lg-paper{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,0) 45%),radial-gradient(ellipse at 82% 68%,color-mix(in srgb,var(--lg-acc) 12%,transparent),transparent 50%),linear-gradient(180deg,var(--lg-p1),var(--lg-p2))}
#ext-chatlog .lg-head{border-bottom-color:rgba(255,255,255,.16)}
#ext-chatlog .lg-head svg.ic{color:var(--lg-acc)}
#ext-chatlog .lg-btn{color:#fff;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);text-shadow:none}
#ext-chatlog .lg-btn:hover{background:rgba(255,255,255,.14);border-color:var(--lg-acc);color:var(--lg-acc)}
#ext-chatlog .lg-btn.sure{background:#b3261e;border-color:#ff6b61;color:#fff}
#ext-chatlog .lg-row:hover{background:rgba(255,255,255,.07)}
#ext-chatlog .lg-srv{color:#fff;opacity:.45}
#ext-chatlog .lg-count{color:#fff;opacity:.5}
#ext-chatlog .lg-day{color:rgba(255,255,255,.55);opacity:1}
#ext-chatlog .lg-day::before,#ext-chatlog .lg-day::after{border-top-color:rgba(255,255,255,.16)}
#ext-chatlog .lg-list{scrollbar-color:var(--lg-acc) transparent}
#ext-chatlog .lg-list::-webkit-scrollbar-thumb{background:var(--lg-acc)}
#ext-chatlog .lg-paper,#ext-chatlog .lg-roll{backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%)}
#ext-chatlog .lg-paper{background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,0) 30%),rgba(var(--ext-glass-rgb,0,17,33),.42)}
#ext-chatlog .lg-edge{background:rgba(255,255,255,.12)}
#ext-chatlog .lg-roll{border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 55%,rgba(0,0,0,.18)),rgba(var(--ext-glass-rgb,0,17,33),.55);
  box-shadow:0 10px 28px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.14)}
#ext-chatlog .lg-roll::before{border:1px solid rgba(255,255,255,.18);background:radial-gradient(circle,var(--lg-acc) 0 2px,transparent 2.5px 4.8px,rgba(255,255,255,.35) 5.2px 6px,rgba(var(--ext-glass-rgb,0,17,33),.6) 6.5px)}
#ext-chatlog .lg-head{border-bottom:1px solid rgba(255,255,255,.09)}
#ext-chatlog .lg-btn{color:#fff;background:color-mix(in srgb,var(--lg-acc) 20%,transparent);border:1px solid color-mix(in srgb,var(--lg-acc) 40%,transparent);backdrop-filter:blur(6px)}
#ext-chatlog .lg-btn:hover{color:#fff;background:color-mix(in srgb,var(--lg-acc) 33%,transparent);border-color:color-mix(in srgb,var(--lg-acc) 60%,transparent)}
#ext-chatlog .lg-btn:active{background:color-mix(in srgb,var(--lg-acc) 47%,transparent)}
#ext-chatlog .lg-btn.sure{background:#b3261e;border-color:#ff6b61}
#ext-chatlog .lg-time{color:var(--lg-acc)}
#ext-chatlog .lg-list{scrollbar-color:color-mix(in srgb,var(--lg-acc) 70%,transparent) transparent}
#ext-chatlog .lg-row{position:relative;padding-right:22px}
#ext-chatlog .lg-pin{all:unset;position:absolute;right:2px;top:3px;width:16px;height:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:4px;color:#fff;opacity:0;transition:opacity .15s,color .15s}
#ext-chatlog .lg-pin svg{width:12px;height:12px}
#ext-chatlog .lg-row:hover .lg-pin{opacity:.55}
#ext-chatlog .lg-pin:hover{opacity:1 !important;color:var(--lg-acc)}
#ext-chatlog .lg-row.pinned .lg-pin{opacity:1;color:var(--lg-acc)}
#ext-chatlog .lg-row.pinned{background:color-mix(in srgb,var(--lg-acc) 10%,transparent)}
#ext-chatlog .lg-pins{flex:none;max-height:32%;overflow-y:auto;margin:6px 8px 0 10px;padding:4px;border-radius:9px;background:color-mix(in srgb,var(--lg-acc) 12%,rgba(0,0,0,.2));border:1px solid color-mix(in srgb,var(--lg-acc) 35%,transparent);scrollbar-width:thin}
#ext-chatlog .lg-pins[hidden]{display:none}
#ext-chatlog .lg-pins .lg-row{cursor:pointer;background:none}
#ext-chatlog .lg-pins .lg-row:hover{background:rgba(255,255,255,.07)}
#ext-chatlog .lg-pday{font:700 10px Nunito,sans-serif;color:#fff;opacity:.45;margin-right:5px}
#ext-chatlog .lg-row.flash{animation:ext-lg-flash 1.2s ease-out}
@keyframes ext-lg-flash{0%,30%{background:color-mix(in srgb,var(--lg-acc) 40%,transparent)}}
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
.chat-container #chatbox-input.ext-out-busy{opacity:.55}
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
        pushHist(msg);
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
  const OUT_KEY = 'extTrOut';
  const ICON_OUT = '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + '<path d="M3 5h9M7.5 3v2M5 5c.6 3 2.6 5.5 5.5 6.8M10 5c-.7 3.4-3 6.2-6 7.5"/>' + '<path d="M12.5 21l4-9 4 9M14 17.6h5"/></g></svg>';
  let outMenu = null;
  const outLang = () => lsGet(OUT_KEY, '');
  function paintOut() {
    const b = document.querySelector('.chat-container .ext-chat-out');
    if (!b)
      return;
    const l = outLang();
    b.classList.toggle('on', !!l);
    let badge = b.querySelector('.lang');
    if (l) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'lang';
        b.appendChild(badge);
      }
      badge.textContent = (LANGS.find(x => x[0] === l) || [
        l,
        l
      ])[1];
      b.dataset.tip = 'My messages \u2192 ' + (NAMES[l] || l);
    } else {
      if (badge)
        badge.remove();
      b.dataset.tip = 'Translate my messages';
    }
  }
  function closeOutMenu() {
    if (outMenu)
      outMenu.remove();
    outMenu = null;
  }
  function openOutMenu(btn) {
    if (outMenu)
      return closeOutMenu();
    outMenu = document.createElement('div');
    outMenu.className = 'ext-out-menu';
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = 'Send my messages in:';
    outMenu.appendChild(t);
    const cur = outLang();
    const add = (code, label, cls) => {
      const o = document.createElement('button');
      o.type = 'button';
      o.textContent = label;
      o.title = NAMES[code] || 'Send as typed';
      o.className = (cls || '') + (code === cur ? ' sel' : '');
      o.addEventListener('click', e => {
        e.stopPropagation();
        try {
          code ? localStorage.setItem(OUT_KEY, code) : localStorage.removeItem(OUT_KEY);
        } catch (_) {
        }
        paintOut();
        closeOutMenu();
      });
      outMenu.appendChild(o);
    };
    add('', 'Off (send as typed)', 'off');
    for (const [code, label] of LANGS)
      add(code, label);
    for (const ev of [
        'mousedown',
        'pointerdown',
        'wheel',
        'keydown'
      ])
      outMenu.addEventListener(ev, e => e.stopPropagation());
    document.body.appendChild(outMenu);
    const r = btn.getBoundingClientRect();
    const w = outMenu.offsetWidth, h = outMenu.offsetHeight;
    outMenu.style.left = Math.max(6, Math.min(r.right - w, innerWidth - w - 6)) + 'px';
    outMenu.style.top = (r.top - h - 8 > 6 ? r.top - h - 8 : r.bottom + 8) + 'px';
  }
  document.addEventListener('mousedown', e => {
    if (outMenu && !outMenu.contains(e.target) && !e.target.closest('.ext-chat-out'))
      closeOutMenu();
  }, true);
  function mountOut() {
    const box = document.querySelector('.chat-container .chatbox');
    if (!box || box.querySelector('.ext-chat-out'))
      return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ext-chat-btn ext-chat-out';
    b.setAttribute('aria-label', 'Translate my messages');
    b.innerHTML = ICON_OUT;
    b.addEventListener('mousedown', e => e.stopPropagation());
    b.addEventListener('click', e => {
      e.stopPropagation();
      openOutMenu(b);
    });
    box.appendChild(b);
    paintOut();
  }
  let resending = false, outBusy = false;
  document.addEventListener('keydown', async e => {
    if (resending || e.key !== 'Enter')
      return;
    const input = e.target;
    if (!input || input.id !== 'chatbox-input')
      return;
    const to = outLang();
    const text = input.value.trim();
    if (!to || !text || text.startsWith('/'))
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (outBusy)
      return;
    outBusy = true;
    input.classList.add('ext-out-busy');
    const res = await translate(text, 'auto', to);
    outBusy = false;
    input.classList.remove('ext-out-busy');
    if (!res.error && res.text) {
      const max = input.maxLength > 0 ? input.maxLength : 100;
      input.value = res.text.slice(0, max);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    resending = true;
    try {
      input.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      }));
    } finally {
      resending = false;
    }
  }, true);
  function mountClear() {
    const box = document.querySelector('.chat-container .chatbox');
    if (!box || box.querySelector('.ext-chat-clear'))
      return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ext-chat-btn ext-chat-clear';
    b.dataset.tip = 'Clear';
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
  const HIST_KEY = 'extChatHistory';
  const HIST_MAX = 3000;
  const BOX_KEY = 'extChatLogBox';
  try {
    localStorage.removeItem('extChatLogOpen');
  } catch (_) {
  }
  const ICON_SCROLL = '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + '<path d="M7 6.2v11.6M17 6.2v11.6"/><path d="M5.6 3.2h12.2a1.8 1.8 0 0 1 0 3.6H6.2"/><path d="M6.2 6.8a1.8 1.8 0 1 1-.6-3.6"/>' + '<path d="M18.4 20.8H6.2a1.8 1.8 0 0 1 0-3.6h11.6"/><path d="M17.8 17.2a1.8 1.8 0 1 1 .6 3.6"/>' + '<path d="M9.6 10h4.8M9.6 12.6h4.8M9.6 15.2h3"/></g></svg>';
  const ICON_PIN = '<svg viewBox="0 0 24 24"><path d="M15 3l6 6-3 1-4 4 1 4-2 2-4-4-5 5-1-1 5-5-4-4 2-2 4 1 4-4z" fill="currentColor"/></svg>';
  let history = ((() => {
    try {
      const a = JSON.parse(localStorage.getItem(HIST_KEY));
      return Array.isArray(a) ? a : [];
    } catch (_) {
      return [];
    }
  })());
  let histTimer = 0;
  let histDirty = false, histAt = 0;
  const playing = () => document.documentElement.classList.contains('ext-playing');
  const writeHist = () => {
    clearTimeout(histTimer);
    histTimer = 0;
    if (!histDirty)
      return;
    histDirty = false;
    histAt = Date.now();
    try {
      localStorage.setItem(HIST_KEY, JSON.stringify(history));
    } catch (_) {
    }
  };
  const saveHist = () => {
    histDirty = true;
    if (playing()) {
      if (!histTimer)
        histTimer = setTimeout(writeHist, Math.max(400, 20000 - (Date.now() - histAt)));
      return;
    }
    clearTimeout(histTimer);
    histTimer = setTimeout(writeHist, 400);
  };
  addEventListener('pagehide', writeHist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden)
      writeHist();
  });
  new MutationObserver(() => {
    if (histDirty && !playing())
      writeHist();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  });
  let srvVm = null;
  function serverName() {
    try {
      if (!srvVm || !srvVm.$el || !srvVm.$el.isConnected) {
        srvVm = null;
        for (const el of document.querySelectorAll('div')) {
          const v = el.__vue__;
          if (v && v.qa && v.qa.ta && v.qa.ta.name) {
            srvVm = v;
            break;
          }
        }
      }
      const ta = srvVm && srvVm.qa && srvVm.qa.ta;
      return ta ? [
        ta.region,
        ta.name
      ].filter(Boolean).join(' ') : '';
    } catch (_) {
      return '';
    }
  }
  function pushHist(msg) {
    const e = {
      t: msg.extT || Date.now(),
      n: String(msg.gi || ''),
      c: String(msg.li || ''),
      x: String(msg.hi || ''),
      s: serverName()
    };
    if (!e.x)
      return;
    history.push(e);
    if (history.length > HIST_MAX) {
      let drop = history.length - HIST_MAX;
      history = history.filter(x => drop > 0 && !x.p ? (drop--, false) : true);
      if (logWin)
        renderLog();
    }
    saveHist();
    if (logWin)
      appendRow(e, history[history.length - 2]);
  }
  const HEX = /^#?[0-9a-f]{6}$/i;
  const dayOf = t => {
    const d = new Date(t);
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  };
  let logWin = null, logList = null, logCount = null;
  function rowEl(e) {
    const r = document.createElement('div');
    r.className = 'lg-row' + (e.n ? '' : ' sys');
    const tm = document.createElement('span');
    tm.className = 'lg-time';
    tm.textContent = fmt(e.t);
    r.appendChild(tm);
    if (e.s) {
      const s = document.createElement('span');
      s.className = 'lg-srv';
      s.textContent = e.s;
      r.appendChild(s);
    }
    if (e.n) {
      const n = document.createElement('span');
      n.className = 'lg-name';
      n.textContent = e.n;
      if (HEX.test(e.c))
        n.style.color = '#' + e.c.replace('#', '');
      r.append(n, document.createTextNode(': '));
    }
    const x = document.createElement('span');
    x.className = 'lg-text';
    x.textContent = e.x;
    r.appendChild(x);
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'lg-pin';
    pin.title = e.p ? 'Unpin' : 'Pin';
    pin.innerHTML = ICON_PIN;
    pin.addEventListener('click', ev => {
      ev.stopPropagation();
      togglePin(e);
    });
    r.appendChild(pin);
    if (e.p)
      r.classList.add('pinned');
    return r;
  }
  let logPins = null;
  function renderPins() {
    if (!logPins)
      return;
    const pins = history.filter(e => e.p);
    logPins.replaceChildren(...pins.map(e => {
      const row = rowEl(e);
      const d = document.createElement('span');
      d.className = 'lg-pday';
      d.textContent = dayOf(e.t);
      row.insertBefore(d, row.firstChild);
      row.addEventListener('click', () => {
        const i = history.indexOf(e);
        const el = logList && logList.querySelector('[data-i="' + i + '"]');
        if (el) {
          el.scrollIntoView({ block: 'center' });
          el.classList.remove('flash');
          void el.offsetWidth;
          el.classList.add('flash');
        }
      });
      return row;
    }));
    logPins.hidden = !pins.length;
  }
  function togglePin(e) {
    if (e.p)
      delete e.p;
    else
      e.p = 1;
    saveHist();
    const top = logList ? logList.scrollTop : 0;
    renderLog();
    if (logList)
      logList.scrollTop = top;
  }
  const lineOf = e => '[' + dayOf(e.t) + ' ' + fmt(e.t) + ']' + (e.s ? ' [' + e.s + ']' : '') + ' ' + (e.n ? e.n + ': ' : '') + e.x;
  function downloadLog() {
    const pins = history.filter(e => e.p);
    let txt = '';
    const NL = '\r\n';
    if (pins.length)
      txt += '=== Pinned ===' + NL + pins.map(lineOf).join(NL) + NL + NL + '=== Chat log ===' + NL;
    txt += history.map(lineOf).join(NL) + NL;
    const d = new Date();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8' }));
    a.download = 'chat-log-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function dayEl(t) {
    const d = document.createElement('div');
    d.className = 'lg-day';
    d.textContent = dayOf(t);
    return d;
  }
  function setCount() {
    if (logCount)
      logCount.textContent = history.length + ' messages';
  }
  function renderLog() {
    if (!logList)
      return;
    const frag = document.createDocumentFragment();
    let prev = null;
    for (const e of history) {
      if (!prev || dayOf(prev.t) !== dayOf(e.t))
        frag.appendChild(dayEl(e.t));
      const row = rowEl(e);
      row.dataset.i = String(history.indexOf(e));
      frag.appendChild(row);
      prev = e;
    }
    if (!history.length) {
      const em = document.createElement('div');
      em.className = 'lg-empty';
      em.textContent = 'No messages yet';
      frag.appendChild(em);
    }
    logList.replaceChildren(frag);
    logList.scrollTop = logList.scrollHeight;
    renderPins();
    setCount();
  }
  function appendRow(e, prev) {
    if (!logList)
      return;
    const stick = logList.scrollHeight - logList.scrollTop - logList.clientHeight < 40;
    const empty = logList.querySelector('.lg-empty');
    if (empty)
      empty.remove();
    if (!prev || dayOf(prev.t) !== dayOf(e.t))
      logList.appendChild(dayEl(e.t));
    const row = rowEl(e);
    row.dataset.i = String(history.length - 1);
    logList.appendChild(row);
    if (stick)
      logList.scrollTop = logList.scrollHeight;
    setCount();
  }
  function saveBox() {
    if (!logWin)
      return;
    const r = logWin.getBoundingClientRect();
    try {
      localStorage.setItem(BOX_KEY, JSON.stringify({
        l: Math.round(r.left),
        t: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height)
      }));
    } catch (_) {
    }
  }
  function placeBox() {
    let b = null;
    try {
      b = JSON.parse(localStorage.getItem(BOX_KEY));
    } catch (_) {
    }
    if (!b)
      return;
    const w = Math.max(260, Math.min(b.w || 380, innerWidth - 20));
    const h = Math.max(180, Math.min(b.h || 420, innerHeight - 20));
    logWin.style.width = w + 'px';
    logWin.style.height = h + 'px';
    logWin.style.left = Math.max(0, Math.min(b.l, innerWidth - w)) + 'px';
    logWin.style.top = Math.max(0, Math.min(b.t, innerHeight - 40)) + 'px';
  }
  function openLog() {
    if (logWin)
      return;
    addCss();
    logWin = document.createElement('div');
    logWin.id = 'ext-chatlog';
    const head = document.createElement('div');
    head.className = 'lg-head';
    head.innerHTML = ICON_SCROLL.replace('<svg', '<svg class="ic"');
    const title = document.createElement('span');
    title.className = 'lg-title';
    title.textContent = 'Chat log';
    logCount = document.createElement('span');
    logCount.className = 'lg-count';
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'lg-btn';
    clear.textContent = 'Clear';
    let sureTimer = 0;
    clear.addEventListener('click', () => {
      if (!clear.classList.contains('sure')) {
        clear.classList.add('sure');
        clear.textContent = 'Sure?';
        sureTimer = setTimeout(() => {
          clear.classList.remove('sure');
          clear.textContent = 'Clear';
        }, 2500);
        return;
      }
      clearTimeout(sureTimer);
      clear.classList.remove('sure');
      clear.textContent = 'Clear';
      history = history.filter(e => e.p);
      clearTimeout(histTimer);
      histTimer = 0;
      histDirty = false;
      try {
        if (history.length)
          localStorage.setItem(HIST_KEY, JSON.stringify(history));
        else
          localStorage.removeItem(HIST_KEY);
      } catch (_) {
      }
      renderLog();
    });
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'lg-btn x';
    x.title = 'Close';
    x.textContent = '\xD7';
    x.addEventListener('click', closeLog);
    const dl = document.createElement('button');
    dl.type = 'button';
    dl.className = 'lg-btn';
    dl.title = 'Download as .txt';
    dl.textContent = 'TXT';
    dl.addEventListener('click', downloadLog);
    head.append(title, logCount, dl, clear, x);
    logPins = document.createElement('div');
    logPins.className = 'lg-pins';
    logPins.hidden = true;
    logList = document.createElement('div');
    logList.className = 'lg-list';
    const rollTop = document.createElement('div');
    rollTop.className = 'lg-roll top';
    const rollBot = document.createElement('div');
    rollBot.className = 'lg-roll bot';
    const wrap = document.createElement('div');
    wrap.className = 'lg-wrap';
    const edge = document.createElement('div');
    edge.className = 'lg-edge';
    const paper = document.createElement('div');
    paper.className = 'lg-paper';
    paper.append(head, logPins, logList);
    wrap.append(edge, paper);
    logWin.append(rollTop, wrap, rollBot);
    const tear = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h)
        return;
      const jit = i => {
        const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        return v - Math.floor(v);
      };
      const L = [], R = [];
      let i = 0;
      for (let y = 0; y <= h; y += 9, i++) {
        L.push([
          2 + jit(i) * 5,
          Math.min(y, h)
        ]);
        R.push([
          w - 2 - jit(i + 500) * 5,
          Math.min(y, h)
        ]);
      }
      const poly = d => 'polygon(' + L.map(([x, y]) => (x - d).toFixed(1) + 'px ' + y + 'px').concat(R.reverse().map(([x, y]) => (x + d).toFixed(1) + 'px ' + y + 'px')).join(',') + ')';
      edge.style.clipPath = poly(2);
      R.reverse();
      paper.style.clipPath = poly(0);
    };
    new ResizeObserver(tear).observe(wrap);
    for (const ev of [
        'mousedown',
        'pointerdown',
        'wheel',
        'contextmenu',
        'keydown'
      ])
      logWin.addEventListener(ev, e => e.stopPropagation());
    document.body.appendChild(logWin);
    placeBox();
    let drag = null;
    head.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.lg-btn'))
        return;
      const r = logWin.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        dx: e.clientX - r.left,
        dy: e.clientY - r.top
      };
      try {
        head.setPointerCapture(e.pointerId);
      } catch (_) {
      }
    });
    head.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId)
        return;
      const w = logWin.offsetWidth;
      logWin.style.left = Math.max(0, Math.min(e.clientX - drag.dx, innerWidth - w)) + 'px';
      logWin.style.top = Math.max(0, Math.min(e.clientY - drag.dy, innerHeight - 40)) + 'px';
    });
    const end = e => {
      if (!drag || drag.id !== e.pointerId)
        return;
      drag = null;
      saveBox();
    };
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', end);
    let rsTimer = 0;
    new ResizeObserver(() => {
      clearTimeout(rsTimer);
      rsTimer = setTimeout(saveBox, 300);
    }).observe(logWin);
    renderLog();
    const btn = document.querySelector('.chat-container .ext-chat-log');
    if (btn)
      btn.classList.add('on');
  }
  function closeLog() {
    if (!logWin)
      return;
    saveBox();
    logWin.remove();
    logWin = logList = logCount = logPins = null;
    const btn = document.querySelector('.chat-container .ext-chat-log');
    if (btn)
      btn.classList.remove('on');
  }
  function mountLog() {
    const box = document.querySelector('.chat-container .chatbox');
    if (!box || box.querySelector('.ext-chat-log'))
      return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ext-chat-btn ext-chat-log' + (logWin ? ' on' : '');
    b.dataset.tip = 'Chat log';
    b.setAttribute('aria-label', 'Chat log');
    b.innerHTML = ICON_SCROLL;
    b.addEventListener('mousedown', e => e.stopPropagation());
    b.addEventListener('click', e => {
      e.stopPropagation();
      logWin ? closeLog() : openLog();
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
    mountLog();
    mountOut();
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
