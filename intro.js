((() => {
  let top = true;
  try {
    top = window.top === window;
  } catch (_) {
    top = false;
  }
  const root = document.documentElement;
  if (!top || !root || document.getElementById('ext-intro'))
    return;
  const active = !!navigator.userActivation && navigator.userActivation.hasBeenActive;
  const inMatch = () => active && !!document.querySelector('#overlay .fade-box') && getComputedStyle(document.getElementById('overlay')).display === 'none';
  if (inMatch())
    return;
  let off = false;
  try {
    off = localStorage.getItem('extIntroOff') === '1';
  } catch (_) {
  }
  if (off) {
    const cover = document.createElement('div');
    cover.id = 'ext-cover';
    cover.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;transition:opacity .25s';
    root.appendChild(cover);
    let left = 120;
    const poll = setInterval(() => {
      if (!root.classList.contains('ext-entered') && --left > 0)
        return;
      clearInterval(poll);
      cover.style.pointerEvents = 'none';
      cover.style.opacity = 0;
      setTimeout(() => cover.remove(), 300);
    }, 50);
    return;
  }
  const T_CUTOFF = 6, T_CLOSED = 6.85, T_OPEN_START = 7.82, T_OPEN_FULL = 8.46;
  const T_CRACK_1 = 8.54, T_CRACK_2 = 8.68, T_CRACK_3 = 8.85, T_DROP = 9.02;
  const CRACKS = [
    T_CRACK_1,
    T_CRACK_2,
    T_CRACK_3
  ];
  const RAMP = ' .,:;!/|\\~+-=?*#%@MW&8$01@', GLITCH = 'VOIDNULERK!?X@#0';
  const box = document.createElement('div');
  box.id = 'ext-intro';
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;overflow:hidden;cursor:default;user-select:none';
  let canvas = document.createElement('canvas');
  const hud = document.createElement('canvas'), btn = document.createElement('button'), css = document.createElement('style');
  for (const c of [
      canvas,
      hud
    ]) {
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    box.appendChild(c);
  }
  btn.type = 'button';
  btn.textContent = 'Skip';
  btn.title = 'Skip the intro (Esc)';
  css.textContent = `
#ext-intro button{all:unset;position:absolute;left:50%;bottom:32px;transform:translateX(-50%);z-index:1;box-sizing:border-box;padding:10px 26px;border-radius:10px;cursor:pointer;
  font:700 15px Nunito,"Segoe UI",sans-serif;letter-spacing:.04em;color:#ece8fb;background:rgba(18,12,32,.72);border:1px solid rgba(205,200,228,.4);
  transition:background .15s,border-color .15s,opacity .3s}
#ext-intro button:hover,#ext-intro button:focus-visible{background:rgba(84,58,140,.85);border-color:#fff}
#ext-intro button.off{opacity:0;pointer-events:none}`;
  box.append(css, btn);
  root.setAttribute('data-ext-intro', '');
  root.appendChild(box);
  let raf = 0, over = false, opened = false, time = -1, gl = null, par = null, wait = 0;
  const EVENTS = [
    'keydown',
    'keyup',
    'keypress',
    'pointerdown',
    'pointerup',
    'mousedown',
    'mouseup',
    'click',
    'dblclick',
    'contextmenu',
    'wheel',
    'touchstart',
    'touchend'
  ];
  const onInput = e => {
    const key = e.type.startsWith('key');
    if (key && (e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Tab|Shift|Control|Alt|Meta)$/.test(e.key)))
      return;
    e.stopImmediatePropagation();
    if (e.cancelable)
      e.preventDefault();
    const onBtn = e.composedPath().includes(btn);
    if (key ? e.type === 'keydown' && (e.key === 'Escape' || onBtn && (e.key === 'Enter' || e.key === ' ')) : onBtn && (e.type === 'click' || e.type === 'touchend'))
      finish();
  };
  const listen = on => EVENTS.forEach(n => window[on ? 'addEventListener' : 'removeEventListener'](n, onInput, {
    capture: true,
    passive: false
  }));
  listen(true);
  function open() {
    if (opened)
      return;
    opened = true;
    root.removeAttribute('data-ext-intro');
    box.style.background = 'transparent';
  }
  function release() {
    listen(false);
    box.style.pointerEvents = 'none';
  }
  function finish() {
    if (over)
      return;
    over = true;
    cancelAnimationFrame(raf);
    clearInterval(wait);
    open();
    release();
    box.remove();
    const lose = gl && gl.getExtension('WEBGL_lose_context');
    if (lose)
      lose.loseContext();
    if (time >= 0)
      setTimeout(tip, 1000);
  }
  const TIP_KEY = 'extIntroTipOff';
  let tipWaits = 0;
  function tip() {
    const get = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    };
    const ov = document.getElementById('overlay');
    if (get(TIP_KEY) === '1' || !ov || getComputedStyle(ov).display === 'none')
      return;
    if (document.getElementById('ext-tour') || !get('extTourDone') && tipWaits++ < 4)
      return setTimeout(tip, 2000);
    const el = document.createElement('div'), text = document.createElement('span'), ok = document.createElement('button');
    el.id = 'ext-intro-tip';
    el.style.cssText = 'position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:2147483500;display:flex;align-items:center;gap:14px;max-width:92vw;box-sizing:border-box;padding:10px 12px 10px 18px;border-radius:12px;font:600 14px Nunito,sans-serif;color:#ece8fb;background:rgba(18,12,32,.92);border:1px solid rgba(205,200,228,.35);opacity:0;transition:opacity .3s';
    text.textContent = 'You can turn the intro off: Settings > Menu > Disable Intro';
    ok.type = 'button';
    ok.textContent = 'Got it';
    ok.style.cssText = 'all:unset;flex:none;padding:6px 14px;border-radius:8px;cursor:pointer;font:700 13px Nunito,sans-serif;color:#fff;background:rgba(84,58,140,.95)';
    el.append(text, ok);
    let gone = false;
    const close = () => {
      if (gone)
        return;
      gone = true;
      el.style.opacity = 0;
      setTimeout(() => el.remove(), 300);
    };
    ok.addEventListener('click', e => {
      e.stopPropagation();
      try {
        localStorage.setItem(TIP_KEY, '1');
      } catch (_) {
      }
      close();
    });
    root.appendChild(el);
    void el.offsetWidth;
    el.style.opacity = 1;
    setTimeout(close, 9000);
  }
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const smoother = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  const {sin, cos, exp, PI} = Math;
  let seed = 1337;
  const rnd = () => {
    seed = seed + 1831565813 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const uni = (a, b) => a + (b - a) * rnd();
  const gauss = s => Math.sqrt(-2 * Math.log(1 - rnd())) * cos(2 * PI * rnd()) * s;
  const CAM_Z = 2.68;
  const ORIG_H = 2 * CAM_Z * Math.tan(24 * PI / 180) * 1.004, ORIG_W = ORIG_H * 9 / 16;
  const UNIT = ORIG_W / 3;
  const N = 13 * 60;
  const blurArr = (a, s) => {
    const r = Math.ceil(s * 4), k = [];
    let sum = 0;
    for (let i = -r; i <= r; i++)
      sum += k[i + r] = exp(-i * i / (2 * s * s));
    return a.map((_, i) => {
      let v = 0;
      for (let j = -r; j <= r; j++)
        v += a[clamp(i + j, 0, a.length - 1)] * k[j + r];
      return v / sum;
    });
  };
  const SUB = [], HI = [], RMS = [];
  for (let i = 0; i < N; i++) {
    const t = i / 60, pre = t < T_CUTOFF ? 1 : 0, drop = clamp((t - T_DROP) / 0.18);
    SUB[i] = 0.55 * (0.5 + 0.5 * sin(2 * PI * 2.8 * t)) ** 2 * pre + 0.35 * clamp((6.85 - t) / 0.85) * (1 - pre) + (0.85 + 0.25 * sin(t * 2.4)) * drop;
    HI[i] = 0.7 * (0.5 + 0.5 * cos(2 * PI * 11.2 * t)) * pre + 0.35 * drop;
    RMS[i] = clamp(0.5 * SUB[i] + 0.3 * (0.65 * (0.5 + 0.5 * sin(2 * PI * 5.6 * t)) * pre + 0.6 * drop) + 0.2 * HI[i], 0, 1.2);
  }
  const FLUX = blurArr(RMS.map((v, i) => i ? Math.max(0, (v - RMS[i - 1]) * 5 + (HI[i] - HI[i - 1]) * 3) : 0), 0.7).map(v => clamp(v, 0, 1.4));
  const SUB_S = blurArr(SUB, 10);
  const CAM = [];
  let T_CROSS = 0;
  for (let i = 0, z = CAM_Z; i < N; i++) {
    const t = i / 60;
    CAM[i] = z;
    if (!T_CROSS && z <= 0)
      T_CROSS = t;
    z -= (0.024 + 0.14 * smoother(6.2, 8.45, t) + 0.38 * smoother(8.35, T_DROP, t) + (7.55 + 1.55 * SUB_S[i]) * smoother(8.92, 12.5, t) ** 1.45) / 60;
  }
  const T_END = T_CROSS + 0.6;
  const SACCADES = [
    [
      0.65,
      0.98,
      -0.18,
      0.07
    ],
    [
      1.45,
      1.72,
      0.22,
      -0.09
    ],
    [
      2.2,
      2.46,
      -0.24,
      -0.1
    ],
    [
      2.9,
      3.12,
      0.19,
      0.12
    ],
    [
      3.55,
      3.76,
      -0.28,
      0.06
    ],
    [
      4.15,
      4.35,
      0.26,
      -0.11
    ],
    [
      4.65,
      4.82,
      -0.22,
      0.14
    ],
    [
      5.1,
      5.26,
      0.24,
      -0.07
    ],
    [
      5.45,
      5.62,
      -0.16,
      0.09
    ]
  ];
  function scene(t) {
    const f = clamp(t * 60, 0, N - 2), i = Math.floor(f), sub = SUB[i], subS = SUB_S[i], flux = FLUX[i];
    const camZ = lerp(CAM[i], CAM[i + 1], f - i);
    const quiet = smooth(0, 0.35, t), dropped = t >= T_DROP, sh = Math.max(0, t - T_DROP);
    const panic = t < T_CUTOFF ? 0.22 + 0.78 * smoother(0.5, T_CUTOFF - 0.2, t) : t < T_OPEN_START ? 0.88 : 1;
    let yaw = 0, pitch = 0;
    if (t < T_CUTOFF) {
      for (const [a, b, y, p] of SACCADES) {
        const w = smooth(a, a + 0.035, t) * (1 - smooth(b - 0.045, b, t));
        yaw += y * w;
        pitch += p * w;
      }
      const e = smooth(0.05, 0.45, t), trem = (0.014 + 0.034 * panic + 0.025 * flux) * e;
      yaw += sin(t * 27) * trem + 0.012 * sin(t * 59) * panic * e;
      pitch += cos(t * 23) * trem + 0.01 * cos(t * 63) * panic * e;
    } else if (!dropped) {
      const trem = 0.018 * smooth(T_OPEN_START, T_DROP, t);
      yaw = sin(t * 67) * trem;
      pitch = cos(t * 73) * trem;
    }
    let lid, squeeze = 0;
    if (t < 2.58)
      lid = 0.78 + 0.08 * panic + 0.03 * sin(t * 4.5) * quiet;
    else if (t < 2.82) {
      const b = sin((t - 2.58) / 0.24 * PI);
      lid = 0.84 * (1 - b * 0.92);
      squeeze = 0.35 * b;
    } else if (t < T_CUTOFF) {
      lid = lerp(0.84, 0.96, smooth(2.85, T_CUTOFF - 0.12, t)) + 0.022 * sin(t * 34) * panic;
      squeeze = 0.25 * smooth(4.2, T_CUTOFF, t);
    } else if (t < T_CLOSED) {
      const u = smoother(T_CUTOFF, T_CLOSED, t);
      lid = clamp(lerp(0.95, 0, u) + 0.035 * sin(u * PI) * sin(t * 32));
      squeeze = lerp(0.25, 1, smooth(T_CUTOFF, T_CLOSED, t));
    } else if (t < T_OPEN_START) {
      lid = 0;
      squeeze = 0.92 + 0.08 * sin(t * 24);
    } else if (t < T_OPEN_FULL) {
      const u = smoother(T_OPEN_START, T_OPEN_FULL, t);
      lid = lerp(0, 0.94, u);
      squeeze = lerp(0.92, 0.18, u);
    } else {
      lid = 0.96;
      squeeze = 0.14;
    }
    const pupil = t < T_CUTOFF ? lerp(1, 0.62, smoother(1.2, T_CUTOFF - 0.2, t)) + 0.05 * sub * smooth(0, 0.4, t) : t < T_CRACK_1 ? 0.64 : !dropped ? lerp(0.64, 0.96, smooth(T_CRACK_1, T_DROP, t)) : 0.98;
    const crack = t < T_CRACK_1 ? 0 : t < T_CRACK_2 ? 0.44 * smooth(T_CRACK_1, T_CRACK_1 + 0.075, t) : t < T_CRACK_3 ? lerp(0.44, 0.84, smooth(T_CRACK_2, T_CRACK_2 + 0.08, t)) : !dropped ? lerp(0.84, 1, smooth(T_CRACK_3, T_CRACK_3 + 0.07, t)) : 1;
    let jolt = 0, easter = 0;
    for (const c of CRACKS)
      if (t >= c && t < c + 0.14)
        jolt = Math.max(jolt, exp(-(t - c) * 24));
    for (const c of [
        T_CRACK_2 + 0.03,
        T_CRACK_3 + 0.03,
        T_DROP + 0.06
      ])
      easter = Math.max(easter, 1 - Math.abs(t - c) / 0.055);
    const shake = t < T_CUTOFF ? (0.0045 + 0.0082 * panic + 0.0065 * flux) * quiet : t < T_OPEN_START ? 0.0032 * squeeze : 0.004 * (1 - smooth(T_CROSS - 0.35, T_CROSS + 0.5, t));
    const punch = dropped ? 0.072 * exp(-sh * 6.8) * sin(sh * 28) : 0;
    const x = sin(t * 31) * shake + sin(t * 61) * shake * 0.35 + sin(t * 95) * 0.01 * jolt + punch * 0.32;
    const y = cos(t * 27) * shake + cos(t * 53) * shake * 0.35 + cos(t * 89) * 0.01 * jolt + punch * 0.24;
    const z = camZ + (dropped ? 0.032 * exp(-sh * 8) : 0) - 0.024 * jolt;
    let glitch = jolt * 0.72;
    if (dropped && sh < 0.46)
      glitch = Math.max(glitch, exp(-sh * 7.2) * 0.9);
    return {
      t,
      sub,
      subS,
      flux,
      panic,
      yaw,
      pitch,
      lid,
      squeeze,
      pupil,
      crack,
      easter,
      glitch,
      sh,
      dropped,
      shattered: smooth(T_DROP - 0.008, T_DROP + 0.045, t),
      tear: Math.max(0, t - T_DROP + 0.08),
      cam: [
        x,
        y,
        z
      ],
      target: [
        x * 0.45,
        y + y * 0.45,
        z - 10
      ],
      roll: t < T_CUTOFF ? 0.008 * sin(t * 17) * panic * quiet : 0,
      zoom: 1 + (-2.2 * smooth(T_OPEN_START, T_DROP, t) * (1 - smooth(T_DROP, T_DROP + 0.35, t)) + (dropped ? 3.6 * exp(-sh * 4.4) : 0)) / 48,
      plane: 1 - smooth(T_CROSS - 0.3, T_CROSS + 0.16, t),
      bridge: smooth(T_DROP, T_DROP + 0.35, t) * (1 - smooth(T_CROSS - 0.15, T_CROSS + 0.6, t)),
      edge: clamp(0.18 * smooth(T_CRACK_1, T_DROP, t) + 0.45 * jolt + (0.28 + 0.32 * subS) * smooth(T_DROP - 0.02, T_DROP + 0.35, t)),
      flare: clamp(0.35 * jolt + (dropped ? 1.05 * exp(-sh * 4.2) : 0), 0, 1.2),
      blur: clamp(0.45 * jolt + (dropped ? 0.88 * exp(-sh * 5.2) : 0), 0, 0.92) * 0.65,
      ca: 0.0065 * jolt + (dropped ? 0.0135 * exp(-sh * 5.8) : 0),
      flash: dropped ? 0.78 * exp(-sh * 24) : t >= T_CRACK_1 ? 0.28 * jolt : t >= T_CUTOFF && t < T_CUTOFF + 0.25 ? 0.14 * exp(-(t - T_CUTOFF) * 18) : 0
    };
  }
  function buildShards() {
    const out = [], TAU = 2 * PI;
    let idx = 0;
    const total = 56;
    const add = (pts, tier) => {
      const w = pts.map(([x, y]) => [
        x * ORIG_W,
        y * ORIG_W
      ]);
      const cx = w.reduce((s, p) => s + p[0], 0) / w.length, cy = w.reduce((s, p) => s + p[1], 0) / w.length, len = Math.hypot(cx, cy) + 0.00001;
      const vz = tier === 0 ? uni(2, 3.6) : tier === 1 ? uni(1.3, 2.7) : uni(1.7, 3.3);
      const vr = tier === 0 ? uni(0.6, 1.55) : tier === 1 ? uni(0.85, 1.95) : uni(1.1, 2.3);
      const delay = tier === 0 ? uni(0, 0.04) : tier === 1 ? uni(0.02, 0.08) : uni(0, 0.11);
      const vx = cx / len * vr + gauss(0.22), vy = cy / len * vr + gauss(0.22);
      const ax = [
          gauss(1),
          gauss(1),
          gauss(1)
        ], al = Math.hypot(...ax) + 0.000001, spin = uni(1.8, 5), h = (tier < 2 ? 0.016 : 0.01) / 2, id = idx++ / total;
      const tri = (n, ...vs) => vs.forEach(([p, uv, e]) => out.push(...p, ...n, ...uv, cx, cy, 0, vx, vy, vz, ax[0] / al, ax[1] / al, ax[2] / al, spin, delay, e, id));
      w.forEach((a, i) => {
        const b = w[(i + 1) % w.length], c = [
            cx,
            cy
          ];
        const A = [
            a[0] - cx,
            a[1] - cy
          ], B = [
            b[0] - cx,
            b[1] - cy
          ];
        tri([
          0,
          0,
          1
        ], [
          [
            0,
            0,
            h
          ],
          c,
          0
        ], [
          [
            ...A,
            h
          ],
          a,
          1
        ], [
          [
            ...B,
            h
          ],
          b,
          1
        ]);
        tri([
          0,
          0,
          -1
        ], [
          [
            0,
            0,
            -h
          ],
          c,
          0
        ], [
          [
            ...B,
            -h
          ],
          b,
          1
        ], [
          [
            ...A,
            -h
          ],
          a,
          1
        ]);
        const sl = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.000001, sn = [
            (b[1] - a[1]) / sl,
            -(b[0] - a[0]) / sl,
            0
          ];
        tri(sn, [
          [
            ...A,
            h
          ],
          a,
          1
        ], [
          [
            ...A,
            -h
          ],
          a,
          1
        ], [
          [
            ...B,
            h
          ],
          b,
          1
        ]);
        tri(sn, [
          [
            ...B,
            h
          ],
          b,
          1
        ], [
          [
            ...A,
            -h
          ],
          a,
          1
        ], [
          [
            ...B,
            -h
          ],
          b,
          1
        ]);
      });
    };
    const P = (r, a) => [
      r * cos(a),
      r * sin(a)
    ];
    const ring = (n, j) => {
      const a = Array.from({ length: n }, (_, i) => i / n * TAU + uni(-j, j));
      a.push(a[0] + TAU);
      return a;
    };
    const a0 = ring(22, 0.07);
    for (let i = 0; i < 22; i++)
      add([
        P(uni(0.015, 0.055), (a0[i] + a0[i + 1]) / 2 + uni(-0.05, 0.05)),
        P(uni(0.115, 0.175), a0[i]),
        P(uni(0.115, 0.175), a0[i + 1])
      ], 0);
    const a1 = ring(20, 0.06);
    for (let i = 0; i < 20; i++) {
      const r0 = uni(0.135, 0.175), r1 = uni(0.22, 0.3);
      add([
        P(r0, a1[i]),
        P(r1, a1[i] + 0.02),
        P(r1 * 0.94, a1[i + 1] - 0.02),
        P(r0, a1[i + 1])
      ], 1);
    }
    for (let i = 0; i < 14; i++) {
      const a = uni(0, TAU), [x, y] = P(uni(0.08, 0.27), a), L = uni(0.06, 0.14), w = uni(0.012, 0.03), [dx, dy] = P(1, a + uni(-0.35, 0.35));
      const bx = x - dx * L * 0.35, by = y - dy * L * 0.35;
      add([
        [
          x + dx * L * 0.65,
          y + dy * L * 0.65
        ],
        [
          bx - dy * w,
          by + dx * w
        ],
        [
          bx + dy * w,
          by - dx * w
        ]
      ], 2);
    }
    return new Float32Array(out);
  }
  function buildBurst() {
    const out = [];
    for (let i = 0; i < 8000; i++) {
      const a = uni(0, 2 * PI), r = rnd() ** 0.72 * 0.26 * ORIG_W, v = uni(0.35, 2.3), red = rnd() < 0.35, k = red ? uni(0.75, 1.3) : uni(0.7, 1.25);
      out.push(r * cos(a), r * sin(a), uni(-0.02, 0.04), cos(a) * v + gauss(0.25), sin(a) * v + gauss(0.25), uni(0.9, 4.2));
      out.push(...red ? [
        k,
        0.1 * k,
        0.18 * k
      ] : [
        0.92 * k,
        0.88 * k,
        k
      ], 0, uni(0, 0.18), uni(1, 3.4), rnd());
    }
    for (let i = 0; i < 4500; i++) {
      const k = uni(0.5, 1.3);
      out.push(((rnd() < 0.74 ? -0.045 : 0.068) + gauss(0.015)) * ORIG_W, uni(-0.22, -0.15) * ORIG_W, uni(0.02, 0.1), gauss(0.06), uni(-0.32, -0.04), uni(0.04, 0.32));
      out.push(...rnd() < 0.15 ? [
        1,
        0.55,
        0.58
      ] : [
        0.96 * k,
        0.03 * k,
        0.1 * k
      ], 1, uni(0, 2.6), uni(1.5, 3.8), rnd());
    }
    return new Float32Array(out);
  }
  function buildDome(nx, ny) {
    const v = [], ix = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++)
        v.push(i / nx, j / ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, c = a + nx + 1;
        ix.push(a, a + 1, c, a + 1, c + 1, c);
      }
    return [
      new Float32Array(v),
      new Uint16Array(ix)
    ];
  }
  function glyphAtlas() {
    const cw = 48, ch = 72, c = document.createElement('canvas');
    c.width = 32 * cw;
    c.height = 2 * ch;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff';
    g.font = 'bold ' + Math.floor(ch * 0.88) + 'px Consolas,"DejaVu Sans Mono",Menlo,"Courier New",monospace';
    [
      RAMP,
      GLITCH
    ].forEach((set, row) => [...set].forEach((s, col) => {
      const m = g.measureText(s), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      g.fillText(s, col * cw + (cw - w) / 2 + m.actualBoundingBoxLeft, row * ch + (ch - h) / 2 + m.actualBoundingBoxAscent);
    }));
    return c;
  }
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\nfloat P(float a,float b){return b==2.0?a*a:pow(max(a,0.0),b);}\nfloat SS(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}\n';
  const SCREEN_VS = 'in vec2 in_pos;out vec2 v_uv;void main(){v_uv=in_pos*0.5+0.5;gl_Position=vec4(in_pos,0.0,1.0);}';
  const EYE_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform float u_time;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_lid_open;
uniform float u_squeeze;
uniform float u_panic;
uniform float u_pupil_scale;
uniform float u_crack_grow;
uniform float u_shattered;
uniform float u_sub;
uniform vec2 u_units;
uniform float u_shutter_mode;
float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
}
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
        f.y
    );
}
float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.03 + vec2(13.7, 29.3);
        a *= 0.5;
    }
    return v;
}
float sdJaggedGlassHole(vec2 p) {
    const int N = 11;
    vec2 v[11] = vec2[11](
        vec2( 0.215,  0.048),
        vec2( 0.130,  0.175),
        vec2( 0.032,  0.108),
        vec2(-0.072,  0.245),
        vec2(-0.168,  0.102),
        vec2(-0.248,  0.026),
        vec2(-0.128, -0.072),
        vec2(-0.192, -0.205),
        vec2(-0.022, -0.128),
        vec2( 0.102, -0.228),
        vec2( 0.155, -0.068)
    );
    float d = dot(p - v[0], p - v[0]);
    float s = 1.0;
    for (int i = 0, j = N - 1; i < N; j = i, i++) {
        vec2 e = v[j] - v[i];
        vec2 w = p - v[i];
        vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
        d = min(d, dot(b, b));
        bvec3 cond = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
        if (all(cond) || all(not(cond))) s *= -1.0;
    }
    return s * sqrt(d);
}
vec4 ref1GlassFracture(vec2 dp, float grow, float pupilR) {
    if (grow <= 0.001) return vec4(0.0);
    float r = length(dp);
    float ang = atan(dp.y, dp.x);
    float polyD = sdJaggedGlassHole(dp);
    float outsideCore = SS(pupilR * 0.80, pupilR * 1.04, r);
    float maxReach = mix(pupilR * 1.15, 1.05, grow);
    float reachMask = SS(maxReach + 0.06, maxReach - 0.08, r) * outsideCore;
    float darkLine = 0.0;
    float brightEdge = 0.0;
    float rayAngles[14] = float[14](
        -3.02, -2.54, -2.18, -1.62, -1.18, -0.74, -0.22,
         0.19,  0.64,  1.08,  1.46,  1.98,  2.42,  2.85
    );
    float sectorIdx = 0.0;
    for (int i = 0; i < 14; i++) {
        float fi = float(i);
        float a0 = rayAngles[i];
        if (ang > a0) sectorIdx = fi + 1.0;
        float isPrimary = step(0.5, mod(fi, 3.0) < 0.5 ? 1.0 : 0.0);
        float rayStart = mix(0.36, 0.0, isPrimary) + hash21(vec2(fi, 4.7)) * 0.10;
        float localGrow = clamp((grow - rayStart) / max(0.24, 0.55 - rayStart * 0.4), 0.0, 1.0);
        if (localGrow <= 0.001) continue;
        float kink = (noise(vec2(floor(r * 7.5), fi * 9.1)) - 0.5) * 0.085 * SS(pupilR, 0.58, r);
        float dAng = atan(sin(ang - (a0 + kink)), cos(ang - (a0 + kink)));
        float signedArc = dAng * max(r, 0.09);
        float maxRayLen = mix(0.48, 0.98, hash21(vec2(fi, 11.7)));
        float curTipR = mix(pupilR * 0.95, maxRayLen, localGrow);
        float rMask = SS(curTipR + 0.025, curTipR - 0.020, r);
        float tipActive = SS(0.02, 0.15, localGrow) * (1.0 - SS(0.88, 1.0, localGrow));
        float tipSpark = exp(-P((r - curTipR) / 0.045, 2.0)) * SS(0.014, 0.002, abs(signedArc)) * tipActive;
        float wDark = mix(0.0068, 0.0028, SS(0.16, 0.72, r));
        float wSpec = mix(0.0055, 0.0020, SS(0.16, 0.72, r));
        float dDark = SS(wDark, wDark * 0.12, abs(signedArc));
        float dSpec = SS(wSpec, wSpec * 0.10, abs(signedArc - wDark * 0.95));
        darkLine = max(darkLine, dDark * rMask);
        brightEdge = max(brightEdge, max(dSpec * rMask, tipSpark * 1.45));
        if (hash21(vec2(fi, 53.2)) > 0.35) {
            float forkR = 0.24 + 0.12 * hash21(vec2(fi, 71.4));
            if (r > forkR && curTipR > forkR) {
                float forkSide = (hash21(vec2(fi, 83.1)) > 0.5) ? 0.34 : -0.34;
                float forkA = a0 + kink + forkSide * (r - forkR) * 1.45;
                float fArc = abs(atan(sin(ang - forkA), cos(ang - forkA))) * r;
                float fTip = min(curTipR * 0.92, maxRayLen * 0.85);
                float fMask = SS(fTip + 0.02, fTip - 0.02, r) * SS(forkR, forkR + 0.03, r);
                darkLine = max(darkLine, SS(0.0042, 0.0008, fArc) * fMask * 0.90);
                brightEdge = max(brightEdge, SS(0.0038, 0.0008, abs(fArc - 0.0038)) * fMask * 0.90);
            }
        }
    }
    float secHash = hash21(vec2(sectorIdx, 29.4));
    float ringBand = 0.0;
    for (int k = 0; k < 4; k++) {
        float fk = float(k);
        float ringR = 0.22 + fk * 0.095 + (hash21(vec2(sectorIdx, 41.0 + fk * 7.0)) - 0.5) * 0.042;
        if (r > ringR) ringBand += 1.0;
        float hasCross = step(0.24, hash21(vec2(sectorIdx, 61.0 + fk * 13.0)));
        float tiltOff = (hash21(vec2(sectorIdx, 97.0 + fk * 5.0)) - 0.5) * 0.032 * sin(ang * 3.0);
        float dRing = (r - (ringR + tiltOff));
        float cGrow = SS(0.42 + fk * 0.11, 0.56 + fk * 0.11, grow);
        darkLine = max(darkLine, SS(0.0052, 0.0010, abs(dRing)) * hasCross * cGrow * 0.95);
        brightEdge = max(brightEdge, SS(0.0045, 0.0008, abs(dRing - 0.0042)) * hasCross * cGrow * 0.95);
    }
    float cavityGrow = SS(0.76, 0.96, grow);
    darkLine = max(darkLine, SS(0.0078, 0.0012, abs(polyD)) * cavityGrow * 0.98);
    brightEdge = max(brightEdge, SS(0.0068, 0.0010, abs(polyD - 0.006)) * cavityGrow * 1.25);
    float plateShift = SS(0.45, 0.98, grow);
    float shardId = hash21(vec2(sectorIdx + ringBand * 17.0, 109.3));
    float facetTilt = (shardId - 0.5) * 0.58 * plateShift * reachMask;
    float refractOff = (hash21(vec2(sectorIdx + ringBand * 23.0, 149.7)) - 0.5) * 0.044 * plateShift * reachMask;
    return vec4(darkLine * reachMask, brightEdge * reachMask, facetTilt, refractOff);
}
void main() {
    vec2 centered = (v_uv - 0.5) * 2.0;
    float ax = centered.x * u_units.x;
    float ay = -centered.y * u_units.y;
    float cosT = 0.974, sinT = 0.225;
    float tiltX = ax * cosT + ay * sinT;
    float tiltY = -ax * sinT + ay * cosT;
    float rSphere = 1.26;
    float r2 = tiltX * tiltX + tiltY * tiltY;
    float nz = sqrt(max(0.0, rSphere * rSphere - r2)) / rSphere;
    float nx = tiltX / rSphere;
    float ny = tiltY / rSphere;
    float cy = cos(-u_yaw), sy = sin(-u_yaw);
    float cp = cos(u_pitch), sp = sin(u_pitch);
    float x1 = nx * cy + nz * sy;
    float z1 = -nx * sy + nz * cy;
    float y2 = ny * cp - z1 * sp;
    float z2 = ny * sp + z1 * cp;
    float projScale = 0.58 / max(0.36, z2 + 0.50);
    vec2 dpBase = vec2(x1 * projScale, y2 * projScale);
    float irisOuter = 0.355;
    float pupilR = 0.145 * u_pupil_scale;
    vec4 frac = ref1GlassFracture(dpBase, u_crack_grow, pupilR);
    float crackDark = frac.x;
    float crackBright = frac.y;
    float facetTilt = frac.z;
    vec2 dp = dpBase + vec2(frac.w, -frac.w * 0.72);
    float rad = length(dp);
    float ang = atan(dp.y, dp.x);
    float warpZone = SS(irisOuter, 0.06, rad);
    float radWarped = (rad < irisOuter)
        ? rad * (1.0 + warpZone * (1.0 / max(0.42, u_pupil_scale) - 1.0) * 0.54)
        : rad;
    float veinStrength = 0.55 + 0.45 * u_panic;
    float veins = P(abs(sin(ang * 13.0 + fbm(dp * 6.5) * 4.2)), 9.0) * SS(irisOuter + 0.015, irisOuter + 0.22, rad);
    float veins2 = P(abs(cos(ang * 23.0 - fbm(dp * 10.0) * 3.5)), 11.0) * SS(irisOuter + 0.08, irisOuter + 0.32, rad);
    float scleraShade = clamp(0.98 - (rad - irisOuter) * 0.48 - 0.18 * (1.0 - nz), 0.34, 1.0);
    vec3 scleraCol = vec3(0.95, 0.93, 1.00) * scleraShade;
    scleraCol = mix(scleraCol, vec3(0.88, 0.12, 0.26), clamp((veins * 0.68 + veins2 * 0.45) * veinStrength, 0.0, 0.85));
    float rNorm = clamp(radWarped / irisOuter, 0.0, 1.0);
    vec2 dirU = vec2(cos(ang), sin(ang));
    float warpF = fbm(dirU * 3.2 + vec2(rNorm * 2.8, 1.3));
    float fibersLo = fbm(dirU * 6.5 + vec2(rNorm * 3.2, warpF * 2.6));
    float fibersHi = fbm(dirU * 14.0 - vec2(rNorm * 5.0, warpF * 3.2));
    float fineStreaks = noise(vec2(ang * 24.0 + warpF * 4.5, rNorm * 6.5));
    float collarette = exp(-P((rNorm - (0.52 + 0.08 * (warpF - 0.5))) / 0.14, 2.0));
    float crypts = SS(0.42, 0.78, fbm(dirU * 4.2 * (0.8 + rNorm * 1.8) + vec2(5.2, 2.1)));
    float lowerGlow = SS(0.35, -0.30, dp.y) * 0.20;
    float stroma = clamp(0.18 + 0.44 * fibersLo + 0.22 * fibersHi + 0.16 * fineStreaks + 0.24 * collarette + lowerGlow - 0.28 * crypts, 0.0, 1.0);
    stroma = clamp(stroma + facetTilt * 0.48, 0.04, 1.0);
    vec3 cDark   = vec3(0.14, 0.06, 0.28);
    vec3 cViolet = vec3(0.54, 0.34, 0.86);
    vec3 cSilver = vec3(0.84, 0.81, 0.96);
    vec3 cIce    = vec3(0.96, 0.94, 1.04);
    vec3 irisCol = mix(cDark, cViolet, SS(0.10, 0.48, stroma));
    irisCol = mix(irisCol, cSilver, SS(0.44, 0.78, stroma));
    irisCol = mix(irisCol, cIce, SS(0.76, 0.96, stroma));
    float innerFire = exp(-P((rNorm - 0.44) / 0.15, 2.0)) * (0.20 + 0.30 * u_panic + 0.38 * u_crack_grow) * fibersLo;
    irisCol = mix(irisCol, vec3(0.92, 0.14, 0.30), clamp(innerFire * 1.15, 0.0, 0.72));
    float limbalMask = SS(0.036, 0.011, abs(rad - irisOuter));
    float pupEdge = pupilR + (fibersLo - 0.5) * 0.009;
    float pupilMask = SS(pupEdge + 0.009, pupEdge - 0.007, rad);
    float irisMask = SS(irisOuter + 0.008, irisOuter - 0.008, rad);
    vec3 eyeCol = mix(scleraCol, irisCol, irisMask);
    eyeCol *= (1.0 + facetTilt * 0.38 * (1.0 - irisMask));
    eyeCol = mix(eyeCol, vec3(0.015, 0.006, 0.030), limbalMask * 0.96);
    eyeCol = mix(eyeCol, vec3(0.004, 0.002, 0.008), pupilMask);
    float spec1 = exp(-((tiltX + 0.20 - u_yaw * 0.42) * (tiltX + 0.20 - u_yaw * 0.42) + (tiltY + 0.16 - u_pitch * 0.42) * (tiltY + 0.16 - u_pitch * 0.42)) / 0.0075);
    float spec2 = 0.85 * exp(-((tiltX - 0.22 - u_yaw * 0.34) * (tiltX - 0.22 - u_yaw * 0.34) + (tiltY - 0.11 - u_pitch * 0.34) * (tiltY - 0.11 - u_pitch * 0.34)) / 0.0032);
    float pupGlint = 0.70 * exp(-((tiltX - 0.02 - u_yaw * 0.40) * (tiltX - 0.02 - u_yaw * 0.40) + (tiltY - 0.08 - u_pitch * 0.40) * (tiltY - 0.08 - u_pitch * 0.40)) / 0.0042);
    float glint = clamp(spec1 + spec2 + pupGlint, 0.0, 1.15) * (1.0 - 0.82 * u_shattered);
    eyeCol += vec3(1.10, 1.08, 1.18) * glint;
    eyeCol = mix(eyeCol, vec3(0.012, 0.006, 0.024), clamp(crackDark * 0.95, 0.0, 1.0));
    vec3 bevelCol = mix(vec3(1.16, 1.12, 1.32), vec3(1.38, 0.22, 0.34), u_shattered * 0.38);
    eyeCol = mix(eyeCol, bevelCol, clamp(crackBright * 0.88, 0.0, 1.0));
    float gazeLidShift = u_pitch * 0.25;
    float arch = P(clamp(1.0 - P(tiltX / 1.45, 2.0), 0.0, 1.0), 0.65);
    float lowerTic = 0.032 * u_panic * P(max(0.0, sin(u_time * 21.0) * sin(u_time * 7.3)), 3.0) * arch;
    float lidMeetY = 0.08 * arch;
    float openUpperTarget = -0.86 * arch + gazeLidShift * 0.50;
    float openLowerTarget =  0.72 * arch + gazeLidShift * 0.26 - lowerTic;
    float shutterBoost = max(0.0, u_lid_open - 1.0);
    float upperY = mix(lidMeetY, openUpperTarget, min(u_lid_open, 1.0)) - 2.35 * shutterBoost;
    float lowerY = mix(lidMeetY, openLowerTarget, min(u_lid_open, 1.0)) + 2.35 * shutterBoost;
    float dUpper = tiltY - upperY;
    float dLower = lowerY - tiltY;
    float insideX = mix(SS(1.47, 1.40, abs(tiltX)), 1.0, clamp(shutterBoost * 2.5, 0.0, 1.0));
    float insideLids = SS(-0.014, 0.018, dUpper) * SS(-0.014, 0.018, dLower) * insideX;
    insideLids *= SS(0.022, 0.070, u_lid_open);
    float lidShadow = SS(0.0, 0.14, dUpper) * SS(0.0, 0.06, dLower);
    eyeCol *= (0.28 + 0.72 * lidShadow);
    float skinStretchY = tiltY + (0.76 - u_lid_open) * 0.16 * sign(tiltY - lidMeetY) * insideX;
    float skGrain = fbm(vec2(tiltX * 2.8, skinStretchY * 3.2) + vec2(1.4, 2.7));
    float skPores = noise(vec2(tiltX * 16.0, skinStretchY * 18.0));
    float upperFoldY = upperY - (0.20 + 0.14 * (1.0 - u_lid_open)) * arch - 0.06;
    float upperLidSkin = SS(upperFoldY - 0.05, upperFoldY + 0.16, tiltY) * step(tiltY, upperY + 0.04) * insideX;
    float palpebralCrease = exp(-P((tiltY - upperFoldY) / 0.055, 2.0)) * insideX;
    float panicBrowLift = -0.14 * u_panic * exp(-P((tiltX + 0.75) / 0.65, 2.0)) + 0.12 * u_squeeze;
    float browCurveY = -0.96 - 0.24 * cos(clamp(tiltX * 1.15, -1.5, 1.5)) + panicBrowLift;
    float browBoneLight = exp(-P((tiltY - (browCurveY + 0.22)) / 0.22, 2.0)) * SS(1.85, 0.10, abs(tiltX));
    float browHairBand = exp(-P((tiltY - browCurveY) / 0.13, 2.0)) * SS(1.55, 0.20, abs(tiltX));
    float browHairs = SS(0.30, 0.75, fbm(vec2(tiltX * 12.0 + tiltY * 5.0, tiltY * 26.0)));
    float browDark = browHairBand * (0.55 + 0.45 * browHairs);
    float glabellaZone = exp(-P((tiltX + 0.95) / 0.55, 2.0)) * exp(-P((tiltY - (browCurveY - 0.15)) / 0.45, 2.0));
    float glabellaWaves = P(0.5 + 0.5 * sin((tiltX * 13.0 - tiltY * 4.5) + u_squeeze * 2.2), 2.5);
    float panicFurrow = glabellaZone * glabellaWaves * (0.28 + 0.72 * max(u_panic, u_squeeze));
    float cheekPush = -0.14 * u_squeeze;
    float cheekDome = exp(-P((tiltY - (lowerY + 0.44 + cheekPush)) / 0.48, 2.0)) * SS(1.90, 0.0, abs(tiltX - 0.10));
    float dyLower = tiltY - lowerY;
    float underEyeZone = SS(0.02, 0.14, dyLower) * SS(0.68, 0.18, dyLower) * SS(1.50, 0.20, abs(tiltX));
    float wrinkleFreq = 22.0 + 10.0 * u_squeeze;
    float underWrinkles = P(0.5 + 0.5 * cos((dyLower - 0.08 * arch + cheekPush * 0.5) * wrinkleFreq), 3.0) * underEyeZone;
    float underWrinkleDepth = underWrinkles * (0.38 + 0.62 * max(u_panic * 0.75, u_squeeze));
    vec2 cfP = vec2(tiltX - 1.38, tiltY - lidMeetY * 0.5);
    float cfR = length(cfP);
    float cfAng = atan(cfP.y, cfP.x);
    float cfZone = SS(0.05, 0.22, cfR) * SS(0.75, 0.25, cfR) * SS(-0.9, 0.2, cos(cfAng));
    float cfLines = P(0.5 + 0.5 * cos(cfAng * 9.0 + cfR * 3.5), 3.2) * cfZone * (0.30 + 0.70 * max(u_panic * 0.65, u_squeeze));
    float noseBridge = exp(-P((tiltX + 1.32) / 0.34, 2.0)) * exp(-P((tiltY - 0.22) / 0.85, 2.0)) * 0.62;
    float closedAmt = SS(0.32, 0.01, u_lid_open);
    float closedDome = exp(-P((tiltY - (lidMeetY - 0.30 * arch)) / 0.36, 2.0)) * SS(1.52, 0.15, abs(tiltX)) * closedAmt * 0.62;
    float closedSeam = exp(-P((tiltY - lidMeetY) / 0.075, 2.0)) * insideX * closedAmt;
    float upperSkinWeight = (0.48 + 0.12 * u_lid_open) * (1.0 - 0.55 * closedAmt);
    float faceLit = (
        upperLidSkin * upperSkinWeight
        + browBoneLight * 0.86
        + cheekDome * 0.92
        + noseBridge * 1.25
        + closedDome
    ) * (0.56 + 0.56 * skGrain) + skPores * 0.09;
    faceLit *= (1.0 - 0.78 * palpebralCrease);
    faceLit *= (1.0 - 0.86 * browDark);
    faceLit *= (1.0 - 0.76 * underWrinkleDepth);
    faceLit *= (1.0 - 0.82 * cfLines);
    faceLit *= (1.0 - 0.78 * panicFurrow);
    faceLit *= (1.0 - 0.96 * closedSeam);
    float wrinkleRim = (underWrinkleDepth * 0.34 + cfLines * 0.32 + panicFurrow * 0.28);
    float fWhite = SS(0.54, 0.80, faceLit + wrinkleRim);
    float fViolet = SS(0.15, 0.56, faceLit) * (1.0 - fWhite * 0.52);
    vec3 skinCol = vec3(0.006, 0.003, 0.012)
                 + vec3(0.46, 0.28, 0.70) * fViolet * 0.82
                 + vec3(0.86, 0.82, 0.95) * fWhite * 0.86;
    skinCol += vec3(0.32, 0.04, 0.10) * u_panic * (underEyeZone + cfZone) * fViolet;
    float openLashFade = SS(0.04, 0.30, u_lid_open);
    float lashUWave = sin(tiltX * 26.0 + fbm(vec2(tiltX * 5.5, tiltY * 5.5)) * 4.8);
    float lashUMask = step(tiltY, upperY + 0.03) * step(upperY - 0.38, tiltY) * insideX
                    * SS(0.28 + (upperY - tiltY) * 1.75, 0.54 + (upperY - tiltY) * 1.75, lashUWave) * openLashFade;
    float lashLWave = sin(tiltX * 22.0 + fbm(vec2(tiltX * 5.0, tiltY * 5.0 + 3.0)) * 4.2);
    float lashLMask = step(lowerY - 0.02, tiltY) * step(tiltY, lowerY + 0.24) * insideX
                    * SS(0.40 + (tiltY - lowerY) * 2.1, 0.65 + (tiltY - lowerY) * 2.1, lashLWave) * openLashFade;
    float lidRim = (SS(0.048, 0.016, abs(tiltY - upperY)) + SS(0.034, 0.012, abs(tiltY - lowerY))) * insideX;
    float inkBlack = clamp(lashUMask + lashLMask + lidRim + closedSeam * 0.96, 0.0, 1.0);
    vec3 outCol = mix(skinCol, eyeCol, insideLids);
    outCol = mix(outCol, vec3(0.004, 0.002, 0.008), inkBlack * 0.96);
    float polyD = sdJaggedGlassHole(dpBase / max(0.001, mix(0.001, 1.16, u_shattered)));
    float portalSolid = (u_shattered < 0.01) ? 1.0 : SS(-0.004, 0.005, polyD);
    portalSolid = mix(1.0, portalSolid, insideLids);
    if (u_shutter_mode > 0.5) {
        portalSolid = 1.0 - insideLids;
    }
    float holeRim = (u_shattered < 0.01) ? 0.0 : SS(0.014, 0.002, abs(polyD)) * insideLids * u_shattered;
    outCol += vec3(1.38, 0.94, 1.15) * holeRim * 0.85;
    float frameVig = SS(2.45, 1.15, abs(ay));
    outCol *= frameVig;
    fragColor = vec4(outCol, portalSolid);
}`;
  const SOLID_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform float u_time;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_lid_open;
uniform float u_squeeze;
uniform float u_panic;
uniform float u_pupil_scale;
uniform float u_crack_grow;
uniform float u_shattered;
uniform float u_sub;
uniform vec2 u_units;
uniform float u_shutter_mode;
float sdJaggedGlassHole(vec2 p) {
    const int N = 11;
    vec2 v[11] = vec2[11](
        vec2( 0.215,  0.048),
        vec2( 0.130,  0.175),
        vec2( 0.032,  0.108),
        vec2(-0.072,  0.245),
        vec2(-0.168,  0.102),
        vec2(-0.248,  0.026),
        vec2(-0.128, -0.072),
        vec2(-0.192, -0.205),
        vec2(-0.022, -0.128),
        vec2( 0.102, -0.228),
        vec2( 0.155, -0.068)
    );
    float d = dot(p - v[0], p - v[0]);
    float s = 1.0;
    for (int i = 0, j = N - 1; i < N; j = i, i++) {
        vec2 e = v[j] - v[i];
        vec2 w = p - v[i];
        vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
        d = min(d, dot(b, b));
        bvec3 cond = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
        if (all(cond) || all(not(cond))) s *= -1.0;
    }
    return s * sqrt(d);
}
void main() {
    if (u_shattered < 0.01) { fragColor = vec4(1.0); return; }
    vec2 centered = (v_uv - 0.5) * 2.0;
    float ax = centered.x * u_units.x;
    float ay = -centered.y * u_units.y;
    float cosT = 0.974, sinT = 0.225;
    float tiltX = ax * cosT + ay * sinT;
    float tiltY = -ax * sinT + ay * cosT;
    float rSphere = 1.26;
    float r2 = tiltX * tiltX + tiltY * tiltY;
    float nz = sqrt(max(0.0, rSphere * rSphere - r2)) / rSphere;
    float nx = tiltX / rSphere;
    float ny = tiltY / rSphere;
    float cy = cos(-u_yaw), sy = sin(-u_yaw);
    float cp = cos(u_pitch), sp = sin(u_pitch);
    float x1 = nx * cy + nz * sy;
    float z1 = -nx * sy + nz * cy;
    float y2 = ny * cp - z1 * sp;
    float z2 = ny * sp + z1 * cp;
    float projScale = 0.58 / max(0.36, z2 + 0.50);
    vec2 dpBase = vec2(x1 * projScale, y2 * projScale);
    float gazeLidShift = u_pitch * 0.25;
    float arch = P(clamp(1.0 - P(tiltX / 1.45, 2.0), 0.0, 1.0), 0.65);
    float lowerTic = 0.032 * u_panic * P(max(0.0, sin(u_time * 21.0) * sin(u_time * 7.3)), 3.0) * arch;
    float lidMeetY = 0.08 * arch;
    float openUpperTarget = -0.86 * arch + gazeLidShift * 0.50;
    float openLowerTarget =  0.72 * arch + gazeLidShift * 0.26 - lowerTic;
    float shutterBoost = max(0.0, u_lid_open - 1.0);
    float upperY = mix(lidMeetY, openUpperTarget, min(u_lid_open, 1.0)) - 2.35 * shutterBoost;
    float lowerY = mix(lidMeetY, openLowerTarget, min(u_lid_open, 1.0)) + 2.35 * shutterBoost;
    float dUpper = tiltY - upperY;
    float dLower = lowerY - tiltY;
    float insideX = mix(SS(1.47, 1.40, abs(tiltX)), 1.0, clamp(shutterBoost * 2.5, 0.0, 1.0));
    float insideLids = SS(-0.014, 0.018, dUpper) * SS(-0.014, 0.018, dLower) * insideX;
    insideLids *= SS(0.022, 0.070, u_lid_open);
    float polyD = sdJaggedGlassHole(dpBase / max(0.001, mix(0.001, 1.16, u_shattered)));
    float portalSolid = (u_shattered < 0.01) ? 1.0 : SS(-0.004, 0.005, polyD);
    portalSolid = mix(1.0, portalSolid, insideLids);
    fragColor = vec4(portalSolid);
}`;
  const ASCII_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_eye_tex;
