const CardSwap = ((() => {
  const PERSPECTIVE = 900, TAU = Math.PI * 2, STEP = 1 / 240, PAD = 14, AXES = [
      'x',
      'y',
      'z',
      'r',
      'p'
    ], DOWN = {
      x: 0,
      y: 1
    };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const S = {
    width: 196,
    height: 124,
    dx: 18,
    dy: 24,
    dz: 60,
    skew: 5,
    visible: 4,
    delay: 4500,
    autoplay: false,
    pauseOnHover: true,
    draggable: true,
    speed: 1,
    bounce: 0.35,
    parallax: 0.4,
    hoverSpread: 0.14,
    dim: 0.5,
    radius: 14
  };
  const css = `
.themes-swap{position:relative;margin:auto;flex:none;outline:none;-webkit-tap-highlight-color:transparent;font-family:inherit}
.themes-swap-stage{position:absolute;inset:0;perspective:${ PERSPECTIVE }px;pointer-events:none}
.themes-swap-slot{position:absolute;width:${ S.width }px;height:${ S.height }px;margin:${ -S.height / 2 }px 0 0 ${ -S.width / 2 }px;border-radius:${ S.radius }px;
  overflow:hidden;isolation:isolate;box-shadow:0 30px 60px -24px rgba(0,0,0,.8),0 10px 24px -12px rgba(0,0,0,.55);pointer-events:auto;
  user-select:none;touch-action:none;backface-visibility:hidden}
.themes-swap-shade{position:absolute;inset:0;z-index:3;border-radius:inherit;background:#100e15;opacity:0;pointer-events:none}
.themes-swap-card{position:relative;width:100%;height:100%;box-sizing:border-box;border-radius:inherit;overflow:hidden;
  background:linear-gradient(180deg,#3a3644,#27242f);color:#f4f4f5;display:flex;flex-direction:column;gap:5px;padding:5px}
.themes-swap-card:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.12)}
.themes-swap-head{display:flex;align-items:center;gap:8px;height:24px;padding:0 5px;flex:none;min-width:0}
.themes-swap-icon{display:flex;gap:2px;flex:none}
.themes-swap-icon b{width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.themes-swap-title{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.themes-swap-on{font-size:10px;padding:2px 6px;border-radius:9px;background:rgba(255,255,255,.14);flex:none}
.themes-swap-media{position:relative;flex:1;min-height:0;border-radius:9px;overflow:hidden}
.themes-swap-media:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.themes-swap-kind{position:absolute;right:7px;bottom:6px;font-size:10px;color:rgba(255,255,255,.75);text-shadow:0 1px 2px #000}
`;
  function preview(t) {
    const d = t.dots || [
      t.panelA || '#273b5e',
      t.accent || '#e08e13',
      t.panelB || '#0f1724'
    ];
    switch (t.bg) {
    case 'waves':
      return `radial-gradient(120% 90% at 20% 110%,${ d[1] }cc,transparent 60%),radial-gradient(90% 70% at 90% 0%,${ d[2] }55,transparent 60%),linear-gradient(160deg,${ d[0] },#05070c)`;
    case 'flux':
      return `repeating-linear-gradient(115deg,transparent 0 9px,${ d[1] }44 9px 10px,transparent 10px 19px),radial-gradient(80% 80% at 50% 50%,${ d[0] }33,transparent),#0f0d14`;
    case 'fibers':
      return `radial-gradient(60% 18% at 50% 50%,${ d[1] }aa,transparent 70%),radial-gradient(40% 60% at 30% 60%,${ d[0] }55,transparent 70%),#07060b`;
    case 'snow':
      return `radial-gradient(circle at 20% 30%,#fff 1px,transparent 1.5px),radial-gradient(circle at 70% 20%,#fff 1.5px,transparent 2px),radial-gradient(circle at 45% 70%,#fff 1px,transparent 1.5px),radial-gradient(circle at 85% 65%,#fff 1px,transparent 1.5px),linear-gradient(180deg,${ d[0] },${ d[2] })`;
    default:
      return `linear-gradient(to right bottom,${ t.panelA || '#273b5e' },${ t.panelB || '#0f1724' })`;
    }
  }
  const KIND = {
    waves: 'waves',
    flux: 'flux lines',
    fibers: 'ghost fibers',
    snow: 'snow'
  };
  function bounds() {
    const slope = Math.tan(S.skew * Math.PI / 180), spread = 1 + S.hoverSpread;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < S.visible; i++) {
      const sc = PERSPECTIVE / (PERSPECTIVE + i * S.dz);
      for (const u of [
          -S.width / 2,
          S.width / 2
        ])
        for (const v of [
            -S.height / 2,
            S.height / 2
          ]) {
          const x = (i * S.dx * spread + u) * sc, y = (-i * S.dy * spread + v + u * slope) * sc;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
    }
    return {
      width: Math.ceil(maxX - minX + PAD * 2),
      height: Math.ceil(maxY - minY + PAD * 2),
      originX: PAD - minX,
      originY: PAD - minY
    };
  }
  function create(themes, currentId, onPick, isShown) {
    if (!document.getElementById('themes-swap-css')) {
      const st = document.createElement('style');
      st.id = 'themes-swap-css';
      st.textContent = css;
      document.documentElement.appendChild(st);
    }
    const B = bounds();
    const count = themes.length;
    const startAt = Math.max(0, themes.findIndex(t => t.id === currentId));
    const root = document.createElement('div');
    root.className = 'themes-swap';
    root.tabIndex = 0;
    root.style.width = B.width + 'px';
    root.style.height = B.height + 'px';
    root.innerHTML = `<div class="themes-swap-stage"></div>`;
    const stage = root.firstElementChild;
    const deck = themes.map((t, index) => {
      const el = document.createElement('div');
      el.className = 'themes-swap-slot';
      el.dataset.swapIndex = index;
      el.style.left = B.originX + 'px';
      el.style.top = B.originY + 'px';
      const card = document.createElement('div');
      card.className = 'themes-swap-card';
      const head = document.createElement('div');
      head.className = 'themes-swap-head';
      const icon = document.createElement('span');
      icon.className = 'themes-swap-icon';
      for (const c of t.dots || [
          t.panelA || '#273b5e',
          t.accent || '#e08e13',
          t.panelB || '#0f1724'
        ]) {
        const b = document.createElement('b');
        b.style.background = c;
        icon.appendChild(b);
      }
      const title = document.createElement('span');
      title.className = 'themes-swap-title';
      title.textContent = t.name;
      const on = document.createElement('span');
      on.className = 'themes-swap-on';
      on.textContent = '\u2713 on';
      head.append(icon, title, on);
      const media = document.createElement('div');
      media.className = 'themes-swap-media';
      media.style.background = preview(t);
      const kind = document.createElement('span');
      kind.className = 'themes-swap-kind';
      kind.textContent = KIND[t.bg] || (t.panelA ? 'flat' : 'game');
      media.appendChild(kind);
      card.append(head, media);
      const shade = document.createElement('span');
      shade.className = 'themes-swap-shade';
      el.append(card, shade);
      stage.appendChild(el);
      const pos = (index - startAt + count) % count;
      return {
        el,
        shade,
        on,
        id: t.id,
        index,
        pos,
        from: pos,
        hold: 0,
        nudge: 0,
        phase: 'rest',
        dir: {
          x: 0,
          y: 1
        },
        tilt: 0,
        top: 0,
        under: false,
        x: 0,
        y: 0,
        z: 0,
        r: 0,
        p: 0,
        v: {
          x: 0,
          y: 0,
          z: 0,
          r: 0,
          p: 0
        }
      };
    });
    const state = {
      order: deck.slice().sort((a, b) => a.pos - b.pos).map(c => c.index),
      raf: 0,
      last: 0,
      timer: 0,
      queue: [],
      layers: 0,
      hovered: false,
      overCard: false,
      drag: null,
      spread: 0,
      spreadV: 0,
      px: 0,
      py: 0,
      pvx: 0,
      pvy: 0,
      tx: 0,
      ty: 0,
      dragged: false
    };
    const markActive = id => deck.forEach(c => {
      c.on.style.display = c.id === id ? '' : 'none';
    });
    markActive(currentId);
    const slot = position => {
      const q = Math.min(position, S.visible), spread = 1 + state.spread;
      return {
        x: q * S.dx * spread,
        y: -q * S.dy * spread,
        z: -q * S.dz,
        r: 0,
        p: q
      };
    };
    const clearance = dir => Math.abs(dir.x) * S.width + Math.abs(dir.y) * S.height + 12;
    const targetOf = (card, time) => {
      if (card.phase === 'exit') {
        const base = slot(0), reach = clearance(card.dir) * 1.3;
        return {
          x: base.x + card.dir.x * reach,
          y: base.y + card.dir.y * reach,
          z: base.z,
          r: card.tilt,
          p: 0
        };
      }
      if (card.phase === 'enter') {
        const base = slot(0);
        return {
          x: base.x,
          y: base.y + clearance(DOWN) * 1.3,
          z: base.z,
          r: 0,
          p: card.p
        };
      }
      return slot(Math.max(0, (time < card.hold ? card.from : card.pos) + card.nudge));
    };
    const layerOf = card => card.top ? 1000 + card.top : card.under ? 1 : 10 + (count - card.pos) * 2;
    const write = card => {
      const el = card.el;
      el.style.transform = `translate3d(${ card.x.toFixed(2) }px,${ card.y.toFixed(2) }px,${ card.z.toFixed(2) }px) rotate(${ card.r.toFixed(3) }deg) skewY(${ S.skew }deg)`;
      el.style.zIndex = String(layerOf(card));
      const fade = clamp(S.visible - card.p, 0, 1);
      el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
      el.style.visibility = fade <= 0.001 ? 'hidden' : '';
      card.shade.style.opacity = (S.dim * 0.62 * clamp(card.p / Math.max(1, S.visible - 1), 0, 1)).toFixed(3);
      el.style.cursor = card.phase === 'drag' ? 'grabbing' : 'pointer';
    };
    const writeStage = () => {
      stage.style.perspectiveOrigin = `${ (B.originX + state.px).toFixed(2) }px ${ (B.originY + state.py).toFixed(2) }px`;
    };
    const integrate = (card, target, omega, zeta, dt) => {
      const k = omega * omega, d = 2 * zeta * omega, steps = Math.max(1, Math.ceil(dt / STEP)), h = dt / steps;
      for (let i = 0; i < steps; i++)
        for (const a of AXES) {
          card.v[a] += (k * (target[a] - card[a]) - d * card.v[a]) * h;
          card[a] += card.v[a] * h;
        }
    };
    const scalar = (x, v, target, omega, zeta, dt) => {
      const k = omega * omega, d = 2 * zeta * omega, steps = Math.max(1, Math.ceil(dt / STEP)), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        v += (k * (target - x) - d * v) * h;
        x += v * h;
      }
      return [
        x,
        v
      ];
    };
    const frame = time => {
      state.raf = 0;
      if (!isShown()) {
        state.last = 0;
        return;
      }
      const dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60;
      state.last = time;
      const restOmega = TAU * 1.7 * S.speed, restZeta = 1 - 0.72 * S.bounce, exitOmega = TAU * 1.9 * S.speed;
      let busy = false;
      const spreadTarget = state.hovered ? S.hoverSpread : 0;
      [state.spread, state.spreadV] = scalar(state.spread, state.spreadV, spreadTarget, TAU * 1.4, 0.9, dt);
      [state.px, state.pvx] = scalar(state.px, state.pvx, state.tx, TAU * 1.1, 1, dt);
      [state.py, state.pvy] = scalar(state.py, state.pvy, state.ty, TAU * 1.1, 1, dt);
      if (Math.abs(state.spread - spreadTarget) > 0.0005 || Math.abs(state.spreadV) > 0.0005 || Math.abs(state.px - state.tx) > 0.05 || Math.abs(state.py - state.ty) > 0.05 || Math.abs(state.pvx) + Math.abs(state.pvy) > 0.05)
        busy = true;
      writeStage();
      for (const card of deck) {
        if (card.phase === 'drag') {
          busy = true;
          write(card);
          continue;
        }
        const target = targetOf(card, time);
        const moving = card.phase === 'exit' || card.phase === 'enter';
        integrate(card, target, moving ? exitOmega : restOmega, moving ? 1 : restZeta, dt);
        if (card.phase === 'exit') {
          const base = slot(0);
          if ((card.x - base.x) * card.dir.x + (card.y - base.y) * card.dir.y >= clearance(card.dir)) {
            card.phase = 'rest';
            card.top = 0;
            card.hold = 0;
          }
        } else if (card.phase === 'enter') {
          if (card.y - slot(0).y >= clearance(DOWN)) {
            card.phase = 'rest';
            card.under = false;
            card.hold = 0;
          }
        }
        if (card.hold > time || card.phase !== 'rest')
          busy = true;
        for (const a of AXES) {
          const lim = a === 'p' ? 0.001 : 0.02;
          if (Math.abs(target[a] - card[a]) > lim || Math.abs(card.v[a]) > lim)
            busy = true;
        }
        write(card);
      }
      if (busy)
        state.raf = requestAnimationFrame(frame);
      else {
        state.last = 0;
        for (const card of deck)
          if (card.top && card.phase === 'rest')
            card.top = 0;
      }
    };
    const wake = () => {
      if (!state.raf && isShown())
        state.raf = requestAnimationFrame(frame);
    };
    const paused = () => !S.autoplay || count < 2 || S.pauseOnHover && state.overCard || state.drag || !isShown() || document.hidden;
    const schedule = () => {
      clearTimeout(state.timer);
      state.timer = 0;
      if (paused())
        return;
      state.timer = setTimeout(() => {
        state.timer = 0;
        shift(1);
      }, S.delay);
    };
    const settleOrder = (time, stagger) => state.order.forEach((index, position) => {
      const card = deck[index];
      if (card.pos === position)
        return;
      card.from = card.pos;
      card.pos = position;
      card.hold = time + position * stagger;
    });
    function shift(direction, o = {}) {
      if (count < 2)
        return;
      const time = performance.now(), stagger = 50 / S.speed;
      if (direction > 0) {
        const front = deck[state.order[0]];
        state.order = [
          ...state.order.slice(1),
          front.index
        ];
        settleOrder(time, stagger);
        Object.assign(front, {
          phase: 'exit',
          dir: o.dir || DOWN,
          tilt: o.tilt || 0,
          top: ++state.layers,
          under: false,
          nudge: 0,
          hold: 0
        });
        if (o.velocity) {
          front.v.x = o.velocity.x;
          front.v.y = o.velocity.y;
        }
      } else {
        const back = deck[state.order[count - 1]];
        state.order = [
          back.index,
          ...state.order.slice(0, count - 1)
        ];
        settleOrder(time, stagger);
        Object.assign(back, {
          phase: 'enter',
          top: 0,
          under: true,
          nudge: 0,
          hold: 0
        });
      }
      deck.forEach(c => {
        if (c.phase === 'rest')
          c.nudge = 0;
      });
      wake();
      schedule();
    }
    const goTo = position => {
      state.queue.forEach(clearTimeout);
      state.queue = [];
      for (let i = 0; i < position; i++)
        state.queue.push(setTimeout(() => shift(1), i * (110 / S.speed)));
    };
    const local = e => {
      const b = root.getBoundingClientRect();
      return {
        x: e.clientX - b.left,
        y: e.clientY - b.top,
        w: b.width,
        h: b.height
      };
    };
    root.addEventListener('pointermove', e => {
      const pt = local(e);
      state.tx = clamp(pt.x / Math.max(1, pt.w) * 2 - 1, -1, 1) * S.parallax * 0.35 * B.width;
      state.ty = clamp(pt.y / Math.max(1, pt.h) * 2 - 1, -1, 1) * S.parallax * 0.35 * B.height;
      state.hovered = true;
      const over = !!e.target.closest('[data-swap-index]');
      if (over !== state.overCard) {
        state.overCard = over;
        schedule();
      }
      wake();
      const drag = state.drag;
      if (!drag || drag.id !== e.pointerId)
        return;
      const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 5)
          return;
        drag.active = true;
        state.dragged = true;
        deck[drag.index].phase = 'drag';
        deck[drag.index].v = {
          x: 0,
          y: 0,
          z: 0,
          r: 0,
          p: 0
        };
        root.setPointerCapture(e.pointerId);
      }
      const card = deck[drag.index], base = slot(0);
      card.x = base.x + dx;
      card.y = base.y + dy;
      card.z = base.z;
      card.r = clamp(dx * 0.035, -9, 9);
      card.p = 0;
      const time = performance.now();
      drag.samples.push({
        x: card.x,
        y: card.y,
        t: time
      });
      while (drag.samples.length > 2 && time - drag.samples[0].t > 90)
        drag.samples.shift();
      const next = deck[state.order[1]];
      if (next && next.phase === 'rest')
        next.nudge = -0.22 * clamp(Math.hypot(dx, dy) / (Math.min(S.width, S.height) * 0.3), 0, 1);
      wake();
    });
    root.addEventListener('pointerleave', () => {
      if (state.drag && state.drag.active)
        return;
      state.hovered = false;
      state.overCard = false;
      state.tx = 0;
      state.ty = 0;
      schedule();
      wake();
    });
    root.addEventListener('pointerdown', e => {
      e.stopPropagation();
      state.dragged = false;
      if (!S.draggable || e.button > 0 || count < 2)
        return;
      const target = e.target.closest('[data-swap-index]');
      if (!target)
        return;
      const index = Number(target.dataset.swapIndex);
      if (index !== state.order[0] || deck[index].phase !== 'rest')
        return;
      state.drag = {
        id: e.pointerId,
        index,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        samples: []
      };
      schedule();
    });
    const onUp = e => {
      const drag = state.drag;
      if (!drag || drag.id !== e.pointerId)
        return;
      state.drag = null;
      if (!drag.active) {
        schedule();
        return;
      }
      root.releasePointerCapture(e.pointerId);
      const card = deck[drag.index], base = slot(0);
      const first = drag.samples[0], lastS = drag.samples[drag.samples.length - 1];
      const span = first && lastS ? Math.max(0.016, (lastS.t - first.t) / 1000) : 1;
      const velocity = first && lastS && lastS !== first ? {
        x: (lastS.x - first.x) / span,
        y: (lastS.y - first.y) / span
      } : {
        x: 0,
        y: 0
      };
      const off = {
        x: card.x - base.x,
        y: card.y - base.y
      };
      const next = deck[state.order[1]];
      if (next)
        next.nudge = 0;
      card.phase = 'rest';
      if (e.type !== 'pointercancel' && (Math.hypot(off.x, off.y) > Math.min(S.width, S.height) * 0.3 || Math.hypot(velocity.x, velocity.y) > 700)) {
        const aim = {
            x: off.x + velocity.x * 0.12,
            y: off.y + velocity.y * 0.12
          }, len = Math.hypot(aim.x, aim.y) || 1;
        shift(1, {
          dir: {
            x: aim.x / len,
            y: aim.y / len
          },
          tilt: card.r,
          velocity
        });
      } else {
        card.v.x = velocity.x;
        card.v.y = velocity.y;
        wake();
        schedule();
      }
    };
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);
    root.addEventListener('click', e => {
      e.stopPropagation();
      if (state.dragged) {
        state.dragged = false;
        return;
      }
      const target = e.target.closest('[data-swap-index]');
      if (!target)
        return;
      const index = Number(target.dataset.swapIndex);
      const position = state.order.indexOf(index);
      if (position > 0)
        goTo(position);
      onPick(deck[index].id);
    });
    root.addEventListener('wheel', e => {
      e.preventDefault();
      e.stopPropagation();
      if (Math.abs(e.deltaY) < 4)
        return;
      shift(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        shift(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        shift(-1);
      } else if (e.key === 'Enter')
        onPick(deck[state.order[0]].id);
    });
    const now = performance.now();
    deck.forEach(c => {
      c.from = 0;
      c.hold = now + c.pos * 70;
      write(c);
    });
    writeStage();
    return {
      root,
      setActive: markActive,
      wake() {
        wake();
        schedule();
      },
      sleep() {
        clearTimeout(state.timer);
        state.timer = 0;
        state.queue.forEach(clearTimeout);
        state.queue = [];
        cancelAnimationFrame(state.raf);
        state.raf = 0;
        state.last = 0;
      }
    };
  }
  return { create };
})());
