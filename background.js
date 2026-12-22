let gameTabId = null;
async function setState(state) {
  await chrome.storage.local.set({ state });
  if (!state || state.count == null) {
    await chrome.action.setBadgeText({ text: '' });
    await chrome.action.setTitle({ title: 'ext - game not open' });
    return;
  }
  await chrome.action.setBadgeText({ text: String(state.count) });
  await chrome.action.setBadgeBackgroundColor({ color: state.count > 0 ? '#2e7d32' : '#757575' });
  if (chrome.action.setBadgeTextColor)
    await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  const title = `Players: ${ state.count }${ state.max ? ' / ' + state.max : '' }\n` + state.players.map((p, i) => `${ i + 1 }. ${ p.name }`).join('\n');
  await chrome.action.setTitle({ title });
}
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!sender.tab || msg.type !== 'players')
    return;
  gameTabId = sender.tab.id;
  setState(msg.data);
});
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'ext-translate')
    return;
  const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t' + '&sl=' + encodeURIComponent(msg.from || 'auto') + '&tl=' + encodeURIComponent(msg.to || 'en') + '&q=' + encodeURIComponent(String(msg.text || '').slice(0, 500));
  fetch(url).then(r => r.json()).then(j => sendResponse({
    text: (j[0] || []).map(x => x && x[0] || '').join(''),
    src: j[2] || ''
  })).catch(() => sendResponse({ error: 'net' }));
  return true;
});
async function petGemini(msg) {
  const key = String(msg.key || '').trim();
  if (!key)
    return { error: 'no key' };
  const model = (String(msg.model || '').trim() || 'gemini-flash-latest').replace(/[^A-Za-z0-9._-]/g, '');
  const contents = (msg.messages || []).slice(-20).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 600) }]
  }));
  const tries = PET_THINK[model] ? [PET_THINK[model]] : [
    { thinkingLevel: 'minimal' },
    { thinkingBudget: 0 },
    null
  ];
  let last = '';
  for (const think of tries) {
    const gen = {
      temperature: 1,
      maxOutputTokens: 300
    };
    if (think && think !== 'none')
      gen.thinkingConfig = think;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 20000);
    let r, j;
    try {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'POST',
        signal: ctl.signal,
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: String(msg.system || '').slice(0, 3000) }] },
          contents,
          generationConfig: gen
        })
      });
      j = await r.json().catch(() => ({}));
    } catch (e) {
      return { error: ctl.signal.aborted ? 'timeout' : 'net' };
    } finally {
      clearTimeout(timer);
    }
    if (!r.ok) {
      last = (j.error && j.error.message ? j.error.message : 'HTTP ' + r.status).slice(0, 120);
      if (r.status === 400 && think && /think/i.test(last))
        continue;
      return { error: last };
    }
    PET_THINK[model] = think || 'none';
    const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    const text = parts.filter(p => !p.thought).map(p => p.text || '').join('').trim();
    return text ? { text } : { error: 'empty answer' };
  }
  return { error: last || 'failed' };
}
const PET_THINK = {};
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'ext-pet-ai' || !sender.tab)
    return;
  petGemini(msg).then(sendResponse, e => sendResponse({ error: String(e && e.message || e).slice(0, 120) }));
  return true;
});
const SESSION_URL = 'https://selfeedtest.duckdns.org/';
const SESSIONS_KEY = 'extSessions';
async function sessionOp(op, id) {
  if (!id || !/^[0-9]{5,25}$/.test(String(id)))
    return { ok: false };
  const all = (await chrome.storage.local.get(SESSIONS_KEY))[SESSIONS_KEY] || {};
  if (op === 'save') {
    const cookies = await chrome.cookies.getAll({ url: SESSION_URL });
    if (!cookies.length)
      return { ok: false };
    all[id] = cookies.map(c => ({
      name: c.name,
      value: c.value,
      domain: c.hostOnly ? undefined : c.domain,
      path: c.path,
      secure: c.secure,
      httpOnly: c.httpOnly,
      sameSite: c.sameSite,
      expirationDate: c.expirationDate
    }));
    await chrome.storage.local.set({ [SESSIONS_KEY]: all });
    return { ok: true };
  }
  if (op === 'restore') {
    const saved = all[id];
    if (!saved || !saved.length)
      return { ok: false };
    const now = Date.now() / 1000;
    for (const c of await chrome.cookies.getAll({ url: SESSION_URL })) {
      await chrome.cookies.remove({
        url: SESSION_URL,
        name: c.name
      }).catch(() => {
      });
    }
    for (const c of saved) {
      if (c.expirationDate && c.expirationDate < now)
        continue;
      await chrome.cookies.set(Object.assign({ url: SESSION_URL }, c)).catch(() => {
      });
    }
    return { ok: true };
  }
  if (op === 'forget') {
    delete all[id];
    await chrome.storage.local.set({ [SESSIONS_KEY]: all });
    return { ok: true };
  }
  return { ok: false };
}
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'ext-session' || !sender.tab)
    return;
  sessionOp(msg.op, msg.id).then(sendResponse, () => sendResponse({ ok: false }));
  return true;
});
chrome.tabs.onRemoved.addListener(tabId => {
  if (tabId === gameTabId) {
    gameTabId = null;
    setState(null);
  }
});
chrome.runtime.onStartup.addListener(() => setState(null));
chrome.runtime.onInstalled.addListener(() => setState(null));