uniform sampler2D u_alpha_tex;
uniform vec2 u_units;
uniform float u_lod;
uniform sampler2D u_atlas_tex;
uniform float u_time;
uniform float u_cols;
uniform float u_rows;
uniform float u_flux;
uniform float u_sub;
uniform float u_crack_grow;
uniform float u_shattered;
uniform float u_tear_t;
uniform float u_easter_egg;
float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
}
float sampleGlyph(float colIdx, float rowIdx, vec2 cellUV) {
    vec2 uv;
    uv.x = (colIdx + clamp(cellUV.x, 0.03, 0.97)) / 32.0;
    uv.y = (rowIdx + clamp(cellUV.y, 0.03, 0.97)) / 2.0;
    float raw = textureLod(u_atlas_tex, uv, u_lod).r;
    return SS(0.22, 0.58, raw);
}
void main() {
    vec2 grid = vec2(u_cols, u_rows);
    vec2 uv = v_uv;
    float rowId = floor(uv.y * u_rows);
    float sliceSeed = hash21(vec2(rowId, floor(u_time * 18.0)));
    float glitchAmt = u_flux * 0.34 + u_easter_egg * 0.72;
    float sliceTrig = step(0.968 - glitchAmt * 0.050, sliceSeed);
    float hShift = (hash21(vec2(rowId, floor(u_time * 18.0) + 7.0)) - 0.5) * 0.042 * sliceTrig * (0.35 + glitchAmt);
    uv.x = fract(uv.x + hShift);
    vec2 cellIdx = floor(uv * grid);
    vec2 cellUV = fract(uv * grid);
    vec2 cellCenterUV = (cellIdx + 0.5) / grid;
    vec2 toOrig = u_units / vec2(1.5, 2.66667);
    vec2 oUV = (cellCenterUV - 0.5) * toOrig + 0.5;
    float tearMask = 0.0;
    float tearHead = 0.0;
    float crumbleShift = 0.0;
    if (u_tear_t > 0.001) {
        float startV = 0.415;
        float dropDist = min(0.38, 0.165 * u_tear_t + 0.032 * u_tear_t * u_tear_t);
        float frontV = startV - dropDist;
        float dy = max(0.0, startV - oUV.y);
        float curve = -0.028 * P(clamp(dy / 0.36, 0.0, 1.0), 1.35)
                    + sin(dy * 24.0) * 0.012 * SS(0.0, 0.10, dy);
        float dx = abs(oUV.x - (0.448 + curve));
        float along = clamp(dy / max(dropDist, 0.001), 0.0, 1.0);
        float pool = exp(-P(dy / 0.038, 2.0)) * 0.036;
        float bead = exp(-P((along - 0.93) / 0.10, 2.0)) * 0.016;
        float localW = 0.014 * (0.55 + 0.45 * (1.0 - along)) + pool + bead;
        float colJit = (hash21(vec2(cellIdx.x, 13.0)) - 0.5) * 0.013;
        float inVert = step(frontV + colJit, oUV.y) * step(oUV.y, startV + 0.022);
        float inHorz = SS(localW + 0.007, localW * 0.20, dx);
        tearMask = inVert * inHorz;
        tearHead = SS(0.026, 0.003, abs(oUV.y - (frontV + colJit))) * inHorz * step(0.01, u_tear_t);
        float age = max(0.0, (oUV.y - frontV) / 0.165);
        crumbleShift = tearMask * min(0.055, age * 0.012 * hash21(cellIdx + 11.0));
    }
    vec2 sampleCellUV = clamp(cellCenterUV + vec2(0.0, crumbleShift / toOrig.y), 0.0, 1.0);
    vec4 eyeSample = texture(u_eye_tex, sampleCellUV);
    vec3 rgb = eyeSample.rgb;
    float fineSolid = texture(u_alpha_tex, v_uv).r;
    float grain = (hash21(cellIdx + floor(u_time * 8.0)) - 0.5) * (0.022 + 0.068 * u_flux);
    float density = clamp(max(max(rgb.r, rgb.g), rgb.b) + grain, 0.0, 1.0);
    float rowBank = 1.0;
    float gIdx = floor(density * 25.99);
    float vis = step(0.088, density);
    if (tearMask > 0.22) {
        vis = 1.0;
        float tRand = hash21(cellIdx + floor(u_time * 10.0));
        gIdx = floor(mix(14.0, 25.0, clamp(0.42 + 0.58 * tRand + tearHead * 0.4, 0.0, 1.0)));
        if (tRand > 0.60) {
            rowBank = 0.0;
            gIdx = floor(hash21(cellIdx + 3.1 + floor(u_time * 8.0)) * 15.99);
        }
        vec3 tearCol = mix(vec3(0.82, 0.05, 0.12), vec3(1.52, 0.16, 0.26), clamp(0.45 + 0.55 * tRand + tearHead, 0.0, 1.0));
        tearCol = mix(tearCol, vec3(1.65, 0.78, 0.82), tearHead * 0.68);
        rgb = mix(rgb, tearCol, clamp(tearMask * 1.2, 0.0, 1.0));
    }
    if (u_easter_egg > 0.05) {
        int ix = int(cellIdx.x) - int(u_cols) / 2 + 67;
        int iy = int(cellIdx.y) - int(u_rows) / 2 + 80;
        if (iy == 100 && ix >= 25 && ix <= 28) {
            int w[4] = int[4](0, 1, 2, 3);
            rowBank = 0.0; gIdx = float(w[ix - 25]); vis = 1.0;
            rgb = mix(rgb, vec3(1.55, 0.20, 0.32), u_easter_egg);
        } else if (iy == 58 && ix >= 100 && ix <= 103) {
            int w[4] = int[4](4, 5, 6, 6);
            rowBank = 0.0; gIdx = float(w[ix - 100]); vis = 1.0;
            rgb = mix(rgb, vec3(1.55, 0.20, 0.32), u_easter_egg);
        } else if (iy == 111 && ix >= 91 && ix <= 94) {
            int w[4] = int[4](7, 8, 8, 10);
            rowBank = 0.0; gIdx = float(w[ix - 91]); vis = 1.0;
            rgb = mix(rgb, vec3(1.55, 0.20, 0.32), u_easter_egg);
        }
    }
    float gAlpha = sampleGlyph(gIdx, rowBank, cellUV) * vis;
    float lum = max(max(rgb.r, rgb.g), rgb.b);
    vec3 crispCol = mix(rgb, vec3(lum * 1.04, lum * 1.01, lum * 1.10), SS(0.55, 1.05, lum) * 0.28);
    vec3 col = vec3(0.004, 0.003, 0.008) + crispCol * gAlpha * (1.08 + 0.14 * u_sub);
    col = mix(vec3(0.002, 0.001, 0.005), col, fineSolid);
    float holeEdge = SS(0.18, 0.50, fineSolid) * SS(0.82, 0.50, fineSolid);
    col += vec3(1.25, 1.15, 1.40) * holeEdge * u_shattered * 0.72;
    fragColor = vec4(col, fineSolid);
}`;
  const PLANE_FS = `in vec2 v_uv;
