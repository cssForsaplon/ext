function esc(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
function render(state) {
  const el = document.getElementById('content');
  if (!state || state.count == null) {
    el.className = 'muted';
    el.textContent = 'Open the game at selfeedtest.duckdns.org';
    return;
  }
  el.className = '';
  const players = (state.players || []).filter(p => !p.bot);
  const hidden = Math.max(0, state.count - players.length);
  el.innerHTML = `
    <h2>Players</h2>
    ${ players.length ? `<ol>${ players.map((p, i) => `<li>${ i + 1 }. ${ esc(p.name) }</li>`).join('') }</ol>` : `<div class="muted">No players yet</div>` }
    ${ hidden ? `<div class="muted">+${ hidden } more</div>` : '' }
    ${ state.spectators ? `<div class="muted">Spectators: ${ state.spectators }</div>` : '' }`;
}
chrome.storage.local.get('state').then(({state}) => render(state));
chrome.storage.onChanged.addListener(ch => {
  if (ch.state)
    render(ch.state.newValue);
});
