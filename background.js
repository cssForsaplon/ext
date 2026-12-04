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
chrome.tabs.onRemoved.addListener(tabId => {
  if (tabId === gameTabId) {
    gameTabId = null;
    setState(null);
  }
});
chrome.runtime.onStartup.addListener(() => setState(null));
chrome.runtime.onInstalled.addListener(() => setState(null));