in float v_depth;
out vec4 fragColor;
uniform sampler2D u_ascii_tex;
uniform float u_plane_alpha;
uniform vec2 u_px;
uniform float u_shattered;
uniform float u_end_oval_mask;
void main() {
    vec4 tex = texture(u_ascii_tex, v_uv);
    if (u_shattered < 0.001) { fragColor = vec4(tex.rgb, u_plane_alpha); return; }
    vec2 px = u_px;
    float aNear = (
        texture(u_ascii_tex, v_uv + vec2( px.x * 7.0, 0.0)).a +
        texture(u_ascii_tex, v_uv + vec2(-px.x * 7.0, 0.0)).a +
        texture(u_ascii_tex, v_uv + vec2(0.0,  px.y * 7.0)).a +
        texture(u_ascii_tex, v_uv + vec2(0.0, -px.y * 7.0)).a
    ) * 0.25;
    float aFar = (
        texture(u_ascii_tex, v_uv + vec2( px.x * 18.0,  px.y * 18.0)).a +
        texture(u_ascii_tex, v_uv + vec2(-px.x * 18.0,  px.y * 18.0)).a +
        texture(u_ascii_tex, v_uv + vec2( px.x * 18.0, -px.y * 18.0)).a +
        texture(u_ascii_tex, v_uv + vec2(-px.x * 18.0, -px.y * 18.0)).a
    ) * 0.25;
    float aAvg = aNear * 0.55 + aFar * 0.45;
    float innerShadow = (1.0 - tex.a) * SS(0.02, 0.65, aAvg) * u_shattered;
    float edgeSoft = SS(0.18, 0.96, tex.a * aNear + tex.a * 0.45);
    float nearFade = SS(0.18, 0.95, v_depth);
    float isRim = SS(0.10, 0.88, tex.a) * SS(0.98, 0.22, aAvg) * u_shattered;
    vec3 col = tex.rgb;
    col = mix(col, col * vec3(0.32, 0.20, 0.52), isRim * 0.82);
    float outAlpha = max(edgeSoft, innerShadow * 0.78) * u_plane_alpha * nearFade;
    if (u_end_oval_mask > 0.005) {
        vec2 c = (v_uv - 0.5) * vec2(2.15, 3.65);
        float oval = SS(1.18, 0.42, length(c));
        float lum = max(max(col.r, col.g), col.b);
        float glyphVis = SS(0.025, 0.14, lum);
        float organicMask = clamp(oval * (0.28 + 0.72 * glyphVis) + glyphVis * oval * 0.5, 0.0, 1.0);
        outAlpha *= mix(1.0, organicMask, u_end_oval_mask);
    }
    if (outAlpha < 0.01) discard;
    vec3 outCol = mix(vec3(0.006, 0.002, 0.016), col, edgeSoft / max(edgeSoft + innerShadow * 0.78, 1e-4));
    fragColor = vec4(outCol, outAlpha);
}`;
  const SHARD_VS = `in vec3 in_local;
