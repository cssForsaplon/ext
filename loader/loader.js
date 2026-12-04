(async (BASE) => {
  "use strict";
  if (window.__extLoader) return console.warn("[ext] already loaded");
  window.__extLoader = true;

  const LS = "ext:storage";
  const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (_) { return {}; } };
  const listeners = new Set();
  const local = {
    async get(keys) {
      const all = read();
      if (keys == null) return all;
      const out = {};
      for (const k of [].concat(keys)) if (k in all) out[k] = all[k];
      return out;
    },
    async set(items) {
      const all = read(), changes = {};
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: all[k], newValue: v };
        all[k] = v;
      }
      localStorage.setItem(LS, JSON.stringify(all));
      for (const fn of listeners) try { fn(changes, "local"); } catch (e) { console.error(e); }
    },
  };
  const chromeObj = window.chrome || (window.chrome = {});
  chromeObj.storage = {
    local,
    onChanged: { addListener: (fn) => listeners.add(fn), removeListener: (fn) => listeners.delete(fn) },
  };
  chromeObj.runtime = {
    id: "ext-loader",
    sendMessage: async () => {},
  };

  const FILES = ["inject.js", "themes.js", "bg.js", "cardswap.js", "themes-content.js", "content.js"];
  const sources = await Promise.all(
    FILES.map((f) =>
      fetch(`${BASE}/${f}`, { cache: "no-store" }).then((r) => {
        if (!r.ok) throw new Error(`[ext] ${f}: HTTP ${r.status}`);
        return r.text();
      })
    )
  );

  const nativeAdd = document.addEventListener;
  if (document.readyState !== "loading") {
    document.addEventListener = function (type, fn, opts) {
      if (type === "DOMContentLoaded") return void setTimeout(() => fn.call(document, new Event(type)));
      return nativeAdd.call(this, type, fn, opts);
    };
  }
  try {
    sources.forEach((code, i) => {
      const s = document.createElement("script");
      s.textContent = code + "\n" + String.fromCharCode(47, 47) + "# sourceURL=" + BASE + "/" + FILES[i];
      (document.head || document.documentElement).appendChild(s);
      s.remove();
    });
  } finally {
    document.addEventListener = nativeAdd;
  }
  console.log("[ext] loaded from", BASE);
})("https://raw.githubusercontent.com/cssForsaplon/ext/main");
