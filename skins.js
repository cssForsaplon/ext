((() => {
  if (window.__extSkins)
    return;
  window.__extSkins = true;
  const CARD = 104;
  const GAP = 18;
  const TILT = -11;
  const PERSPECTIVE = 1000;
  const radiusFor = n => Math.max(170, (CARD + GAP) / (2 * Math.sin(Math.PI / Math.max(n, 3))));
  const TO_RAD = Math.PI / 180;
  const CSS = `
#customization > .ext-ring{display:none !important}
#customization:has(> :not(.ext-ring):not([style*="display: none"]) :is(.skin-container,img.add-skin)) > :not(.ext-ring){display:none !important}
#customization:has(> :not(.ext-ring):not([style*="display: none"]) :is(.skin-container,img.add-skin)) > .ext-ring{display:block !important}
#customization:has(> :not(.ext-ring):not([style*="display: none"]) :is(.skin-container,img.add-skin)){overflow:hidden !important}
.ext-ring{position:relative;width:100%;height:100%;min-height:200px;overflow:hidden;outline:none;user-select:none;-webkit-user-select:none;
  cursor:grab;touch-action:pan-y}
.ext-ring.dragging{cursor:grabbing}
.ext-ring-view{position:absolute;left:0;right:0;top:0;bottom:50px;display:flex;align-items:center;justify-content:center;
  -webkit-mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent)}
.ext-ring-face.back{transform:rotateY(180deg)}
.ext-ring-face.back .inner{position:absolute;inset:0;background:#000;opacity:.45;border-radius:50%;pointer-events:none}
.ext-ring-stage{position:relative;width:0;height:0;transform-style:preserve-3d}
.ext-ring-camera,.ext-ring-card{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}
.ext-ring-face{position:absolute;left:${ -CARD / 2 }px;top:${ -CARD / 2 }px;width:${ CARD }px;height:${ CARD }px;border-radius:50%;
  backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;background:rgba(0,0,0,.35);
  box-shadow:0 10px 24px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.08);transition:box-shadow .25s}
.ext-ring-face img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none}
.ext-ring-face .shade{position:absolute;inset:0;background:#000;opacity:var(--d,0);pointer-events:none;border-radius:50%}
.ext-ring-card.sel .ext-ring-face{box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 3px var(--themes-accent,#8ea1ff),0 0 18px var(--themes-accent,#8ea1ff)}
.ext-ring-card.add .ext-ring-face{display:flex;align-items:center;justify-content:center;
  background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.03)),rgba(var(--ext-glass-rgb,0,17,33),.6);
  border:1px dashed color-mix(in srgb,var(--themes-accent,#8ea1ff) 70%,transparent);box-sizing:border-box}
.ext-ring-card.add .ext-ring-face svg{width:34px;height:34px;color:var(--themes-accent,#8ea1ff)}
.ext-ring-remove{all:unset;position:absolute;left:${ CARD / 2 - 30 }px;top:${ -CARD / 2 - 8 }px;width:34px;height:34px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;opacity:0;transform:scale(.6);pointer-events:none;
  background:rgba(var(--ext-glass-rgb,0,17,33),.9);border:1.5px solid rgba(255,255,255,.28);box-shadow:0 4px 12px rgba(0,0,0,.45);
  transition:opacity .2s,transform .2s,background .15s,border-color .15s;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.ext-ring-remove svg{width:15px;height:15px}
.ext-ring-card.front .ext-ring-remove{opacity:.75;transform:scale(1);pointer-events:auto}
.ext-ring-card.front:hover .ext-ring-remove{opacity:1}
.ext-ring-card.front .ext-ring-remove:hover{background:#e53935;border-color:#ff8a80;transform:scale(1.1)}
.ext-ring-cap{position:absolute;left:0;right:0;bottom:12px;display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none}
.ext-ring-count{display:inline-flex;align-items:center;gap:3px;padding:4px 11px;border-radius:999px;font:800 12px Nunito,sans-serif;
  font-variant-numeric:tabular-nums;line-height:1;color:#fff;
  background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.02)),rgba(var(--ext-glass-rgb,0,17,33),.55);
  border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.ext-ring-count .slash{opacity:.5}
.ext-ring-count .total{opacity:.6}
.ext-ring-digits{display:inline-flex;color:var(--themes-accent,#8ea1ff)}
.ext-ring-digit{display:inline-block;height:1em;overflow:hidden}
.ext-ring-reel{display:flex;flex-direction:column;transition:transform .6s cubic-bezier(.22,1,.36,1)}
.ext-ring-reel span{height:1em}
.ext-ring-hint{font:600 10px Nunito,sans-serif;color:rgba(255,255,255,.4)}
`;
  function addCss() {
    if (document.getElementById('ext-ring-css') || !document.head)
      return;
    const st = document.createElement('style');
    st.id = 'ext-ring-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  function makeDigits(n) {
    const wrap = document.createElement('span');
    wrap.className = 'ext-ring-digits';
    for (let k = 0; k < n; k++) {
      const d = document.createElement('span');
      d.className = 'ext-ring-digit';
      const reel = document.createElement('span');
      reel.className = 'ext-ring-reel';
      for (let i = 0; i < 10; i++) {
        const s = document.createElement('span');
        s.textContent = String(i);
        reel.appendChild(s);
      }
      d.appendChild(reel);
      wrap.appendChild(d);
    }
    return wrap;
  }
  function setDigits(wrap, value) {
    const str = String(value).padStart(wrap.children.length, '0');
    [...wrap.children].forEach((d, i) => {
      d.firstChild.style.transform = `translateY(${ -Number(str[i] || 0) * 10 }%)`;
    });
  }
  function createRing(cust) {
    const root = document.createElement('div');
    root.className = 'ext-ring';
    root.tabIndex = 0;
    const view = document.createElement('div');
    view.className = 'ext-ring-view';
    const stage = document.createElement('div');
    stage.className = 'ext-ring-stage';
    const camera = document.createElement('div');
    camera.className = 'ext-ring-camera';
    stage.appendChild(camera);
    view.appendChild(stage);
    const cap = document.createElement('div');
    cap.className = 'ext-ring-cap';
    const count = document.createElement('span');
    count.className = 'ext-ring-count';
    const digits = makeDigits(2);
    const slash = document.createElement('span');
    slash.className = 'slash';
    slash.textContent = '/';
    const total = document.createElement('span');
    total.className = 'total';
    count.append(digits, slash, total);
    const hint = document.createElement('span');
    hint.className = 'ext-ring-hint';
    hint.textContent = 'scroll or drag \xB7 click to pick';
    cap.append(count, hint);
    root.append(view, cap);
    const st = {
      pos: 0,
      target: 0,
      vel: 0,
      drag: null,
      raf: 0,
      last: 0,
      cards: [],
      sig: '',
      hover: false,
      yaw: 0,
      aimYaw: 0,
      wheelAcc: 0
    };
    const source = () => {
      const inner = [...cust.children].find(c => !c.classList.contains('ext-ring') && c.querySelector('.skin-container, img.add-skin'));
      if (!inner)
        return {
          skins: [],
          add: null
        };
      const skins = [...inner.querySelectorAll('.skin-container')].map(c => ({
        el: c,
        img: c.querySelector('img.skin'),
        remove: c.querySelector('.skin-remove-button')
      }));
      return {
        skins,
        add: inner.querySelector('img.add-skin')
      };
    };
    function rebuild() {
      const {skins, add} = source();
      const sig = skins.map(s => s.img ? s.img.getAttribute('src') : '').join('|') + '#' + !!add;
      const selIdx = skins.findIndex(s => s.img && s.img.classList.contains('selected'));
      if (sig === st.sig) {
        st.cards.forEach((c, i) => c.el.classList.toggle('sel', i === selIdx));
        return;
      }
      const first = !st.sig;
      st.sig = sig;
      camera.replaceChildren();
      st.cards = [];
      skins.forEach((s, i) => {
        const card = document.createElement('div');
        card.className = 'ext-ring-card' + (i === selIdx ? ' sel' : '');
        card.dataset.i = i;
        const face = document.createElement('div');
        face.className = 'ext-ring-face';
        const img = document.createElement('img');
        img.src = s.img ? s.img.src : '';
        img.alt = '';
        img.draggable = false;
        const shade = document.createElement('div');
        shade.className = 'shade';
        face.append(img, shade);
        const back = document.createElement('div');
        back.className = 'ext-ring-face back';
        const bimg = img.cloneNode();
        const inner = document.createElement('div');
        inner.className = 'inner';
        const bshade = document.createElement('div');
        bshade.className = 'shade';
        back.append(bimg, inner, bshade);
        card.append(face, back);
        if (s.remove) {
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'ext-ring-remove';
          rm.title = 'Remove this skin';
          rm.innerHTML = ICON_X;
          rm.addEventListener('click', e => {
            e.stopPropagation();
            const cur = source().skins[i];
            if (cur && cur.remove)
              cur.remove.click();
          });
          card.appendChild(rm);
        }
        camera.appendChild(card);
        st.cards.push({
          el: card,
          face,
          back,
          kind: 'skin'
        });
      });
      if (add) {
        const card = document.createElement('div');
        card.className = 'ext-ring-card add';
        card.dataset.i = skins.length;
        const face = document.createElement('div');
        face.className = 'ext-ring-face';
        face.innerHTML = ICON_PLUS + '<div class="shade"></div>';
        const back = document.createElement('div');
        back.className = 'ext-ring-face back';
        back.innerHTML = ICON_PLUS + '<div class="inner"></div><div class="shade"></div>';
        card.append(face, back);
        camera.appendChild(card);
        st.cards.push({
          el: card,
          face,
          back,
          kind: 'add'
        });
      }
      total.textContent = String(skins.length).padStart(2, '0');
      if (first)
        st.pos = st.target = selIdx >= 0 ? selIdx : 0;
      render();
      wake();
    }
    const wrapIdx = (i, n) => (Math.round(i) % n + n) % n;
    const fitOf = () => {
      const n = Math.max(st.cards.length, 3);
      const R = radiusFor(n);
      const s = Math.sin(-TILT * TO_RAD);
      const k = PERSPECTIVE / (PERSPECTIVE + 2 * R);
      const span = R * s * (1 + k) + CARD / 2 * (1 + k) + 6;
      const h = (root.clientHeight || 300) - 50;
      return clamp(Math.min((root.clientWidth || 298) / 298, h / span), 0.45, 1);
    };
    function render() {
      const n = st.cards.length;
      const w = root.clientWidth;
      if (!w || !n)
        return;
      const R = radiusFor(n);
      const step = 360 / n;
      const fit = fitOf();
      const drop = -R * Math.sin(-TILT * TO_RAD) * (1 - PERSPECTIVE / (PERSPECTIVE + 2 * R)) / 2;
      stage.style.transform = `translateY(${ drop * fit }px) scale(${ fit })`;
      view.style.perspective = PERSPECTIVE + 'px';
      camera.style.transform = `translateZ(${ -R }px) rotateX(${ TILT }deg) rotateY(${ st.yaw }deg)`;
      const front = wrapIdx(st.pos, n);
      for (let i = 0; i < n; i++) {
        const c = st.cards[i];
        const theta = (i - st.pos) * step;
        const facing = Math.cos(theta * TO_RAD);
        c.el.style.transform = `rotateY(${ theta }deg) translateZ(${ R }px)`;
        const d = (0.72 * Math.pow((1 - facing) / 2, 1.1)).toFixed(3);
        c.face.style.setProperty('--d', d);
        if (c.back)
          c.back.style.setProperty('--d', d);
        c.el.classList.toggle('front', i === front);
      }
      const skinsCount = st.cards.filter(c => c.kind === 'skin').length;
      setDigits(digits, skinsCount ? Math.min(front + 1, skinsCount) : 0);
    }
    function frame(now) {
      st.raf = 0;
      const dt = st.last ? Math.min((now - st.last) / 1000, 0.05) : 1 / 60;
      st.last = now;
      let busy = false;
      if (!st.drag) {
        const K = 60;
        const damp = 2 * Math.sqrt(K);
        let left = dt;
        while (left > 0) {
          const h = Math.min(left, 1 / 240);
          st.vel += (K * (st.target - st.pos) - damp * st.vel) * h;
          st.pos += st.vel * h;
          left -= h;
        }
        if (Math.abs(st.target - st.pos) < 0.0008 && Math.abs(st.vel) < 0.002) {
          st.pos = st.target;
          st.vel = 0;
        } else
          busy = true;
      } else
        busy = true;
      st.yaw += (st.aimYaw - st.yaw) * (1 - Math.exp(-dt / 0.3));
      if (Math.abs(st.aimYaw - st.yaw) > 0.01)
        busy = true;
      render();
      if (busy && root.isConnected)
        st.raf = requestAnimationFrame(frame);
      else
        st.last = 0;
    }
    function wake() {
      if (!st.raf)
        st.raf = requestAnimationFrame(frame);
    }
    const goTo = i => {
      st.target = Math.round(i);
      wake();
    };
    function pick(i) {
      const c = st.cards[i];
      if (!c)
        return;
      const n = st.cards.length;
      goTo(i + Math.round((st.pos - i) / n) * n);
      if (c.kind === 'add') {
        const {add} = source();
        if (add)
          add.click();
        return;
      }
      const s = source().skins[i];
      if (s && s.img)
        s.img.click();
      setTimeout(rebuild, 60);
    }
    const pxPerCard = () => (CARD + GAP) * fitOf();
    root.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.ext-ring-remove'))
        return;
      st.drag = {
        id: e.pointerId,
        x: e.clientX,
        pos: st.pos,
        moved: false,
        samples: [{
            t: performance.now(),
            p: st.pos
          }]
      };
    });
    root.addEventListener('pointermove', e => {
      const r = root.getBoundingClientRect();
      st.aimYaw = st.hover ? ((e.clientX - r.left) / r.width * 2 - 1) * 4 : 0;
      wake();
      const d = st.drag;
      if (!d || d.id !== e.pointerId)
        return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 5)
        return;
      if (!d.moved) {
        d.moved = true;
        root.classList.add('dragging');
        try {
          root.setPointerCapture(e.pointerId);
        } catch (_) {
        }
      }
      const p = d.pos - dx / pxPerCard();
      st.pos = p;
      const now = performance.now();
      d.samples.push({
        t: now,
        p
      });
      while (d.samples.length > 2 && now - d.samples[0].t > 110)
        d.samples.shift();
      wake();
    });
    const release = e => {
      const d = st.drag;
      if (!d || d.id !== e.pointerId)
        return;
      st.drag = null;
      root.classList.remove('dragging');
      if (!d.moved) {
        const card = e.target.closest && e.target.closest('.ext-ring-card');
        if (card && e.type === 'pointerup')
          pick(Number(card.dataset.i));
        return;
      }
      const a = d.samples[0], b = d.samples[d.samples.length - 1];
      const span = (b.t - a.t) / 1000;
      const v = span > 0.008 ? clamp((b.p - a.p) / span, -25, 25) : 0;
      st.vel = v;
      goTo(st.pos + v * 0.28);
    };
    root.addEventListener('pointerup', release);
    root.addEventListener('pointercancel', release);
    root.addEventListener('pointerenter', () => {
      st.hover = true;
    });
    root.addEventListener('pointerleave', () => {
      st.hover = false;
      st.aimYaw = 0;
      wake();
    });
    root.addEventListener('wheel', e => {
      e.preventDefault();
      e.stopPropagation();
      let delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1)
        delta *= 33;
      else if (e.deltaMode === 2)
        delta *= 300;
      st.target += clamp(delta, -240, 240) / 110;
      wake();
      clearTimeout(st.wheelTimer);
      st.wheelTimer = setTimeout(() => {
        st.target = Math.round(st.target);
        wake();
      }, 150);
    }, { passive: false });
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight')
        goTo(st.target + 1);
      else if (e.key === 'ArrowLeft')
        goTo(st.target - 1);
      else if (e.key === 'Enter' || e.key === ' ')
        pick(wrapIdx(st.target, st.cards.length));
      else
        return;
      e.preventDefault();
      e.stopPropagation();
    });
    const mo = new MutationObserver(muts => {
      if (!muts.some(m => !root.contains(m.target) && m.target !== root))
        return;
      syncMode(cust);
      rebuild();
    });
    mo.observe(cust, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        'class',
        'src'
      ]
    });
    root.__extRebuild = rebuild;
    new ResizeObserver(() => {
      render();
      wake();
    }).observe(root);
    cust.appendChild(root);
    syncMode(cust);
    rebuild();
    return root;
  }
  function syncMode(cust) {
    const skins = [...cust.children].some(c => !c.classList.contains('ext-ring') && c.style.display !== 'none' && c.querySelector('.skin-container, img.add-skin'));
    if (cust.classList.contains('ext-ring-on') !== skins)
      cust.classList.toggle('ext-ring-on', skins);
  }
  setInterval(() => {
    addCss();
    const cust = document.getElementById('customization');
    if (!cust)
      return;
    if (!cust.querySelector(':scope > .ext-ring'))
      createRing(cust);
    else
      syncMode(cust);
  }, 400);
})());