in vec3 in_normal;
in vec2 in_uv;
in vec3 in_center;
in vec3 in_vel;
in vec3 in_rot_axis;
in vec4 in_meta;
out vec2 v_uv;
out vec3 v_nrm;
out vec3 v_wpos;
out float v_edge;
out float v_depth;
uniform mat4 u_mvp;
uniform vec2 u_plane;
uniform float u_shatter_t;
mat3 axisAngleMat(vec3 axis, float a) {
    float c = cos(a), s = sin(a), oc = 1.0 - c;
    return mat3(
        oc * axis.x * axis.x + c,          oc * axis.x * axis.y - axis.z * s, oc * axis.z * axis.x + axis.y * s,
        oc * axis.x * axis.y + axis.z * s, oc * axis.y * axis.y + c,          oc * axis.y * axis.z - axis.x * s,
        oc * axis.z * axis.x - axis.y * s, oc * axis.y * axis.z + axis.x * s, oc * axis.z * axis.z + c
    );
}
void main() {
    float dt = max(0.0, u_shatter_t - in_meta.y);
    float burstDisp = (1.0 - exp(-3.4 * dt)) / 3.4 + 0.080 * dt;
    float rotAng = in_meta.x * ((1.0 - exp(-2.6 * dt)) / 2.6 + 0.14 * dt);
    mat3 R = axisAngleMat(normalize(in_rot_axis), rotAng);
    vec3 pRot = R * in_local;
    vec3 nRot = R * in_normal;
    float floatBob = sin(u_shatter_t * 1.8 + in_meta.w * 25.0) * 0.040 * SS(0.25, 1.2, dt);
    vec3 wpos = in_center + in_vel * burstDisp * 0.72 + vec3(0.0, floatBob, 0.0) + pRot;
    v_uv = in_uv / u_plane + 0.5;
    v_nrm = normalize(nRot);
    v_wpos = wpos;
    v_edge = in_meta.z;
    gl_Position = u_mvp * vec4(wpos, 1.0);
    v_depth = gl_Position.w;
}`;
  const SHARD_FS = `in vec2 v_uv;
