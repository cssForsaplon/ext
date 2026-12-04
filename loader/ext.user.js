// ==UserScript==
// @name         ext
// @version      5.5.2
// @description  Loads the ext scripts on the Selfeed game page (CSP-safe, hooks WebSocket early).
// @match        *://selfeedtest.duckdns.org/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
  const BASE = "https://raw.githubusercontent.com/cssForsaplon/ext/main";
  const FILES = ["inject.js", "themes.js", "bg.js", "cardswap.js", "themes-content.js", "content.js"];
  const W = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const xhr =
    typeof GM_xmlhttpRequest !== "undefined"
      ? GM_xmlhttpRequest
      : typeof GM !== "undefined" && GM.xmlHttpRequest
      ? GM.xmlHttpRequest
      : null;

  const PRELUDE =
    "(function(){" +
    "var LS='ext:storage';" +
    "function read(){try{return JSON.parse(localStorage.getItem(LS))||{};}catch(e){return {};}}" +
    "var L=new Set();" +
    "var local={get:function(keys){var all=read();if(keys==null)return Promise.resolve(all);var out={};[].concat(keys).forEach(function(k){if(k in all)out[k]=all[k];});return Promise.resolve(out);}," +
    "set:function(items){var all=read(),ch={};Object.keys(items).forEach(function(k){ch[k]={oldValue:all[k],newValue:items[k]};all[k]=items[k];});localStorage.setItem(LS,JSON.stringify(all));L.forEach(function(fn){try{fn(ch,'local');}catch(e){}});return Promise.resolve();}};" +
    "window.chrome=window.chrome||{};" +
    "window.chrome.storage={local:local,onChanged:{addListener:function(fn){L.add(fn);},removeListener:function(fn){L.delete(fn);}}};" +
    "window.chrome.runtime={id:'ext-loader',sendMessage:function(){return Promise.resolve();}};" +
    "var add=document.addEventListener;" +
    "if(document.readyState!=='loading'){document.addEventListener=function(t,f,o){if(t==='DOMContentLoaded'){setTimeout(function(){f.call(document,new Event(t));});return;}return add.call(this,t,f,o);};}" +
    "})();";

  function getSync(url) {
    if (!xhr) throw new Error("no GM_xmlhttpRequest grant");
    let text = null,
      status = 0;
    const ret = xhr({
      method: "GET",
      url: url,
      synchronous: true,
      onload: function (r) {
        text = r.responseText;
        status = r.status;
      },
    });
    if (text == null && ret && typeof ret.responseText === "string") {
      text = ret.responseText;
      status = ret.status;
    }
    if (text != null && status >= 200 && status < 300) return text;
    throw new Error(url + " HTTP " + status);
  }

  try {
    const codes = FILES.map(getSync);
    W.eval(PRELUDE + "\n" + codes.join("\n;\n"));
    (W.console || console).log("[ext] loaded");
  } catch (e) {
    (W.console || console).error("[ext] load failed", e);
  }
})();
