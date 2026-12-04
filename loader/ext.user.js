// ==UserScript==
// @name         ext
// @version      5.5.0
// @description  Loads the ext scripts from GitHub on the Selfeed game page.
// @match        *://selfeedtest.duckdns.org/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

const EXT_BASE = "https://raw.githubusercontent.com/cssForsaplon/ext/main";

fetch(`${EXT_BASE}/loader/loader.js`, { cache: "no-store" })
  .then((r) => r.text())
  .then((code) => {
    code = code.replace(/\}\)\("https:\/\/raw\.githubusercontent\.com\/[^"]*"\);\s*$/, `})(${JSON.stringify(EXT_BASE)});`);
    const s = document.createElement("script");
    s.textContent = code;
    (document.head || document.documentElement).appendChild(s);
    s.remove();
  })
  .catch((e) => console.error("[ext] loader failed", e));