in vec3 v_nrm;
in vec3 v_wpos;
in float v_edge;
in float v_depth;
out vec4 fragColor;
uniform sampler2D u_frozen_ascii;
uniform vec3 u_cam_pos;
uniform float u_shard_alpha;
uniform float u_sub;
void main() {
    if (u_shard_alpha <= 0.01) discard;
    vec3 texCol = texture(u_frozen_ascii, v_uv).rgb;
    vec3 V = normalize(u_cam_pos - v_wpos);
    vec3 N = normalize(v_nrm);
    if (!gl_FrontFacing) N = -N;
    vec3 L1 = normalize(vec3(0.45, 0.78, 0.85));
    vec3 L2 = normalize(vec3(-0.65, -0.35, -0.68));
    vec3 L3 = normalize(vec3(-0.20, 0.30, 0.94));
    float spec1 = P(max(dot(reflect(-L1, N), V), 0.0), 48.0);
    float spec2 = P(max(dot(reflect(-L2, N), V), 0.0), 26.0);
    float spec3 = P(max(dot(reflect(-L3, N), V), 0.0), 14.0);
    float ndotv = abs(dot(N, V));
    float fres = P(1.0 - ndotv, 3.0);
    float bevel = SS(0.905, 0.992, v_edge);
    float hairline = SS(0.962, 1.0, v_edge);
    vec3 glassTint = vec3(0.06, 0.04, 0.12) * (0.45 + 0.55 * fres);
    vec3 specCol = vec3(1.18, 1.16, 1.32) * (spec1 * 1.25 + spec3 * 0.22 + fres * 0.52)
                 + vec3(1.15, 0.18, 0.32) * (spec2 * 0.55);
    vec3 col = texCol * (0.94 + 0.22 * ndotv) + glassTint + specCol;
    float bevelLight = 0.16 + 0.84 * clamp(fres * 0.85 + spec1 * 1.2 + spec2 * 0.75 + spec3 * 0.45, 0.0, 1.15);
    vec3 bevelCol = mix(vec3(0.72, 0.66, 0.96), vec3(1.38, 1.35, 1.50), clamp(spec1 + fres, 0.0, 1.0));
    bevelCol = mix(bevelCol, vec3(1.35, 0.24, 0.40), spec2 * 0.48);
    col = mix(col, bevelCol * bevelLight * (1.0 + 0.15 * u_sub), bevel * 0.72);
    col += vec3(1.25, 1.22, 1.40) * hairline * (0.25 + 0.75 * bevelLight);
    float nearFade = SS(0.18, 0.60, v_depth);
    fragColor = vec4(col, u_shard_alpha * nearFade * 0.94);
}`;
  const BURST_VS = `in vec3 in_orig;
in vec3 in_vel;
in vec3 in_col;
in vec4 in_meta;
out vec3 v_col;
out float v_alpha;
uniform mat4 u_mvp;
uniform float u_shatter_t;
uniform float u_sub;
uniform float u_ss;
void main() {
    float kind = in_meta.x;
    float delay = in_meta.y;
    float sz = in_meta.z;
    float phase = in_meta.w;
    float dt = u_shatter_t - delay;
    if (dt <= 0.0) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        v_col = vec3(0.0);
        v_alpha = 0.0;
        return;
    }
    vec3 wpos;
    float alpha = 1.0;
    if (kind < 0.5) {
        float disp = (1.0 - exp(-3.1 * dt)) / 3.1 + 0.090 * dt;
        float drift = sin(u_shatter_t * 1.9 + phase * 31.0) * 0.045;
        wpos = in_orig + in_vel * disp * 0.72 + vec3(drift, cos(u_shatter_t * 1.5 + phase * 19.0) * 0.035, 0.0);
        alpha = SS(0.0, 0.05, dt) * SS(8.0, 4.0, dt);
        float glint = 0.72 + 0.52 * sin(u_shatter_t * 9.0 + phase * 55.0);
        v_col = in_col * glint * (1.0 + 0.25 * u_sub);
    } else {
        float g = -0.58;
        float tLoop = mod(dt, 3.0);
        wpos = in_orig + in_vel * tLoop + vec3(sin(tLoop * 5.0 + phase * 20.0) * 0.014, 0.5 * g * tLoop * tLoop, 0.0);
        alpha = SS(0.0, 0.12, tLoop) * SS(3.0, 2.0, tLoop);
        v_col = in_col * (1.06 + 0.26 * u_sub);
    }
    vec4 clip = u_mvp * vec4(wpos, 1.0);
    gl_Position = clip;
    float dist = max(clip.w, 0.15);
    gl_PointSize = clamp(sz * (2.4 / dist), 1.3, 10.0) * u_ss;
    v_alpha = alpha * SS(0.18, 0.55, dist);
}`;
  const BURST_FS = `in vec3 v_col;
in float v_alpha;
out vec4 fragColor;
void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    fragColor = vec4(v_col, exp(-d * d * 4.0) * v_alpha);
}`;
  const BLOOM_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tex;
void main() {
    vec3 col = texture(u_tex, v_uv).rgb;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    fragColor = vec4(col * SS(0.76, 1.38, lum), 1.0);
}`;
  const BLUR_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_dir;
void main() {
    float weights[5] = float[5](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
    vec3 acc = texture(u_tex, v_uv).rgb * weights[0];
    for (int i = 1; i < 5; i++) {
        vec2 off = u_dir * float(i) * 1.65;
        acc += texture(u_tex, v_uv + off).rgb * weights[i];
        acc += texture(u_tex, v_uv - off).rgb * weights[i];
    }
    fragColor = vec4(acc, 1.0);
}`;
  const POST_FS = `in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_scene;
uniform sampler2D u_bloom;
uniform sampler2D u_halo;
uniform float u_time;
uniform vec2 u_grid;
uniform float u_open;
uniform float u_ca;
uniform float u_flash;
uniform float u_speed_blur;
uniform float u_cam_blur;
uniform float u_edge_glow;
uniform float u_flare;
uniform float u_halo_amt;
uniform float u_glitch;
uniform float u_ascii_bridge;
uniform float u_sub_sustain;
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
}
float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
void main() {
    vec2 uv = v_uv;
    vec2 px = 1.0 / vec2(textureSize(u_scene, 0));
    float glitchCA = 0.0;
    if (u_glitch > 0.02) {
        float tTick = floor(u_time * 20.0);
        float band = floor(uv.y * 48.0);
        float bRand = hash21(vec2(band, tTick));
        float sliceOn = step(0.84 - u_glitch * 0.34, bRand);
        float shiftX = (hash11(band * 17.3 + tTick) - 0.5) * 0.028 * sliceOn * u_glitch;
        uv.x = clamp(uv.x + shiftX, 0.0, 1.0);
        glitchCA = (0.0028 + 0.0055 * sliceOn) * u_glitch;
    }
    vec2 centered = uv - 0.5;
    float r = length(centered);
    float r2 = r * r;
    vec3 col = vec3(0.0);
    float caTotal = u_ca * (0.18 + 1.15 * r2) + glitchCA;
    vec2 caDir = (glitchCA > 0.001) ? vec2(1.0, 0.15) : (centered / max(r, 1e-4));
    vec2 caOff = caDir * caTotal;
    if (u_speed_blur > 0.01 && r > 0.44) {
        float blurAmt = P(clamp((r - 0.44) / 0.36, 0.0, 1.0), 1.9) * 0.014 * u_speed_blur;
        vec2 dir = centered / max(r, 1e-4);
        const int RTAPS = 5;
        float wTot = 0.0;
        for (int i = 0; i < RTAPS; i++) {
            float f = float(i) / float(RTAPS - 1);
            vec2 off = dir * (f * blurAmt);
            float w = 1.0 - f * 0.55;
            col += texture(u_scene, clamp(uv - off, 0.0, 1.0)).rgb * w;
            wTot += w;
        }
        col /= wTot;
        if (caTotal > 0.0004) {
            col.r = mix(col.r, texture(u_scene, clamp(uv + caOff, 0.0, 1.0)).r, 0.45);
            col.b = mix(col.b, texture(u_scene, clamp(uv - caOff, 0.0, 1.0)).b, 0.45);
        }
    } else if (u_cam_blur > 0.02) {
        float radPx = u_cam_blur * 3.0;
        vec3 acc = texture(u_scene, uv).rgb * 2.0;
        float wSum = 2.0;
        for (int i = 0; i < 8; i++) {
            float ang = float(i) * 0.78539816;
            vec2 off = vec2(cos(ang), sin(ang)) * px * radPx;
            acc += texture(u_scene, clamp(uv + off, 0.0, 1.0)).rgb;
            wSum += 1.0;
        }
        col = acc / wSum;
        if (caTotal > 0.0004) {
            col.r = mix(col.r, texture(u_scene, clamp(uv + caOff, 0.0, 1.0)).r, 0.50);
            col.b = mix(col.b, texture(u_scene, clamp(uv - caOff, 0.0, 1.0)).b, 0.50);
        }
    } else if (caTotal > 0.0003) {
        col = vec3(
            texture(u_scene, clamp(uv + caOff, 0.0, 1.0)).r,
            texture(u_scene, uv).g,
            texture(u_scene, clamp(uv - caOff, 0.0, 1.0)).b
        );
    } else {
        col = texture(u_scene, uv).rgb;
    }
    if (u_ascii_bridge > 0.01) {
        vec2 gCell = fract(uv * u_grid);
        float gridLine = SS(0.06, 0.16, gCell.x) * SS(0.06, 0.16, gCell.y);
        col *= mix(1.0, 0.88 + 0.14 * gridLine, u_ascii_bridge * 0.28);
    }
    if (u_edge_glow > 0.01) {
        vec2 eStep = px * 2.0;
        float lL = dot(texture(u_scene, clamp(uv - vec2(eStep.x, 0.0), 0.0, 1.0)).rgb, vec3(0.3, 0.5, 0.2));
        float lR = dot(texture(u_scene, clamp(uv + vec2(eStep.x, 0.0), 0.0, 1.0)).rgb, vec3(0.3, 0.5, 0.2));
        float lD = dot(texture(u_scene, clamp(uv - vec2(0.0, eStep.y), 0.0, 1.0)).rgb, vec3(0.3, 0.5, 0.2));
        float lU = dot(texture(u_scene, clamp(uv + vec2(0.0, eStep.y), 0.0, 1.0)).rgb, vec3(0.3, 0.5, 0.2));
        float edge = length(vec2(lR - lL, lU - lD));
        float eMask = SS(0.24, 0.78, edge);
        vec3 edgeCol = mix(vec3(0.70, 0.56, 1.18), vec3(1.05, 0.28, 0.58), clamp(u_glitch * 0.75, 0.0, 0.65));
        col += edgeCol * eMask * u_edge_glow * 0.14;
    }
    vec3 coreBloom = texture(u_bloom, uv).rgb;
    vec3 wideHalo = texture(u_halo, uv).rgb;
    col += coreBloom * 0.22 + wideHalo * vec3(1.02, 0.76, 1.22) * (u_halo_amt * 0.45);
    if (u_flare > 0.01) {
        vec3 streak = vec3(0.0);
        const int FTAPS = 6;
        for (int i = -FTAPS; i <= FTAPS; i++) {
            float fi = float(i) / float(FTAPS);
            vec2 sUV = vec2(clamp(uv.x + fi * 0.22, 0.0, 1.0), uv.y);
            vec3 sCol = texture(u_halo, sUV).rgb;
            float w = exp(-abs(fi) * 3.0);
            streak += max(sCol - vec3(0.24), vec3(0.0)) * w;
        }
        streak /= 4.2;
        vec3 anamCol = vec3(0.76, 0.60, 1.30) * (streak.r * 0.3 + streak.g * 0.3 + streak.b * 0.5);
        col += anamCol * u_flare * 0.36;
        float bladeY = exp(-abs(uv.y - 0.5) * 42.0) * exp(-abs(uv.x - 0.5) * 4.2);
        col += vec3(0.90, 0.76, 1.35) * bladeY * u_flare * (0.08 + 0.55 * u_flash);
    }
    float radialBurst = exp(-r2 * 7.2);
    col += vec3(1.28, 0.88, 1.10) * u_flash * radialBurst;
    float bassVig = 1.0 - SS(0.32, 0.90, r) * (0.24 * u_sub_sustain);
    col *= bassVig;
    col = aces(col * 1.14);
    col = max(col - vec3(0.010), vec3(0.0)) / 0.990;
    col = pow(clamp(col, 0.0, 1.0), vec3(0.95));
    fragColor = vec4(col, mix(1.0, texture(u_scene, uv).a, u_open));
}`;
  const PLANE_VS = `in vec2 in_pos;out vec2 v_uv;out float v_depth;uniform mat4 u_mvp;uniform vec2 u_plane;uniform vec2 u_orig;uniform float u_dome;
void main(){
  v_uv=in_pos;vec2 w=(in_pos-0.5)*u_plane;vec2 q=w/u_orig*vec2(1.35,1.15);
  gl_Position=u_mvp*vec4(w,-0.36*min(dot(q,q),0.6)*u_dome,1.0);v_depth=gl_Position.w;
}`;
  const FINAL_FS = `in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_tex;uniform vec2 u_px;
void main(){
  vec4 c=texture(u_tex,v_uv);vec3 e=c.rgb;
  vec3 b=texture(u_tex,v_uv-vec2(0.0,u_px.y)).rgb,h=texture(u_tex,v_uv+vec2(0.0,u_px.y)).rgb;
  vec3 d=texture(u_tex,v_uv-vec2(u_px.x,0.0)).rgb,f=texture(u_tex,v_uv+vec2(u_px.x,0.0)).rgb;
  vec3 mn=min(e,min(min(b,d),min(f,h))),mx=max(e,max(max(b,d),max(f,h)));
  vec3 w=sqrt(clamp(min(mn,1.0-mx)/max(mx,vec3(1e-4)),0.0,1.0))*(-1.0/6.92);
  fragColor=vec4(clamp((e+(b+d+f+h)*w)/(1.0+4.0*w),0.0,1.0),c.a);
}`;
  const BIND = [
    'in_pos',
    'in_normal',
    'in_uv',
    'in_center',
    'in_vel',
    'in_rot_axis',
    'in_meta'
  ];
  const BIND_BURST = [
    'in_orig',
    'in_vel',
    'in_col',
    'in_meta'
  ];
  function program(vs, fs, attrs) {
    const p = gl.createProgram();
    const shaders = [
      [
        gl.VERTEX_SHADER,
        vs
      ],
      [
        gl.FRAGMENT_SHADER,
        fs
      ]
    ].map(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, HEAD + src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    attrs.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    return {
      p,
      shaders,
      u: {}
    };
  }
  function check(q) {
    if (!gl.getProgramParameter(q.p, gl.LINK_STATUS))
      throw new Error('[ext] intro shader: ' + (q.shaders.map(s => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(q.p)));
    const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(q.p, i);
      q.u[a.name] = [
        gl.getUniformLocation(q.p, a.name),
        a.type
      ];
    }
  }
  function use(q, vals) {
    gl.useProgram(q.p);
    let unit = 0;
    for (const k in vals) {
      const u = q.u[k], v = vals[k];
      if (!u)
        continue;
      if (u[1] === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, v.tex || v);
        gl.uniform1i(u[0], unit++);
      } else if (u[1] === gl.FLOAT_MAT4)
        gl.uniformMatrix4fv(u[0], false, v);
      else if (u[1] === gl.FLOAT_VEC3)
        gl.uniform3fv(u[0], v);
      else if (u[1] === gl.FLOAT_VEC2)
        gl.uniform2fv(u[0], v);
      else
        gl.uniform1f(u[0], v);
    }
  }
  function mesh(data, sizes, index) {
    const vao = gl.createVertexArray(), stride = sizes.reduce((a, b) => a + b, 0);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    let off = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4);
      off += n;
    });
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return {
      vao,
      n: index ? index.length : data.length / stride
    };
  }
  let half = false;
  function target(w, h, hdr, depth) {
    const tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, hdr && half ? gl.RGBA16F : gl.RGBA8, w, h);
    for (const [k, v] of [
        [
          gl.TEXTURE_MIN_FILTER,
          gl.LINEAR
        ],
        [
          gl.TEXTURE_MAG_FILTER,
          gl.LINEAR
        ],
        [
          gl.TEXTURE_WRAP_S,
          gl.CLAMP_TO_EDGE
        ],
        [
          gl.TEXTURE_WRAP_T,
          gl.CLAMP_TO_EDGE
        ]
      ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let rb = null;
    if (depth) {
      rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    return {
      tex,
      fbo,
      rb,
      w,
      h
    };
  }
  const drop = o => {
    gl.deleteTexture(o.tex);
    gl.deleteFramebuffer(o.fbo);
    if (o.rb)
      gl.deleteRenderbuffer(o.rb);
  };
  const MIN_Q = 0.4;
  let Q = null, M = null, T = {}, F = null, atlas = null, frozen = false, quality = 1;
  function layout() {
    const cw = Math.max(1, innerWidth), ch = Math.max(1, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(1, Math.sqrt(2900000 / (cw * ch * dpr * dpr))) * dpr;
    canvas.width = Math.round(cw * k);
    canvas.height = Math.round(ch * k);
    hud.width = Math.round(cw * dpr);
    hud.height = Math.round(ch * dpr);
    const v = Math.max(1.55, 1.5 * ch / cw), hu = v * cw / ch;
    const s = Math.min(quality, Math.sqrt(4600000 / (canvas.width * canvas.height)));
    const w = Math.round(canvas.width * s), h = Math.round(canvas.height * s);
    const big = clamp(h / (v * 60 * 10), 0.55, 1);
    F = {
      w,
      h,
      units: [
        hu,
        v
      ],
      cells: [
        Math.round(hu * 90 * big),
        Math.round(v * 60 * big)
      ],
      plane: [
        hu * 2 * UNIT,
        v * 2 * UNIT
      ]
    };
    for (const n in T)
      drop(T[n]);
    const bh = Math.round(v * 360), bw = Math.round(hu * 360);
    T = {
      eye: target(F.cells[0], F.cells[1], true),
      solid: target(w, h),
      ascii: target(w, h, true),
      frozen: target(w, h, true),
      scene: target(w, h, true, true),
      post: target(w, h),
      bloomA: target(bw, bh, true),
      bloomB: target(bw, bh, true),
      haloA: target(bw >> 1, bh >> 1, true),
      haloB: target(bw >> 1, bh >> 1, true)
    };
    frozen = false;
  }
  const into = o => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.fbo : null);
    gl.viewport(0, 0, o ? o.w : canvas.width, o ? o.h : canvas.height);
  };
  const quad = () => {
    gl.bindVertexArray(M.quad.vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  function drawAscii(out, c, shattered) {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const eye = {
      u_time: c.t,
      u_yaw: c.yaw,
      u_pitch: c.pitch,
      u_lid_open: c.lid,
      u_squeeze: c.squeeze,
      u_panic: c.panic,
      u_pupil_scale: c.pupil,
      u_crack_grow: c.crack,
      u_shattered: shattered,
      u_shutter_mode: 0,
      u_sub: c.sub,
      u_units: F.units
    };
    into(T.eye);
    use(c.crack > 0 ? Q.eye : Q.calm, eye);
    quad();
    into(T.solid);
    if (shattered < 0.01) {
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else {
      use(Q.solid, eye);
      quad();
    }
    into(out);
    use(Q.ascii, {
      u_eye_tex: T.eye,
      u_alpha_tex: T.solid,
      u_atlas_tex: atlas,
      u_time: c.t,
      u_cols: F.cells[0],
      u_rows: F.cells[1],
      u_flux: c.flux,
      u_sub: c.sub,
      u_crack_grow: c.crack,
      u_shattered: shattered,
      u_tear_t: c.tear,
      u_easter_egg: Math.max(0, c.easter),
      u_units: F.units,
      u_lod: Math.max(0, Math.log2(72 * F.cells[1] / F.h))
    });
    quad();
  }
  function camera(c) {
    const f = [
        0,
        1,
        2
      ].map(i => c.target[i] - c.cam[i]), fl = Math.hypot(...f);
    const F3 = f.map(v => v / fl), up = [
        sin(c.roll),
        cos(c.roll),
        0
      ];
    const X = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
    const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let s = X(F3, up);
    const sl = Math.hypot(...s);
    s = s.map(v => v / sl);
    const u = X(s, F3), near = 0.05, far = 96;
    const g = 1 / Math.tan(Math.atan(F.plane[1] / 1.004 / (2 * CAM_Z)) * c.zoom), gx = g * F.units[1] / F.units[0];
    const a = (far + near) / (near - far), b = 2 * far * near / (near - far);
    const row = (v, k) => [
      v[0] * k,
      v[1] * k,
      v[2] * k,
      -D(v, c.cam) * k
    ];
    const r0 = row(s, gx), r1 = row(u, g), vz = [
        -F3[0],
        -F3[1],
        -F3[2],
        D(F3, c.cam)
      ];
    const m = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      m[i * 4] = r0[i];
      m[i * 4 + 1] = r1[i];
      m[i * 4 + 2] = vz[i] * a + (i === 3 ? b : 0);
      m[i * 4 + 3] = -vz[i];
    }
    return m;
  }
  function blur(from, to, x, y) {
    into(to);
    use(Q.blur, {
      u_tex: from,
      u_dir: [
        x / to.w,
        y / to.h
      ]
    });
    quad();
  }
  function draw(t) {
    if (!frozen && t >= T_DROP - 0.05) {
      drawAscii(T.frozen, scene(T_DROP - 0.01), 0);
      frozen = true;
    }
    const c = scene(t), mvp = camera(c);
    if (c.plane > 0.005)
      drawAscii(T.ascii, c, c.shattered);
    into(T.scene);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (c.plane > 0.005) {
      use(Q.plane, {
        u_ascii_tex: T.ascii,
        u_mvp: mvp,
        u_plane: F.plane,
        u_orig: [
          ORIG_W,
          ORIG_H
        ],
        u_dome: smoother(6.5, 9.2, t),
        u_plane_alpha: c.plane,
        u_shattered: c.shattered,
        u_end_oval_mask: 0,
        u_px: [
          1 / (F.units[0] * 720),
          1 / (F.units[1] * 720)
        ]
      });
      gl.bindVertexArray(M.dome.vao);
      gl.drawElements(gl.TRIANGLES, M.dome.n, gl.UNSIGNED_SHORT, 0);
    }
    const shard = smooth(T_DROP - 0.005, T_DROP + 0.02, t);
    if (shard > 0.005) {
      use(Q.shard, {
        u_frozen_ascii: T.frozen,
        u_mvp: mvp,
        u_plane: F.plane,
        u_cam_pos: c.cam,
        u_shatter_t: c.sh,
        u_shard_alpha: shard,
        u_sub: c.sub
      });
      gl.bindVertexArray(M.shards.vao);
      gl.drawArrays(gl.TRIANGLES, 0, M.shards.n);
    }
    if (c.sh > 0.001) {
      gl.disable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
      use(Q.burst, {
        u_mvp: mvp,
        u_shatter_t: c.sh,
        u_sub: c.sub,
        u_ss: F.h / (F.units[1] * 720)
      });
      gl.bindVertexArray(M.burst.vao);
      gl.drawArrays(gl.POINTS, 0, M.burst.n);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    into(T.bloomA);
    use(Q.bloom, { u_tex: T.scene });
    quad();
    for (let i = 0; i < 2; i++) {
      blur(T.bloomA, T.bloomB, 1, 0);
      blur(T.bloomB, T.bloomA, 0, 1);
    }
    blur(T.bloomA, T.haloA, 1.6, 0);
    for (const k of [
        1.5,
        2.5
      ]) {
      blur(T.haloA, T.haloB, 0, k);
      blur(T.haloB, T.haloA, k, 0);
    }
    into(T.post);
    use(Q.post, {
      u_scene: T.scene,
      u_bloom: T.bloomA,
      u_halo: T.haloA,
      u_time: t,
      u_ca: c.ca,
      u_flash: c.flash,
      u_speed_blur: 0,
      u_cam_blur: c.blur,
      u_edge_glow: c.edge,
      u_flare: c.flare,
      u_halo_amt: 0.14,
      u_glitch: c.glitch,
      u_ascii_bridge: c.bridge,
      u_sub_sustain: c.subS,
      u_grid: F.cells,
      u_open: t >= T_DROP ? 1 : 0
    });
    quad();
    into(null);
    use(Q.final, {
      u_tex: T.post,
      u_px: [
        1 / canvas.width,
        1 / canvas.height
      ]
    });
    quad();
    drawHud(c);
    canvas.style.opacity = 1 - smooth(T_CROSS + 0.05, T_END, t);
  }
  let hudClean = true;
  function drawHud(c) {
    const g = hud.getContext('2d'), t = c.t, vis = smooth(3.15, 3.85, t) * (1 - smooth(T_DROP + 0.02, T_DROP + 0.2, t));
    if (!hudClean) {
      g.clearRect(0, 0, hud.width, hud.height);
      hudClean = true;
    }
    if (vis < 0.03)
      return;
    hudClean = false;
    const w = hud.width, h = hud.height, s = h / (F.units[1] * 720), z = clamp(CAM_Z / Math.max(c.cam[2], 0.8), 0.9, 1.45) * s;
    const jx = c.glitch > 0.05 ? sin(t * 97) * 14 * s * c.glitch : 0, jy = c.glitch > 0.05 ? cos(t * 83) * 10 * s * c.glitch : 0;
    const A = -13 * PI / 180, dx = c.yaw * 215 * z, dy = -c.pitch * 215 * z;
    const px = w / 2 + dx * cos(A) - dy * sin(A) + jx, py = h / 2 + dx * sin(A) + dy * cos(A) + jy, cx = w / 2 + jx * 0.4, cy = h / 2 + jy * 0.4;
    const ir = 142 * (0.76 + 0.24 * c.pupil) * z, ih = Math.max(14 * s, ir * clamp(c.lid * 1.12, 0.14, 1));
    const ow = 385 * z, oh = Math.max(24 * s, 218 * clamp(c.lid * 1.06, 0.18, 1) * z), err = t >= T_CRACK_1, a = vis * 0.84;
    const red = `rgba(242,34,68,${ a })`, grey = `rgba(205,200,228,${ a * 0.65 })`, text = err ? `rgba(255,95,118,${ a })` : `rgba(238,234,252,${ a })`, back = `rgba(5,2,12,${ a * 0.84 })`;
    const R = v => Math.round(v) + 0.5, L = (...p) => {
        g.beginPath();
        p.forEach(([x, y], i) => i ? g.lineTo(R(x), R(y)) : g.moveTo(R(x), R(y)));
        g.stroke();
      };
    g.lineWidth = 1;
    g.strokeStyle = `rgba(195,188,225,${ a * 0.24 })`;
    L([
      0,
      py
    ], [
      w,
      py
    ]);
    g.strokeStyle = `rgba(195,188,225,${ a * 0.18 })`;
    L([
      px,
      cy - oh - 48 * s
    ], [
      px,
      cy + oh + 48 * s
    ]);
    g.strokeStyle = grey;
    for (const sx of [
        -1,
        1
      ])
      for (const sy of [
          -1,
          1
        ])
        L([
          cx + sx * (ow - 24 * s),
          cy + sy * oh
        ], [
          cx + sx * ow,
          cy + sy * oh
        ], [
          cx + sx * ow,
          cy + sy * (oh - 24 * s)
        ]);
    g.strokeStyle = red;
    g.strokeRect(R(px - ir), R(py - ih), Math.round(ir * 2), Math.round(ih * 2));
    g.fillStyle = err ? `rgba(255,58,92,${ a })` : `rgba(155,245,235,${ a })`;
    g.beginPath();
    g.arc(px, py, 2.5 * s, 0, 2 * PI);
    g.fill();
    const occluded = c.lid < 0.18, stage = t >= T_CRACK_3 ? 3 : t >= T_CRACK_2 ? 2 : 1, pad = n => String(Math.trunc(n)).padStart(2, '0');
    const head = err ? `ERR // FRACTURE_0${ stage }` : occluded ? 'IRIS_LOCK // OCCLUDED' : `PUPIL: ${ c.pupil.toFixed(2) }  x:${ px | 0 } y:${ py | 0 }`;
    const foot = err ? `INTEGRITY: ${ pad((1 - c.crack) * 100) }%` : occluded ? `x: ${ px | 0 }  y: ${ py | 0 }` : `STRESS: ${ pad(clamp(c.panic) * 100) }%`;
    const label = (str, size, right, y, line, color) => {
      g.font = `bold ${ Math.max(10, Math.round(size * s)) }px Consolas,monospace`;
      const tw = g.measureText(str).width, th = size * s, x = right ? cx + ow - tw : cx - ow;
      g.fillStyle = back;
      g.fillRect(x - 6 * s, y - 4 * s, tw + 12 * s, th + 8 * s);
      if (line) {
        g.strokeStyle = line;
        g.strokeRect(R(x - 6 * s), R(y - 4 * s), Math.round(tw + 12 * s), Math.round(th + 8 * s));
      }
      g.fillStyle = color;
      g.textBaseline = 'middle';
      g.fillText(str, x, y + th / 2);
    };
    label(head, 17, true, cy - oh - 30 * s, err ? red : grey, text);
    label(foot, 15, false, cy + oh + 14 * s, null, err ? text : grey);
  }
  function setup() {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance'
    });
    if (!gl || gl.isContextLost())
      return false;
    half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    canvas.addEventListener('webglcontextlost', e => {
      if (e.target === canvas)
        retry();
    });
    const S = fs => program(SCREEN_VS, fs, ['in_pos']);
    Q = {
      calm: S(EYE_FS.replace(/vec4 ref1GlassFracture[\s\S]*?\n\}/, 'vec4 ref1GlassFracture(vec2 dp, float grow, float pupilR) { return vec4(0.0); }')),
      ascii: S(ASCII_FS),
      bloom: S(BLOOM_FS),
      blur: S(BLUR_FS),
      post: S(POST_FS),
      final: S(FINAL_FS),
      plane: program(PLANE_VS, PLANE_FS, ['in_pos'])
    };
    par = gl.getExtension('KHR_parallel_shader_compile');
    return true;
  }
  const compiled = set => !par || Object.values(set).every(q => gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR));
  let late = null;
  function compileLate() {
    late = {
      eye: program(SCREEN_VS, EYE_FS, ['in_pos']),
      solid: program(SCREEN_VS, SOLID_FS, ['in_pos']),
      shard: program(SHARD_VS, SHARD_FS, ['in_local'].concat(BIND.slice(1))),
      burst: program(BURST_VS, BURST_FS, BIND_BURST)
    };
  }
  function finishLate() {
    Object.values(late).forEach(check);
    Object.assign(Q, late);
    late = null;
    M.shards = mesh(buildShards(), [
      3,
      3,
      2,
      3,
      3,
      3,
      4
    ]);
    M.burst = mesh(buildBurst(), [
      3,
      3,
      3,
      4
    ]);
  }
  function start() {
    Object.values(Q).forEach(check);
    const [dv, di] = buildDome(36, 54);
    M = {
      quad: mesh(new Float32Array([
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        1,
        1
      ]), [2]),
      dome: mesh(dv, [2], di)
    };
    atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphAtlas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    tune();
    time = 0;
    compileLate();
  }
  function tune() {
    const px = new Uint8Array(4), from = performance.now();
    let ms = Infinity;
    quality = MIN_Q;
    layout();
    for (let i = 0; i < 4 && (i < 2 || performance.now() - from < 300); i++) {
      const t0 = performance.now();
      draw(1);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      if (i)
        ms = Math.min(ms, performance.now() - t0);
      if (ms < 6)
        break;
    }
    quality = ms < 3 ? 1.25 : clamp(MIN_Q * Math.sqrt(9 / ms), MIN_Q, 1.25);
    layout();
  }
  const HOLD = 7.6;
  let last = 0, slow = 0, held = 0, size = '', frames = 0, began = 0;
  function frame(now) {
    if (over)
      return;
    raf = requestAnimationFrame(frame);
    try {
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      began = began || now;
      if (active && frames % 15 === 0 && inMatch() || now - began > 8000 && frames < 16)
        return finish();
      frames++;
      const sz = innerWidth + 'x' + innerHeight + '@' + devicePixelRatio;
      slow = clamp(slow + (dt > 0.024 ? 1 : -1), 0, 30);
      if (sz !== size || slow >= 24 && quality > MIN_Q && time < 8) {
        if (size && sz === size)
          quality = Math.max(MIN_Q, quality * 0.75);
        if (size)
          layout();
        size = sz;
        slow = 0;
      }
      time += Math.min(dt, 0.25);
      if (late && time >= T_CLOSED && (compiled(late) || held > 10))
        finishLate();
      if (late && time > HOLD) {
        held += time - HOLD;
        time = HOLD;
      }
      if (time >= T_END)
        return finish();
      draw(time);
      if (!opened && time >= T_CLOSED)
        root.setAttribute('data-ext-intro', 'soon');
      if (time >= T_DROP) {
        open();
        btn.className = 'off';
      }
      if (time >= T_DROP + 0.6)
        release();
    } catch (e) {
      console.error(e);
      finish();
    }
  }
  let tries = 0;
  function retry() {
    if (over)
      return;
    cancelAnimationFrame(raf);
    clearInterval(wait);
    if (opened || ++tries > 4)
      return finish();
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    canvas = fresh;
    T = {};
    Q = M = F = atlas = late = gl = null;
    frozen = false;
    last = began = frames = slow = 0;
    size = '';
    wait = setTimeout(boot, 400);
  }
  function boot() {
    if (over)
      return;
    try {
      if (!setup())
        return retry();
      let waited = 0;
      wait = setInterval(() => {
        if (document.hidden)
          return;
        waited += 16;
        if (waited > 20000 || active && inMatch())
          return finish();
        if (!compiled(Q))
          return;
        clearInterval(wait);
        const at = Math.max(0, time);
        try {
          start();
          time = at;
          raf = requestAnimationFrame(frame);
        } catch (e) {
          console.error(e);
          retry();
        }
      }, 16);
    } catch (e) {
      console.error(e);
      retry();
    }
  }
  wait = setTimeout(boot, 0);
})());
