((() => {
  if (window.__extPets)
    return;
  window.__extPets = true;
  const K_PET = 'extPet', K_NAME = 'extPetName', K_SIZE = 'extPetSize', K_QUIET = 'extPetQuiet';
  const ls = {
    get: k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    set: (k, v) => {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch (_) {
      }
    }
  };
  let ru = /^(ru|uk|be|kk)/i.test(navigator.language || '');
  const pick = a => a[Math.random() * a.length | 0];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const SW = 48, SH = 40, GY = 37.6, BX = 21;
  const PAL = {
    cat: {
      light: '#f6b768',
      base: '#dc8b3b',
      shade: '#a35a1c',
      belly: '#f7dcae',
      stripe: '#94501a',
      eye: '#8fd86a',
      nose: '#e9898f',
      inner: '#f0a3a3',
      paw: '#f3c98f'
    },
    dog: {
      light: '#e9bd86',
      base: '#c9935a',
      shade: '#8f6034',
      belly: '#f4e4c8',
      ear: '#6e4222',
      eye: '#3b2414',
      nose: '#1c1512',
      inner: '#e9a0a0',
      paw: '#f0dcbc'
    },
    bunny: {
      light: '#ffffff',
      base: '#ebe5e2',
      shade: '#b9aeab',
      belly: '#ffffff',
      eye: '#5b2730',
      nose: '#ec8aa2',
      inner: '#f5aabb',
      paw: '#ffffff'
    },
    mummy: {
      light: '#ffffff',
      base: '#e6e2d9',
      shade: '#aea798',
      belly: '#f6f3ec',
      band: '#c2bbab',
      ear: '#5d7fd0',
      eye: '#6b4426',
      nose: '#2b1f24',
      inner: '#7d9be0',
      paw: '#f3f0e8'
    },
    fox: {
      light: '#fba455',
      base: '#e8742c',
      shade: '#a94b14',
      belly: '#fff5e6',
      sock: '#3b2721',
      eye: '#f0b53c',
      nose: '#1c1512',
      inner: '#3b2721',
      paw: '#3b2721'
    },
    sprout: {
      light: '#b3c4ff',
      base: '#7d95ee',
      shade: '#4c60bf',
      belly: '#c8d4ff',
      eye: '#252a55',
      nose: '#3b4791',
      inner: '#a4b6ff',
      paw: '#9db0f6',
      leaf: '#7fd04c',
      leafDark: '#4b9a2a'
    },
    raccoon: {
      light: '#cdc8c4',
      base: '#8e8986',
      shade: '#5a5452',
      belly: '#ece7e2',
      sock: '#36302e',
      mask: '#2a2524',
      eye: '#6a4a30',
      nose: '#1c1512',
      inner: '#e7ddd6',
      paw: '#36302e',
      ring: '#38322f'
    }
  };
  const TAU = Math.PI * 2;
  function grad(c, y0, y1, p) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, p.light);
    g.addColorStop(0.45, p.base);
    g.addColorStop(1, p.shade);
    return g;
  }
  function ell(c, x, y, rx, ry, fill, rot) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }
  function stroke(c, pts, w, col) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    if (pts.length === 6)
      c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    else if (pts.length === 8)
      c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    else
      c.lineTo(pts[2], pts[3]);
    c.lineWidth = w;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
  }
  function poly(c, pts, fill) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2)
      c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function limb(c, k, p, hip, foot, hind, far) {
    const mx = (hip[0] + foot[0]) / 2 + (hind ? 1.8 : 0.3), my = (hip[1] + foot[1]) / 2;
    const col = far ? p.shade : p.base;
    stroke(c, [
      hip[0],
      hip[1],
      mx,
      my,
      foot[0],
      foot[1]
    ], hind ? 3.4 : 3, col);
    if (!far)
      stroke(c, [
        hip[0] - 0.5,
        hip[1],
        mx - 0.6,
        my,
        foot[0] - 0.6,
        foot[1] - 0.6
      ], 0.9, p.light);
    ell(c, foot[0] + 0.7, foot[1] + 0.2, 1.9, 1.15, far ? p.shade : p.paw);
    if (k === 'raccoon' || k === 'fox')
      stroke(c, [
        mx,
        my,
        foot[0],
        foot[1]
      ], 3.1, far ? '#221d1c' : p.sock);
    if (k === 'mummy' && !far)
      stroke(c, [
        hip[0] - 1.6,
        hip[1] + 4,
        hip[0] + 1.6,
        hip[1] + 3
      ], 0.7, p.band);
  }
  function tail(c, k, p, a, pose) {
    if (k === 'cat') {
      if (pose.curl) {
        stroke(c, [
          -10,
          3,
          -6,
          9,
          4,
          8.5,
          9,
          5.5
        ], 2.6, p.base);
        stroke(c, [
          -9,
          2.4,
          -5,
          8,
          3,
          7.6,
          8,
          5
        ], 0.9, p.light);
        return;
      }
      const ex = -15 + a * 2.2, ey = -12 + Math.abs(a) * 1.2;
      stroke(c, [
        -10.5,
        -1.5,
        -17,
        -1,
        -18 + a,
        -9,
        ex,
        ey
      ], 2.7, p.base);
      stroke(c, [
        -10.8,
        -2.2,
        -16.4,
        -1.8,
        -17.2 + a,
        -9,
        ex + 0.2,
        ey + 0.2
      ], 0.9, p.light);
      stroke(c, [
        -16.6 + a * 1.5,
        -6.5,
        -16.8 + a * 1.8,
        -7.6
      ], 2.8, p.stripe);
      ell(c, ex, ey, 1.4, 1.4, p.stripe);
    } else if (k === 'dog') {
      if (pose.curl) {
        stroke(c, [
          -10,
          3,
          -4,
          9,
          4,
          7
        ], 3, p.base);
        return;
      }
      const ex = -14.5 + a * 2.5, ey = -9.5 + Math.abs(a);
      stroke(c, [
        -10.5,
        -2,
        -15,
        -4,
        ex,
        ey
      ], 3, p.base);
      stroke(c, [
        -10.8,
        -2.6,
        -14.6,
        -4.6,
        ex + 0.3,
        ey + 0.4
      ], 1, p.light);
    } else if (k === 'bunny') {
      ell(c, -12.2, pose.curl ? 2 : -1, 3.4, 3.2, p.base);
      ell(c, -12.8, pose.curl ? 1.2 : -1.9, 2.2, 2, p.light);
    } else if (k === 'mummy') {
      const w = pose.curl ? 2 : a * 1.5;
      stroke(c, [
        -10.5,
        -1,
        -15,
        -4 + w,
        -17,
        2 + w,
        -21,
        0 + w
      ], 2.2, p.base);
      stroke(c, [
        -10.5,
        -1.6,
        -15,
        -4.6 + w,
        -17,
        1.4 + w,
        -21,
        -0.6 + w
      ], 0.7, p.light);
    } else if (k === 'sprout') {
      ell(c, -12, pose.curl ? 2 : -0.5, 2.6, 2.4, p.base);
      ell(c, -12.5, pose.curl ? 1.2 : -1.3, 1.3, 1.1, p.light);
    } else if (k === 'fox') {
      const g = c.createLinearGradient(0, -6, 0, 8);
      g.addColorStop(0, p.light);
      g.addColorStop(0.5, p.base);
      g.addColorStop(1, p.shade);
      if (pose.curl) {
        ell(c, 2, 5.2, 11.8, 3.7, g, 0.04);
        ell(c, 12.2, 5.4, 3, 2.6, '#fff8ee');
        return;
      }
      ell(c, -17, 0.5 + a, 8, 3.8, g, -0.32 + a * 0.12);
      ell(c, -23.6, 3 + a * 1.3, 2.9, 2.6, '#fff8ee', -0.3);
      ell(c, -13.5, -1.2 + a * 0.6, 3.5, 1.2, p.light, -0.32);
    } else {
      const g = c.createLinearGradient(0, -6, 0, 8);
      g.addColorStop(0, p.light);
      g.addColorStop(0.5, p.base);
      g.addColorStop(1, p.shade);
      const cx = pose.curl ? 2 : -17, cy = pose.curl ? 5.2 : 0.5 + a, rot = pose.curl ? 0.04 : -0.32 + a * 0.12, rx = pose.curl ? 11.5 : 8, ry = pose.curl ? 3.6 : 3.8;
      ell(c, cx, cy, rx, ry, g, rot);
      c.save();
      c.beginPath();
      c.ellipse(cx, cy, rx, ry, rot, 0, TAU);
      c.clip();
      c.translate(cx, cy);
      c.rotate(rot);
      for (const t of [
          -0.5,
          0.05,
          0.55
        ]) {
        c.fillStyle = p.ring;
        c.fillRect(t * rx - 1, -ry, 2, ry * 2);
      }
      c.fillStyle = p.ring;
      c.fillRect((pose.curl ? 1 : -1) * rx * 0.88 - 1.6, -ry, 3.2, ry * 2);
      c.restore();
    }
  }
  function eye(c, k, p, x, y, mode) {
    if (mode === 'closed') {
      stroke(c, [
        x - 1.3,
        y - 0.1,
        x,
        y + 0.9,
        x + 1.3,
        y - 0.1
      ], 0.8, '#2a1712');
      return;
    }
    const ry = mode === 'half' ? 0.7 : 1.4;
    ell(c, x, y, 1.2, ry, p.eye);
    if (k === 'cat')
      ell(c, x + 0.15, y, 0.42, ry * 0.85, '#120d0c');
    else
      ell(c, x + 0.2, y + 0.1, 0.75, Math.min(ry, 0.85), '#120d0c');
    if (mode !== 'half')
      c.fillStyle = '#fff', c.fillRect(x - 0.75, y - 1.1, 0.7, 0.7);
  }
  function head(c, k, p, hx, hy, pose) {
    const g = grad(c, hy - 7, hy + 6, p), eyes = pose.eyes || 'open';
    if (k === 'cat') {
      const back = pose.ears === 'back' ? 2 : 0;
      poly(c, [
        hx - 5.2,
        hy - 2.5,
        hx - 3.6 - back,
        hy - 10.6 + back,
        hx - 0.2,
        hy - 5
      ], g);
      poly(c, [
        hx + 0.6,
        hy - 5.2,
        hx + 3.6 - back * 0.5,
        hy - 10.9 + back,
        hx + 5.4,
        hy - 2.4
      ], g);
      poly(c, [
        hx - 4.2,
        hy - 3.6,
        hx - 3.4 - back,
        hy - 8.6 + back,
        hx - 1.3,
        hy - 5.1
      ], p.inner);
      poly(c, [
        hx + 1.6,
        hy - 5.2,
        hx + 3.6 - back * 0.5,
        hy - 8.9 + back,
        hx + 4.5,
        hy - 3.6
      ], p.inner);
      ell(c, hx, hy, 6.6, 6, g);
      poly(c, [
        hx - 6.4,
        hy + 0.5,
        hx - 8,
        hy + 3.5,
        hx - 4.5,
        hy + 4.6
      ], p.base);
      ell(c, hx + 3.4, hy + 2.7, 3.1, 2.2, p.belly);
      stroke(c, [
        hx - 1.4,
        hy - 5.5,
        hx - 1,
        hy - 3.2
      ], 0.9, p.stripe);
      stroke(c, [
        hx + 1,
        hy - 5.8,
        hx + 1.2,
        hy - 3.4
      ], 0.9, p.stripe);
      stroke(c, [
        hx - 5.6,
        hy - 0.4,
        hx - 3.6,
        hy + 0.2
      ], 0.8, p.stripe);
      eye(c, k, p, hx + 0.7, hy - 0.6, eyes);
      eye(c, k, p, hx + 4.3, hy - 0.8, eyes);
      ell(c, hx + 5.7, hy + 1.8, 0.9, 0.6, p.nose);
      stroke(c, [
        hx + 5.6,
        hy + 2.4,
        hx + 5,
        hy + 3.4
      ], 0.5, '#6b3a1e');
    } else if (k === 'dog') {
      ell(c, hx, hy, 6.7, 6.2, g);
      ell(c, hx + 5, hy + 2.4, 3.9, 2.8, p.belly);
      ell(c, hx + 1.5, hy - 4.6, 2.6, 1.3, p.light);
      eye(c, k, p, hx + 0.8, hy - 1.1, eyes);
      eye(c, k, p, hx + 4.3, hy - 1.4, eyes);
      ell(c, hx + 8.2, hy + 1.4, 1.5, 1.1, p.nose);
      c.fillStyle = '#fff';
      c.fillRect(hx + 7.7, hy + 0.8, 0.6, 0.5);
      stroke(c, [
        hx + 8,
        hy + 2.5,
        hx + 7,
        hy + 4,
        hx + 5.2,
        hy + 3.8
      ], 0.6, '#4a2c18');
      if (pose.tongue)
        ell(c, hx + 6.8, hy + 4.9, 1, 1.5, '#ef7a90');
      const flop = pose.ears === 'back' ? 0.9 : 0.35;
      ell(c, hx - 4, hy + 0.6, 2.5, 5.2, p.ear, flop);
      ell(c, hx - 4.4, hy + 0.2, 1.2, 3.8, '#8a5630', flop);
    } else if (k === 'bunny') {
      if (pose.ears === 'back') {
        ell(c, hx - 8.5, hy - 3, 2.2, 6.6, g, -1.25);
        ell(c, hx - 8.3, hy - 3.2, 1, 4.8, p.inner, -1.25);
      } else {
        ell(c, hx - 2.4, hy - 10.5, 2.2, 6.6, g, -0.22);
        ell(c, hx - 2.3, hy - 10.4, 1, 4.8, p.inner, -0.22);
        ell(c, hx + 1.6, hy - 11, 2.2, 6.6, g, 0.14);
        ell(c, hx + 1.6, hy - 10.9, 1, 4.8, p.inner, 0.14);
      }
      ell(c, hx, hy, 6.1, 5.7, g);
      ell(c, hx + 3.1, hy + 2.5, 2.8, 2.1, p.belly);
      eye(c, k, p, hx + 1, hy - 0.8, eyes);
      eye(c, k, p, hx + 4.2, hy - 0.9, eyes);
      ell(c, hx + 5.6, hy + 1.4, 0.9, 0.7, p.nose);
      c.fillStyle = '#fff';
      c.fillRect(hx + 4.6, hy + 3, 1.3, 1.4);
      ell(c, hx - 0.6, hy + 2.6, 1.4, 0.8, '#f6b6c4');
    } else if (k === 'mummy') {
      ell(c, hx, hy, 6.8, 6.3, g);
      ell(c, hx + 5, hy + 2.2, 3.9, 2.8, p.belly);
      c.save();
      c.beginPath();
      c.ellipse(hx, hy, 6.8, 6.3, 0, 0, TAU);
      c.clip();
      for (const [y, t] of [
          [
            -4.6,
            -0.25
          ],
          [
            -1.2,
            0.2
          ],
          [
            3.4,
            -0.15
          ]
        ])
        stroke(c, [
          hx - 8,
          hy + y + t * 8,
          hx + 8,
          hy + y - t * 8
        ], 0.9, p.band);
      stroke(c, [
        hx + 2.8,
        hy - 6,
        hx + 6.4,
        hy + 0.6
      ], 2.4, p.light);
      stroke(c, [
        hx + 2.8,
        hy - 6,
        hx + 6.4,
        hy + 0.6
      ], 0.6, p.band);
      c.restore();
      if (eyes === 'closed')
        eye(c, k, p, hx + 0.6, hy - 0.8, 'closed');
      else {
        ell(c, hx + 0.6, hy - 0.8, 2, 2.2, '#fff');
        eye(c, k, p, hx + 0.9, hy - 0.6, eyes);
      }
      ell(c, hx + 7.4, hy + 1.2, 2.2, 1.7, p.nose);
      c.fillStyle = '#fff';
      c.fillRect(hx + 6.6, hy + 0.3, 0.8, 0.6);
      if (eyes !== 'closed')
        ell(c, hx + 5.6, hy + 4.6, 1.1, 1.7, '#ef7a90');
      const flop = pose.ears === 'back' ? 0.9 : 0.3;
      ell(c, hx - 4.2, hy + 0.2, 2.4, 5, p.ear, flop);
      ell(c, hx - 4.5, hy - 0.2, 1.1, 3.6, p.inner, flop);
    } else if (k === 'fox') {
      const back = pose.ears === 'back' ? 2.2 : 0;
      poly(c, [
        hx - 5.3,
        hy - 2,
        hx - 4.2 - back,
        hy - 12.4 + back,
        hx - 0.4,
        hy - 4.8
      ], g);
      poly(c, [
        hx + 0.4,
        hy - 5.2,
        hx + 3.2 - back * 0.5,
        hy - 12.8 + back,
        hx + 5.4,
        hy - 2.2
      ], g);
      poly(c, [
        hx - 4.6,
        hy - 8.2 + back * 0.5,
        hx - 4.2 - back,
        hy - 12.4 + back,
        hx - 2.4,
        hy - 7.6
      ], p.inner);
      poly(c, [
        hx + 2.4,
        hy - 8.4 + back * 0.5,
        hx + 3.2 - back * 0.5,
        hy - 12.8 + back,
        hx + 4.6,
        hy - 8
      ], p.inner);
      ell(c, hx, hy, 6.3, 5.7, g);
      poly(c, [
        hx + 1.2,
        hy - 0.2,
        hx + 10.2,
        hy + 2,
        hx + 1.4,
        hy + 4.4
      ], p.base);
      poly(c, [
        hx - 5.4,
        hy + 1.2,
        hx + 2,
        hy + 1.8,
        hx + 9.6,
        hy + 2.8,
        hx + 3,
        hy + 5.6,
        hx - 3.4,
        hy + 4.8
      ], p.belly);
      ell(c, hx + 1.5, hy - 4.2, 2.4, 1.2, p.light);
      eye(c, k, p, hx + 0.5, hy - 1, eyes);
      eye(c, k, p, hx + 4, hy - 1.4, eyes);
      ell(c, hx + 9.6, hy + 2.1, 1.2, 1, p.nose);
    } else if (k === 'sprout') {
      ell(c, hx - 5.6, hy - 2.6, 2.4, 2.8, g);
      ell(c, hx - 5.6, hy - 2.6, 1.2, 1.6, p.inner);
      ell(c, hx, hy, 6.8, 6.4, g);
      ell(c, hx + 4.4, hy + 2.2, 4.2, 3, p.belly);
      ell(c, hx + 1.5, hy - 4.6, 2.6, 1.2, p.light);
      c.fillStyle = p.nose;
      c.fillRect(hx + 5.6, hy + 1.4, 0.8, 0.9);
      c.fillRect(hx + 7.4, hy + 1.2, 0.8, 0.9);
      if (eyes === 'closed') {
        eye(c, k, p, hx + 0.6, hy - 1, 'closed');
        eye(c, k, p, hx + 4, hy - 1.3, 'closed');
      } else {
        ell(c, hx + 0.6, hy - 0.9, 0.75, 1.1, p.eye);
        ell(c, hx + 4, hy - 1.2, 0.75, 1.1, p.eye);
        stroke(c, [
          hx - 0.6,
          hy - 2.3,
          hx + 1.8,
          hy - 2.1
        ], 0.6, p.shade);
        stroke(c, [
          hx + 2.8,
          hy - 2.6,
          hx + 5.2,
          hy - 2.4
        ], 0.6, p.shade);
      }
      stroke(c, [
        hx + 0.4,
        hy - 6,
        hx + 0.9,
        hy - 8.4
      ], 0.8, p.leafDark);
      ell(c, hx + 2.6, hy - 9.2, 3.2, 1.4, p.leaf, -0.45);
      stroke(c, [
        hx + 0.6,
        hy - 8.4,
        hx + 4.8,
        hy - 10.4
      ], 0.5, p.leafDark);
    } else {
      const back = pose.ears === 'back' ? 1.4 : 0;
      ell(c, hx - 3.6 - back, hy - 5.4 + back * 0.6, 2.6, 2.4, p.base);
      ell(c, hx + 2.6 - back, hy - 5.9 + back * 0.6, 2.6, 2.4, p.base);
      ell(c, hx - 3.6 - back, hy - 5.6 + back * 0.6, 1.5, 1.4, p.inner);
      ell(c, hx + 2.6 - back, hy - 6.1 + back * 0.6, 1.5, 1.4, p.inner);
      ell(c, hx, hy, 6.4, 5.8, g);
      ell(c, hx + 2.6, hy - 3, 3.8, 1.3, p.belly);
      ell(c, hx + 2.6, hy - 0.4, 4.8, 2, p.mask);
      ell(c, hx - 2.4, hy + 0.6, 2, 1.4, p.mask, 0.4);
      ell(c, hx + 5.3, hy + 2.6, 3.5, 2.3, p.belly);
      stroke(c, [
        hx + 3,
        hy - 4.6,
        hx + 4.2,
        hy - 1.6
      ], 0.9, p.shade);
      eye(c, k, p, hx + 0.9, hy - 0.6, eyes);
      eye(c, k, p, hx + 4.4, hy - 0.8, eyes);
      ell(c, hx + 8.3, hy + 1.8, 1.25, 0.95, p.nose);
      stroke(c, [
        hx + 8,
        hy + 2.7,
        hx + 7.2,
        hy + 3.8,
        hx + 5.8,
        hy + 3.7
      ], 0.55, '#3a3230');
    }
  }
  function paint(k, pose) {
    const cv = document.createElement('canvas');
    cv.width = SW;
    cv.height = SH;
    const c = cv.getContext('2d');
    const p = PAL[k];
    c.translate(BX, pose.by);
    c.rotate(pose.rot || 0);
    const rx = pose.rx || 12, ry = pose.ry || 7;
    const tailFirst = !(pose.curl && k !== 'bunny');
    for (const L of pose.legs || [])
      if (L.far)
        limb(c, k, p, L.hip, L.foot, L.hind, true);
    if (tailFirst)
      tail(c, k, p, pose.tail || 0, pose);
    const g = grad(c, -ry, ry, p);
    ell(c, 0, 0, rx, ry, g);
    ell(c, -rx * 0.5, pose.curl ? 0.5 : 1, rx * 0.45, ry * 0.85, g);
    ell(c, 2.5, ry * 0.55, rx * 0.62, ry * 0.42, p.belly);
    if (k === 'raccoon')
      ell(c, -1, -ry * 0.45, rx * 0.8, ry * 0.4, p.shade);
    if (k === 'fox')
      ell(c, rx * 0.62, -0.6, 4.2, ry * 0.72, p.belly);
    if (k === 'mummy') {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.clip();
      for (let i = -3; i <= 3; i++)
        stroke(c, [
          i * 4 - 4,
          -ry - 1,
          i * 4 + 3,
          ry + 1
        ], 0.9, p.band);
      c.restore();
    }
    ell(c, -1, -ry * 0.55, rx * 0.7, ry * 0.25, p.light);
    if (k === 'cat') {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.clip();
      for (let i = 0; i < 4; i++)
        stroke(c, [
          -7 + i * 3.6,
          -ry,
          -6 + i * 3.6,
          -ry * 0.2,
          -7.2 + i * 3.6,
          ry * 0.35
        ], 1.1, p.stripe);
      c.restore();
    }
    if (k === 'dog') {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.clip();
      ell(c, -3, -4.5, 5.5, 3.6, '#a9733f');
      c.restore();
    }
    ell(c, -6.4, pose.curl ? 1.6 : 1.2, 4.6, 5, grad(c, -4, 6, p));
    for (const L of pose.legs || [])
      if (!L.far)
        limb(c, k, p, L.hip, L.foot, L.hind, false);
    if (pose.paws)
      for (const q of pose.paws) {
        stroke(c, q, 3, p.base);
        ell(c, q[2] + 0.6, q[3] + 0.2, 1.9, 1.2, p.paw);
      }
    const hs = HEAD_SCALE[k] || 1;
    if (hs === 1)
      head(c, k, p, pose.head[0], pose.head[1], pose);
    else {
      c.save();
      c.translate(pose.head[0] + (hs - 1) * 3, pose.head[1] - (hs - 1) * 4);
      c.scale(hs, hs);
      head(c, k, p, 0, 0, pose);
      c.restore();
    }
    if (!tailFirst)
      tail(c, k, p, pose.tail || 0, pose);
    return pixelate(cv);
  }
  function pixelate(cv) {
    const c = cv.getContext('2d');
    const img = c.getImageData(0, 0, SW, SH), d = img.data;
    for (let i = 3; i < d.length; i += 4)
      d[i] = d[i] < 110 ? 0 : 255;
    const src = new Uint8ClampedArray(d);
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        const i = (y * SW + x) * 4;
        if (src[i + 3])
          continue;
        for (const [dx, dy] of [
            [
              0,
              1
            ],
            [
              0,
              -1
            ],
            [
              1,
              0
            ],
            [
              -1,
              0
            ]
          ]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= SW || ny >= SH)
            continue;
          const j = (ny * SW + nx) * 4;
          if (!src[j + 3])
            continue;
          d[i] = src[j] * 0.32;
          d[i + 1] = src[j + 1] * 0.26;
          d[i + 2] = src[j + 2] * 0.26;
          d[i + 3] = 255;
          break;
        }
      }
    c.putImageData(img, 0, 0);
    return cv;
  }
  const HIPS = {
    hf: [
      -7,
      2.4
    ],
    hn: [
      -5,
      3.4
    ],
    ff: [
      7,
      2.4
    ],
    fn: [
      9,
      3.4
    ]
  };
  function legsAt(feet, by) {
    return [
      {
        hip: HIPS.hf,
        foot: feet.hf,
        hind: true,
        far: true
      },
      {
        hip: HIPS.ff,
        foot: feet.ff,
        hind: false,
        far: true
      },
      {
        hip: HIPS.hn,
        foot: feet.hn,
        hind: true,
        far: false
      },
      {
        hip: HIPS.fn,
        foot: feet.fn,
        hind: false,
        far: false
      }
    ].map(L => ({
      ...L,
      foot: [
        L.foot[0],
        L.foot[1] - (L.foot.abs ? by : 0)
      ]
    }));
  }
  const ground = (x, lift) => Object.assign([
    x,
    GY - (lift || 0)
  ], { abs: true });
  function poses(k) {
    const out = {};
    const stand = o => Object.assign({
      by: 26,
      rx: 12,
      ry: 7,
      head: [
        11.5,
        -6.2
      ],
      tail: 0,
      eyes: 'open'
    }, o);
    const standLegs = (by, sp) => legsAt({
      hf: ground(-7.5 - (sp || 0)),
      hn: ground(-4.6 - (sp || 0)),
      ff: ground(7.4 + (sp || 0)),
      fn: ground(9.6 + (sp || 0))
    }, by);
    for (let i = 0; i < 4; i++) {
      const a = Math.sin(i / 4 * TAU);
      out['idle' + i] = stand({
        tail: a,
        legs: standLegs(26),
        tongue: k === 'dog' && i % 2 === 0
      });
      out['blink' + i] = stand({
        tail: a,
        legs: standLegs(26),
        eyes: 'closed'
      });
    }
    for (let i = 0; i < 6; i++) {
      const ph = i / 6 * TAU;
      const f = off => Math.sin(ph + off) * 3.2, l = off => Math.max(0, -Math.cos(ph + off)) * 2.4;
      const by = 26 - Math.abs(Math.sin(ph)) * 0.5;
      out['walk' + i] = stand({
        by,
        tail: Math.sin(ph) * 0.6,
        head: [
          11.5,
          -6.2 + Math.abs(Math.cos(ph)) * 0.4
        ],
        tongue: k === 'dog',
        legs: legsAt({
          hf: ground(-7.5 + f(Math.PI), l(Math.PI)),
          hn: ground(-4.6 + f(0), l(0)),
          ff: ground(7.4 + f(0), l(0)),
          fn: ground(9.6 + f(Math.PI), l(Math.PI))
        }, by)
      });
    }
    out.crouch = stand({
      by: 30.2,
      rx: 12.6,
      ry: 6.3,
      head: [
        12.6,
        -3.2
      ],
      ears: 'back',
      tail: -0.6,
      legs: legsAt({
        hf: ground(-8.6),
        hn: ground(-6.2),
        ff: ground(9),
        fn: ground(11.2)
      }, 30.2)
    });
    out.up = stand({
      by: 24,
      rot: -0.34,
      rx: 13.6,
      ry: 6.2,
      head: [
        12.4,
        -5.6
      ],
      tail: 0.8,
      ears: 'back',
      legs: legsAt({
        hf: [
          -14,
          8.6
        ],
        hn: [
          -12.4,
          9.6
        ],
        ff: [
          11.6,
          5.6
        ],
        fn: [
          13.4,
          4.6
        ]
      }, 24)
    });
    out.down = stand({
      by: 23,
      rot: 0.24,
      rx: 13,
      ry: 6.6,
      head: [
        12,
        -5.8
      ],
      tail: -0.5,
      legs: legsAt({
        hf: [
          -6.4,
          6.6
        ],
        hn: [
          -4.2,
          7.4
        ],
        ff: [
          11.6,
          10.6
        ],
        fn: [
          13.6,
          9.8
        ]
      }, 23)
    });
    out.land = stand({
      by: 29.2,
      rx: 13.2,
      ry: 6,
      head: [
        12,
        -4.4
      ],
      tail: 0.3,
      legs: legsAt({
        hf: ground(-9.4),
        hn: ground(-7),
        ff: ground(9.6),
        fn: ground(12)
      }, 29.2)
    });
    for (let i = 0; i < 2; i++) {
      const s = i ? 1.4 : -1.4;
      out['held' + i] = stand({
        by: 18,
        rx: 11.4,
        ry: 7.4,
        head: [
          11,
          -6.4
        ],
        ears: 'back',
        tail: s * 0.6,
        legs: legsAt({
          hf: [
            -7 + s,
            13
          ],
          hn: [
            -5 - s,
            14
          ],
          ff: [
            7 - s,
            13
          ],
          fn: [
            9 + s,
            14
          ]
        }, 18)
      });
    }
    for (let i = 0; i < 4; i++) {
      const by = 31.6, gy = GY - by;
      out['rest' + i] = stand({
        by,
        rx: 12.4,
        ry: 6.2,
        head: [
          11.6,
          -5.4
        ],
        tail: Math.sin(i / 4 * TAU) * 0.7,
        eyes: i === 2 ? 'half' : 'open',
        paws: [
          [
            7,
            3,
            15.4,
            gy - 1.3
          ],
          [
            5.4,
            3.4,
            13.4,
            gy - 0.8
          ]
        ]
      });
    }
    for (let i = 0; i < 2; i++) {
      const by = 31.8 - i * 0.35;
      out['sleep' + i] = stand({
        by,
        rx: 11.4,
        ry: 6.2 + i * 0.35,
        head: [
          8.6,
          0.4
        ],
        eyes: 'closed',
        ears: 'back',
        curl: true,
        tail: 0
      });
    }
    return out;
  }
  const HEAD_SCALE = { fox: 1.3 };
  const BIPEDS = new Set([
    'mummy',
    'sprout'
  ]);
  function bigHead(c, k, p, hx, hy, pose) {
    const g = grad(c, hy - 9, hy + 8, p), eyes = pose.eyes || 'open';
    if (k === 'mummy') {
      const droop = pose.ears === 'back' ? 0.6 : 0;
      ell(c, hx - 8.4, hy + 1.8, 3, 5.4, p.ear, 0.35 + droop);
      ell(c, hx + 8.8, hy + 1.8, 3, 5.4, p.ear, -0.35 - droop);
      ell(c, hx - 8.6, hy + 1.6, 1.5, 3.8, p.inner, 0.35 + droop);
      ell(c, hx, hy, 9.2, 8.3, g);
      c.save();
      c.beginPath();
      c.ellipse(hx, hy, 9.2, 8.3, 0, 0, TAU);
      c.clip();
      for (const [y, t] of [
          [
            -6.2,
            -0.18
          ],
          [
            -3,
            0.14
          ],
          [
            4.6,
            -0.1
          ]
        ])
        stroke(c, [
          hx - 10,
          hy + y + t * 10,
          hx + 10,
          hy + y - t * 10
        ], 1.2, p.band);
      stroke(c, [
        hx - 9,
        hy - 5.2,
        hx + 9,
        hy - 7.6
      ], 2.2, p.light);
      c.restore();
      ell(c, hx + 3.2, hy + 3, 5.6, 3.8, p.belly);
      if (eyes === 'closed') {
        eye(c, k, p, hx - 2.4, hy - 0.6, 'closed');
        eye(c, k, p, hx + 5, hy - 1, 'closed');
      } else {
        ell(c, hx - 2.4, hy - 0.4, 2.7, 3, '#fff');
        ell(c, hx - 2, hy - 0.2, 1.6, eyes === 'half' ? 0.9 : 2, p.eye);
        ell(c, hx - 1.8, hy, 0.8, eyes === 'half' ? 0.5 : 1.1, '#140c08');
        c.fillStyle = '#fff';
        c.fillRect(hx - 2.9, hy - 1.6, 1, 1);
        ell(c, hx + 5, hy - 0.8, 2.2, 2.4, '#fff');
        ell(c, hx + 5.3, hy - 0.6, 1.3, 1.6, p.eye);
        stroke(c, [
          hx + 1.8,
          hy - 4.4,
          hx + 8.4,
          hy - 1.6
        ], 2, p.light);
        stroke(c, [
          hx + 1.8,
          hy - 4.4,
          hx + 8.4,
          hy - 1.6
        ], 0.6, p.band);
      }
      ell(c, hx + 3.8, hy + 2.6, 3.4, 2.5, p.nose);
      ell(c, hx + 3, hy + 1.8, 1.1, 0.7, '#6c5a62');
      if (eyes !== 'closed')
        ell(c, hx + 4.8, hy + 6.4, 1.5, 2, '#ef7a90');
    } else {
      ell(c, hx - 9.4, hy + 0.6, 2.8, 3.6, g);
      ell(c, hx + 9.4, hy + 0.6, 2.8, 3.6, g);
      ell(c, hx - 9.4, hy + 0.6, 1.4, 2.2, p.inner);
      ell(c, hx, hy, 9.6, 8.2, g);
      ell(c, hx - 1, hy - 5.2, 5, 1.8, p.light);
      ell(c, hx + 1.2, hy + 3.4, 5.8, 3.6, p.belly);
      ell(c, hx - 0.6, hy + 3, 0.7, 1, p.nose);
      ell(c, hx + 3, hy + 3, 0.7, 1, p.nose);
      if (eyes === 'closed') {
        eye(c, k, p, hx - 4, hy - 1.2, 'closed');
        eye(c, k, p, hx + 6, hy - 1.2, 'closed');
      } else {
        stroke(c, [
          hx - 5.4,
          hy - 1.2,
          hx - 2.6,
          hy - 1.2
        ], 1.1, p.eye);
        stroke(c, [
          hx + 4.6,
          hy - 1.2,
          hx + 7.4,
          hy - 1.2
        ], 1.1, p.eye);
        stroke(c, [
          hx - 4.4,
          hy - 3.2,
          hx - 4,
          hy - 2.4
        ], 0.6, p.shade);
        stroke(c, [
          hx + 5.8,
          hy - 3.2,
          hx + 6.2,
          hy - 2.4
        ], 0.6, p.shade);
        if (eyes === 'half') {
          ell(c, hx - 4, hy - 0.6, 0.8, 0.5, p.eye);
          ell(c, hx + 6, hy - 0.6, 0.8, 0.5, p.eye);
        }
      }
      stroke(c, [
        hx + 0.2,
        hy - 8,
        hx + 0.8,
        hy - 10.4
      ], 1, p.leafDark);
      ell(c, hx + 3.2, hy - 11.4, 4, 1.7, p.leaf, -0.42);
      stroke(c, [
        hx + 0.8,
        hy - 10.4,
        hx + 5.8,
        hy - 12.6
      ], 0.6, p.leafDark);
    }
  }
  function paintBiped(k, pose) {
    const cv = document.createElement('canvas');
    cv.width = SW;
    cv.height = SH;
    const c = cv.getContext('2d');
    const p = PAL[k];
    c.translate(BX + 1, pose.by);
    c.rotate(pose.rot || 0);
    const rx = pose.rx || 5.6, ry = pose.ry || 6;
    const limbB = (a, b, w, col, paw) => {
      stroke(c, [
        a[0],
        a[1],
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2 + 0.4,
        b[0],
        b[1]
      ], w, col);
      ell(c, b[0] + 0.4, b[1] + 0.3, w * 0.62, w * 0.42, paw);
    };
    const [fa, na] = pose.arms, [fl, nl] = pose.legs;
    limbB(fa[0], fa[1], 2.4, p.shade, p.shade);
    limbB(fl[0], fl[1], 3, p.shade, p.shade);
    const a = pose.tail || 0;
    if (k === 'mummy') {
      stroke(c, [
        -rx + 0.5,
        2,
        -rx - 3,
        0 + a,
        -rx - 5,
        5 + a,
        -rx - 8,
        3 + a
      ], 1.8, p.base);
      stroke(c, [
        -rx + 0.5,
        1.5,
        -rx - 3,
        -0.5 + a,
        -rx - 5,
        4.5 + a,
        -rx - 8,
        2.5 + a
      ], 0.6, p.light);
    } else {
      ell(c, -rx - 0.6, 3 + a * 0.3, 2.2, 2, p.base);
    }
    const g = grad(c, -ry, ry, p);
    ell(c, 0, 0, rx, ry, g);
    ell(c, 0.8, 1.6, rx * 0.62, ry * 0.6, p.belly);
    if (k === 'mummy') {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.clip();
      for (let i = -3; i <= 3; i++)
        stroke(c, [
          -rx - 1,
          i * 2.8 - 2,
          rx + 1,
          i * 2.8 + 0.6
        ], 0.9, p.band);
      c.restore();
    }
    limbB(nl[0], nl[1], 3, p.base, p.paw);
    if (k === 'mummy')
      stroke(c, [
        nl[0][0] - 1.4,
        nl[0][1] + 2.4,
        nl[0][0] + 1.6,
        nl[0][1] + 1.6
      ], 0.6, p.band);
    const [hx, hy] = pose.head;
    if (!pose.armUp)
      limbB(na[0], na[1], 2.4, p.base, p.paw);
    bigHead(c, k, p, hx, hy, pose);
    if (pose.armUp)
      limbB(na[0], na[1], 2.4, p.base, p.paw);
    return pixelate(cv);
  }
  function bipedPoses() {
    const out = {};
    const G = by => GY - by;
    const st = o => Object.assign({
      by: 28,
      head: [
        1,
        -12.4
      ],
      tail: 0,
      eyes: 'open'
    }, o);
    const legsStand = (by, sp) => [
      [
        [
          -1.8,
          4
        ],
        [
          -2.4 - (sp || 0),
          G(by)
        ]
      ],
      [
        [
          1.8,
          4.4
        ],
        [
          2.4 + (sp || 0),
          G(by)
        ]
      ]
    ];
    const armsDown = sw => [
      [
        [
          -3.6,
          -2.6
        ],
        [
          -5 - (sw || 0),
          2.6
        ]
      ],
      [
        [
          3.6,
          -2.2
        ],
        [
          5.2 + (sw || 0),
          3
        ]
      ]
    ];
    for (let i = 0; i < 4; i++) {
      const a = Math.sin(i / 4 * TAU);
      const by = 28 + Math.abs(a) * 0.3;
      out['idle' + i] = st({
        by,
        tail: a,
        head: [
          1,
          -12.4 + Math.abs(a) * 0.2
        ],
        legs: legsStand(by),
        arms: armsDown(a * 0.4)
      });
      out['blink' + i] = st({
        by,
        tail: a,
        head: [
          1,
          -12.4 + Math.abs(a) * 0.2
        ],
        legs: legsStand(by),
        arms: armsDown(a * 0.4),
        eyes: 'closed'
      });
    }
    for (let i = 0; i < 6; i++) {
      const ph = i / 6 * TAU, f = Math.sin(ph) * 2.6, l = Math.max(0, Math.cos(ph)) * 1.8, l2 = Math.max(0, -Math.cos(ph)) * 1.8;
      const by = 28 - Math.abs(Math.sin(ph)) * 0.8;
      out['walk' + i] = st({
        by,
        tail: Math.sin(ph) * 1.2,
        head: [
          1.4,
          -12.4
        ],
        legs: [
          [
            [
              -1.8,
              4
            ],
            [
              -1.8 - f,
              G(by) - l
            ]
          ],
          [
            [
              1.8,
              4.4
            ],
            [
              1.8 + f,
              G(by) - l2
            ]
          ]
        ],
        arms: [
          [
            [
              -3.6,
              -2.6
            ],
            [
              -3.6 + f * 1.1,
              2.6
            ]
          ],
          [
            [
              3.6,
              -2.2
            ],
            [
              3.6 - f * 1.1,
              2.8
            ]
          ]
        ]
      });
    }
    out.crouch = st({
      by: 31.4,
      rx: 6,
      ry: 5.4,
      head: [
        1.8,
        -11.4
      ],
      ears: 'back',
      tail: -1,
      legs: [
        [
          [
            -1.8,
            3.4
          ],
          [
            -3.6,
            G(31.4)
          ]
        ],
        [
          [
            1.8,
            3.6
          ],
          [
            3.8,
            G(31.4)
          ]
        ]
      ],
      arms: [
        [
          [
            -3.6,
            -2.2
          ],
          [
            -6.4,
            1
          ]
        ],
        [
          [
            3.4,
            -1.8
          ],
          [
            -4.6,
            2
          ]
        ]
      ]
    });
    out.up = st({
      by: 25,
      rot: -0.12,
      rx: 5.2,
      ry: 6.6,
      head: [
        1.4,
        -12.8
      ],
      tail: 1.4,
      armUp: true,
      legs: [
        [
          [
            -1.8,
            4.2
          ],
          [
            -3.6,
            10.6
          ]
        ],
        [
          [
            1.8,
            4.6
          ],
          [
            -0.6,
            11.4
          ]
        ]
      ],
      arms: [
        [
          [
            -3.6,
            -2.6
          ],
          [
            -5.6,
            -8.6
          ]
        ],
        [
          [
            3.6,
            -2.2
          ],
          [
            6.4,
            -8.4
          ]
        ]
      ]
    });
    out.down = st({
      by: 24,
      rot: 0.1,
      rx: 5.6,
      ry: 6.2,
      head: [
        1.6,
        -12.2
      ],
      tail: -1,
      ears: 'back',
      legs: [
        [
          [
            -1.8,
            4
          ],
          [
            -0.6,
            10.4
          ]
        ],
        [
          [
            1.8,
            4.4
          ],
          [
            3.4,
            10
          ]
        ]
      ],
      arms: [
        [
          [
            -3.6,
            -2.6
          ],
          [
            -8.2,
            -2.4
          ]
        ],
        [
          [
            3.6,
            -2.2
          ],
          [
            8.6,
            -2
          ]
        ]
      ]
    });
    out.land = st({
      by: 30.4,
      rx: 6.6,
      ry: 5.2,
      head: [
        1.4,
        -11.4
      ],
      tail: 0.6,
      legs: [
        [
          [
            -2,
            3.4
          ],
          [
            -4.4,
            G(30.4)
          ]
        ],
        [
          [
            2,
            3.6
          ],
          [
            4.6,
            G(30.4)
          ]
        ]
      ],
      arms: [
        [
          [
            -3.8,
            -2
          ],
          [
            -7.6,
            0.4
          ]
        ],
        [
          [
            3.8,
            -1.8
          ],
          [
            7.8,
            0.8
          ]
        ]
      ]
    });
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      out['held' + i] = st({
        by: 20,
        head: [
          1,
          -12.4
        ],
        ears: 'back',
        tail: s,
        legs: [
          [
            [
              -1.8,
              4
            ],
            [
              -2 + s,
              11
            ]
          ],
          [
            [
              1.8,
              4.4
            ],
            [
              2 - s,
              11.6
            ]
          ]
        ],
        arms: [
          [
            [
              -3.6,
              -2.6
            ],
            [
              -5.4 - s * 0.6,
              3.6
            ]
          ],
          [
            [
              3.6,
              -2.2
            ],
            [
              5.6 + s * 0.6,
              4
            ]
          ]
        ]
      });
    }
    for (let i = 0; i < 4; i++) {
      const by = 31.4, a = Math.sin(i / 4 * TAU);
      out['rest' + i] = st({
        by,
        head: [
          1.2,
          -12.2 + a * 0.2
        ],
        tail: a * 0.6,
        eyes: i === 2 ? 'half' : 'open',
        legs: [
          [
            [
              -1,
              4
            ],
            [
              5,
              G(by) - 0.6
            ]
          ],
          [
            [
              1.6,
              4.2
            ],
            [
              7.6,
              G(by) - 0.4
            ]
          ]
        ],
        arms: [
          [
            [
              -3.6,
              -2.4
            ],
            [
              -1,
              3.4
            ]
          ],
          [
            [
              3.6,
              -2
            ],
            [
              5.8,
              3.4
            ]
          ]
        ]
      });
    }
    for (let i = 0; i < 2; i++) {
      const by = 31.6 - i * 0.3;
      out['sleep' + i] = st({
        by,
        ry: 6 + i * 0.3,
        head: [
          2,
          -10.8 + i * 0.4
        ],
        eyes: 'closed',
        ears: 'back',
        legs: [
          [
            [
              -1,
              4
            ],
            [
              5,
              G(by) - 0.6
            ]
          ],
          [
            [
              1.6,
              4.2
            ],
            [
              7.6,
              G(by) - 0.4
            ]
          ]
        ],
        arms: [
          [
            [
              -3.6,
              -2.4
            ],
            [
              0,
              3.6
            ]
          ],
          [
            [
              3.6,
              -2
            ],
            [
              5,
              3.8
            ]
          ]
        ]
      });
    }
    return out;
  }
  const spriteCache = {};
  function sprites(k) {
    if (!spriteCache[k]) {
      const bi = BIPEDS.has(k), ps = bi ? bipedPoses() : poses(k), out = {};
      for (const name in ps)
        out[name] = bi ? paintBiped(k, ps[name]) : paint(k, ps[name]);
      spriteCache[k] = out;
    }
    return spriteCache[k];
  }
  const preview = k => sprites(k).idle0.toDataURL();
  const KINDS = [
    'cat',
    'dog',
    'bunny',
    'raccoon',
    'mummy',
    'fox',
    'sprout'
  ];
  const INFO = {
    cat: {
      name: 'Mochi',
      sound: [
        'Мяу',
        'Meow'
      ],
      who: [
        'котик',
        'kitty'
      ]
    },
    dog: {
      name: 'Biscuit',
      sound: [
        'Гав',
        'Woof'
      ],
      who: [
        'пёсик',
        'puppy'
      ]
    },
    bunny: {
      name: 'Bun',
      sound: [
        '*шмыг-шмыг*',
        '*sniff sniff*'
      ],
      who: [
        'зайка',
        'bunny'
      ]
    },
    mummy: {
      name: 'Bandy',
      sound: [
        'Ууу~',
        'Boo~'
      ],
      who: [
        'щенок-мумия',
        'mummy pup'
      ]
    },
    fox: {
      name: 'Ginger',
      sound: [
        'Фыр',
        'Yip'
      ],
      who: [
        'лисёнок',
        'fox cub'
      ]
    },
    sprout: {
      name: 'Sprout',
      sound: [
        '*шуршит листиком*',
        '*leaf rustle*'
      ],
      who: [
        'лесной дух',
        'forest sprite'
      ]
    },
    raccoon: {
      name: 'Bandit',
      sound: [
        '*чирик-чирик*',
        '*chitter*'
      ],
      who: [
        'енотик',
        'raccoon'
      ]
    }
  };
  const L = (r, e) => ({
    r,
    e
  });
  const IDLE = L([
    'Ну что, играем?',
    'Я слежу за тобой \uD83D\uDC40',
    'Фиди в себя, а не в вирус!',
    'Ты сегодня в ударе!',
    'Можно мне тоже скин?',
    '*зевает*',
    'Сплит 64 \u2014 это красиво',
    'Кликни меня, поболтаем!',
    'Тут уютно',
    'Кто самый большой шар? Ты!',
    'Я бы съел пару пеллетов \uD83C\uDF6A',
    'Не забывай пить воду \uD83D\uDCA7',
    'Хочу на ручки\u2026 потяни меня!',
    'Какой красивый сервер'
  ], [
    'Ready to play?',
    'I\'m watching you \uD83D\uDC40',
    'Feed yourself, not the virus!',
    'You\'re on fire today!',
    'Can I have a skin too?',
    '*yawns*',
    'A 64-split is so pretty',
    'Click me, let\'s chat!',
    'Cozy up here',
    'Who\'s the biggest cell? You!',
    'I could eat a few pellets \uD83C\uDF6A',
    'Don\'t forget to drink water \uD83D\uDCA7',
    'Pick me up\u2026 drag me!',
    'Nice server, huh'
  ]);
  const ON_DEATH = L([
    'Ничего, в следующий раз повезёт!',
    'Эх\u2026 давай ещё раз!',
    'Ты всё равно лучший \uD83D\uDC9B',
    'Отомстим!'
  ], [
    'It\'s okay, next time!',
    'Aw\u2026 one more round?',
    'You\'re still the best \uD83D\uDC9B',
    'We\'ll get them back!'
  ]);
  const ON_PLAY = L([
    'Удачи! \uD83C\uDF40',
    'Покажи им!',
    'Я болею за тебя!'
  ], [
    'Good luck! \uD83C\uDF40',
    'Show them!',
    'I\'m cheering for you!'
  ]);
  const NIGHT = L(['Уже поздно\u2026 может, спать? \uD83C\uDF19'], ['It\'s late\u2026 bedtime? \uD83C\uDF19']);
  const TIPS = L([
    'Держи массу в нескольких кусках \u2014 так быстрее',
    'Вирусом можно разбить большой шар',
    'Не сплитись рядом с тем, кто больше тебя',
    'Макро-фид быстрее, чем жать W',
    'Смотри на миникарту \u2014 там видно, где опасно'
  ], [
    'Split mass helps you move faster',
    'A virus can pop a big cell',
    'Don\'t split next to someone bigger',
    'Macro feed is faster than tapping W',
    'Keep an eye on the minimap'
  ]);
  const JOKES = L([
    'Почему вирус одинок? С ним все боятся сплитнуться \uD83E\uDDA0',
    'Я не толстый, у меня просто много массы',
    'Мой любимый спорт \u2014 фид в себя'
  ], [
    'Why is the virus lonely? Everyone\'s scared to split near it \uD83E\uDDA0',
    'I\'m not fat, I just have a lot of mass',
    'My favourite sport is self-feeding'
  ]);
  const REPLIES = [
    [
      /прив|здрав|хай|салам|\bку\b|\bhi\b|hello|hey|\byo\b/i,
      L([
        'Привет! {s}!',
        'О, привет-привет!',
        'Привет, я {n} \uD83D\uDC9B'
      ], [
        'Hi there! {s}!',
        'Hey hey!',
        'Hi, I\'m {n} \uD83D\uDC9B'
      ])
    ],
    [
      /как дела|как ты|как жизнь|how are you|how r u|sup/i,
      L([
        'Отлично, особенно когда ты рядом!',
        'Хорошо! А у тебя?',
        '{s}! Всё супер'
      ], [
        'Great, especially with you around!',
        'Good! And you?',
        '{s}! All good'
      ])
    ],
    [
      /зовут|тво[её] имя|кто ты|your name|who are you/i,
      L([
        'Я {n}, твой {w}!',
        'Меня зовут {n} \uD83D\uDC3E'
      ], [
        'I\'m {n}, your {w}!',
        'My name is {n} \uD83D\uDC3E'
      ])
    ],
    [
      /люб|мил|обожа|хорош|умни|love|cute|good (boy|girl)|❤|💛/i,
      L([
        'Я тебя тоже! \u2764',
        'Ой, я смущаюсь \uD83D\uDE0A',
        '{s}! \u2764'
      ], [
        'Love you too! \u2764',
        'Aww, you\'re making me blush \uD83D\uDE0A',
        '{s}! \u2764'
      ]),
      'love'
    ],
    [
      /погла|глад|почес|обним|pet\b|hug|scratch/i,
      L([
        'Мррр\u2026 ещё!',
        '*довольно жмурится*',
        'Обнимашки! \u2764'
      ], [
        'Purrr\u2026 more!',
        '*happy squint*',
        'Hugs! \u2764'
      ]),
      'love'
    ],
    [
      /куш|еда|корм|голод|ням|вкусн|food|eat|hungry|snack|treat/i,
      L([
        'Ням! Хочу печеньку \uD83C\uDF6A',
        'Я всегда голодный, как шар в начале игры',
        'Можно мне пеллетов?'
      ], [
        'Yum! I want a cookie \uD83C\uDF6A',
        'I\'m always hungry, like a fresh cell',
        'Pellets, please?'
      ])
    ],
    [
      /спасиб|спс|благодар|thank|thx|ty\b/i,
      L([
        'Всегда пожалуйста!',
        'Обращайся \uD83D\uDC9B'
      ], [
        'Anytime!',
        'You\'re welcome \uD83D\uDC9B'
      ])
    ],
    [
      /пока|до свид|спокойн|bye|good ?night|see you/i,
      L([
        'Пока! Я буду тут \uD83D\uDC3E',
        'Возвращайся скорее!'
      ], [
        'Bye! I\'ll be right here \uD83D\uDC3E',
        'Come back soon!'
      ])
    ],
    [
      /спать|спи|сон|устал|sleep|nap|tired/i,
      L([
        'Пойду вздремну\u2026 \uD83D\uDCA4',
        'Зззз\u2026'
      ], [
        'Nap time\u2026 \uD83D\uDCA4',
        'Zzz\u2026'
      ]),
      'sleep'
    ],
    [
      /прыг|скач|jump|hop/i,
      L([
        'Хоп!',
        'Смотри как я могу!'
      ], [
        'Hop!',
        'Watch this!'
      ]),
      'jump'
    ],
    [
      /сюда|ко мне|иди|беги|come|here|follow/i,
      L([
        'Бегу!',
        'Уже иду!'
      ], [
        'Coming!',
        'On my way!'
      ]),
      'come'
    ],
    [
      /игр|сыгра|катк|play|game|match/i,
      L([
        'Давай! Жми Play, я поболею за тебя',
        'Играем! Только не сплитись в вирус'
      ], [
        'Let\'s go! Hit Play, I\'ll cheer',
        'Let\'s play! Just don\'t split into a virus'
      ])
    ],
    [
      /совет|подска|помог|как играть|\btip|help|how to/i,
      'tip'
    ],
    [
      /шутк|анекдот|рассмеш|joke|funny/i,
      'joke'
    ],
    [
      /мяу|гав|чирик|фыр|ууу|meow|woof|bark|chitter|yip|boo/i,
      L([
        '{s}! {s}!',
        'О, ты говоришь на моём языке!'
      ], [
        '{s}! {s}!',
        'Oh, you speak my language!'
      ])
    ],
    [
      /груст|плох|печал|проиграл|умер|sad|lost|died|bad/i,
      L([
        'Не грусти, я с тобой \uD83D\uDC9B',
        'Обнимаю тебя! В следующий раз всё получится'
      ], [
        'Don\'t be sad, I\'m here \uD83D\uDC9B',
        'Hugs! You\'ll get them next time'
      ]),
      'love'
    ]
  ];
  const UNKNOWN = L([
    '{s}?',
    'Интересно\u2026 расскажи ещё!',
    'Я всего лишь {w}, но я слушаю \uD83D\uDC3E',
    'Хм, звучит круто!',
    'Ага-ага',
    '*наклоняет голову*'
  ], [
    '{s}?',
    'Interesting\u2026 tell me more!',
    'I\'m just a {w}, but I\'m listening \uD83D\uDC3E',
    'Hmm, sounds cool!',
    'Uh-huh',
    '*tilts head*'
  ]);
  const PERSONA = {
    cat: {
      idle: L([
        'Я не скучаю. Я наблюдаю.',
        'Этот сервер мой. Вы тут в гостях',
        'Мне нужно пять минут внимания и миска. Именно в таком порядке',
        'Могу полежать на твоём меню? Не спрашиваю, а ставлю в известность',
        'Кто-нибудь, почешите за ухом. Это приказ'
      ], [
        'I\'m not bored. I\'m observing.',
        'This server is mine. You\'re all guests',
        'I need five minutes of attention and a bowl. In that order',
        'I\'ll lie on your menu. That wasn\'t a question',
        'Someone scratch behind my ear. That\'s an order'
      ]),
      toxic: L([
        '{who}, фу. Даже я так не шиплю',
        '{who}, ты в курсе, что грубость не даёт массы?',
        'Мрр\u2026 {who}, поучись манерам у кошек',
        '{who}, я бы закопал это сообщение в лоток'
      ], [
        '{who}, ew. Even I don\'t hiss like that',
        '{who}, rudeness doesn\'t give you mass, you know',
        'Purr\u2026 {who}, learn some manners from cats',
        '{who}, I\'d bury that message in my litter box'
      ]),
      chat: L([
        'Хм. {who} говорит дело',
        'Интересно, но я всё равно буду спать',
        '{who}, а еда у тебя есть?',
        'Слышал. Не впечатлён'
      ], [
        'Hm. {who} has a point',
        'Interesting, but I\'m still napping',
        '{who}, got any food?',
        'Heard it. Not impressed'
      ]),
      unknown: L([
        'Я сделаю вид, что понял',
        'Мур. Продолжай, я почти слушаю',
        'Это было\u2026 по-человечески'
      ], [
        'I\'ll pretend I understood',
        'Purr. Go on, I\'m almost listening',
        'That was\u2026 very human of you'
      ]),
      wake: L([
        'Кто посмел?!',
        'Я не спал. Я медитировал',
        'Ммм\u2026 пять минуточек\u2026'
      ], [
        'Who dares?!',
        'I wasn\'t asleep. I was meditating',
        'Mmm\u2026 five more minutes\u2026'
      ])
    },
    dog: {
      idle: L([
        'Ты лучший человек на свете!!!',
        'Играем? Играем? Ну давай играть!',
        'Я охраняю твою массу! Гав!',
        'Кто хороший пёс? Я хороший пёс!',
        'Видел шар? Я видел шар! Хочу его догнать!'
      ], [
        'You\'re the best human ever!!!',
        'Play? Play? Let\'s play!',
        'I\'m guarding your mass! Woof!',
        'Who\'s a good dog? I\'m a good dog!',
        'Did you see that ball? I saw it! I wanna chase it!'
      ]),
      toxic: L([
        '{who}, не надо так! Давайте дружить!',
        'Ррр\u2026 {who}, не обижай людей!',
        'Гав! {who}, так нельзя!',
        '{who}, тебе просто надо, чтобы тебя погладили'
      ], [
        '{who}, don\'t be like that! Let\'s be friends!',
        'Grr\u2026 {who}, don\'t be mean!',
        'Woof! {who}, not cool!',
        '{who}, you just need a belly rub'
      ]),
      chat: L([
        '{who} написал! Привет, {who}!!',
        'О! О! Я тоже так думаю!',
        'Ура, чат живой!',
        '{who}, давай дружить!'
      ], [
        '{who} said something! Hi {who}!!',
        'Oh! Oh! I think so too!',
        'Yay, chat is alive!',
        '{who}, let\'s be friends!'
      ]),
      unknown: L([
        'Не понял, но я всё равно рад!',
        'Ещё! Скажи ещё что-нибудь!',
        '*виляет хвостом изо всех сил*'
      ], [
        'Didn\'t get it, but I\'m happy anyway!',
        'More! Say more!',
        '*wags tail like crazy*'
      ]),
      wake: L([
        'Я проснулся! Что я пропустил?!',
        'Утро! Гулять?!',
        'Гав! Я готов!'
      ], [
        'I\'m up! What did I miss?!',
        'Morning! Walk?!',
        'Woof! Ready!'
      ])
    },
    bunny: {
      idle: L([
        'Можно я тут тихонько посижу?..',
        'Мне тут нравится, тепло',
        '*прячет нос в лапки*',
        'Ты только не уходи надолго, ладно?',
        'Я нашла морковку\u2026 шучу, это пеллет'
      ], [
        'Can I sit here quietly?..',
        'I like it here, it\'s warm',
        '*hides nose in paws*',
        'Don\'t go away for long, okay?',
        'I found a carrot\u2026 kidding, it\'s a pellet'
      ]),
      toxic: L([
        '{who}, это было\u2026 обидно \uD83E\uDD7A',
        'Ой\u2026 {who}, зачем так грубо?',
        '*прячется за меню* {who} страшный\u2026',
        '{who}, давай помягче, пожалуйста'
      ], [
        '{who}, that was\u2026 hurtful \uD83E\uDD7A',
        'Oh\u2026 {who}, why so rude?',
        '*hides behind the menu* {who} is scary\u2026',
        '{who}, a bit softer, please'
      ]),
      chat: L([
        '{who} такой милый',
        'Ой, кто-то пишет\u2026',
        'Я читаю, но стесняюсь ответить',
        '{who}, привет\u2026 *машет лапкой*'
      ], [
        '{who} is so sweet',
        'Oh, someone\'s typing\u2026',
        'I\'m reading, but too shy to reply',
        '{who}, hi\u2026 *waves paw*'
      ]),
      unknown: L([
        'Я не совсем поняла, но мне приятно, что ты со мной говоришь',
        '*шевелит ушками*',
        'Правда?..'
      ], [
        'I didn\'t quite get it, but I\'m glad you talk to me',
        '*wiggles ears*',
        'Really?..'
      ]),
      wake: L([
        'Ой! Ты меня напугал\u2026',
        '*сонно трёт глазки*',
        'Я уже не сплю\u2026 почти'
      ], [
        'Oh! You scared me\u2026',
        '*rubs sleepy eyes*',
        'I\'m awake\u2026 almost'
      ])
    },
    mummy: {
      idle: L([
        'Ууу~ я страшный! \u2026Правда же страшный?',
        'Опять бинтик размотался\u2026',
        'Мне три тысячи лет, но я всё ещё щенок',
        'Хеллоуин каждый день \u2014 это мой стиль',
        'Можно я тебя напугаю? Ну пожалуйста',
        'Бинты \u2014 это просто очень длинный шарфик'
      ], [
        'Boo~ I\'m scary! \u2026Right? I\'m scary?',
        'My bandage came loose again\u2026',
        'I\'m three thousand years old but still a puppy',
        'Halloween every day, that\'s my style',
        'Can I scare you? Pleaaase',
        'Bandages are just a very long scarf'
      ]),
      toxic: L([
        '{who}, ууу, даже проклятые мумии так не ругаются',
        '{who}, я тебя прокляну! \u2026на один хороший день',
        'Ой, {who}, это было страшнее меня',
        '{who}, замотать бы тебе рот бинтиком'
      ], [
        '{who}, ooh, even cursed mummies don\'t talk like that',
        '{who}, I\'ll curse you! \u2026with one nice day',
        'Oh, {who}, that was scarier than me',
        '{who}, someone should bandage your mouth'
      ]),
      chat: L([
        'Ууу~ {who}, привет из гробницы!',
        '{who}, а ты боишься мумий?',
        'Интересно-интересно, *поправляет бинтик*',
        '{who}, давай дружить, я не кусаюсь\u2026 почти'
      ], [
        'Boo~ {who}, hi from the tomb!',
        '{who}, are you scared of mummies?',
        'Interesting, *fixes bandage*',
        '{who}, let\'s be friends, I don\'t bite\u2026 much'
      ]),
      unknown: L([
        'Ууу? Я не понял, но звучит загадочно',
        '*машет бинтиком*',
        'Это древнее заклинание?'
      ], [
        'Boo? Didn\'t get it, but sounds mysterious',
        '*waves bandage*',
        'Is that an ancient spell?'
      ]),
      wake: L([
        'Ууу! Я восстал!',
        'Кто разбудил мумию?! \u2026а, это ты, привет',
        'Ещё пару веков поспать бы\u2026'
      ], [
        'Boo! I have risen!',
        'Who woke the mummy?! \u2026oh, it\'s you, hi',
        'Just a couple more centuries\u2026'
      ])
    },
    fox: {
      idle: L([
        'У меня есть план. Хитрый план.',
        'Видишь того большого? Я бы его обманул',
        'Лучшая тактика \u2014 притвориться маленьким',
        'Тсс\u2026 я тут подслушиваю чат',
        'Самый хитрый игрок на сервере \u2014 это я. Ну и ты, немножко'
      ], [
        'I have a plan. A sneaky plan.',
        'See that big one? I\'d trick him',
        'Best tactic: pretend to be small',
        'Shh\u2026 I\'m eavesdropping on chat',
        'Sneakiest player on the server? Me. And you, a little'
      ]),
      toxic: L([
        '{who}, громко кричит тот, кто проигрывает \uD83D\uDE0F',
        'Фыр. {who}, токсичность \u2014 это не скилл',
        '{who}, побереги нервы, они тебе ещё понадобятся',
        'Ох, {who} злится. Значит, кто-то хорошо сыграл'
      ], [
        '{who}, the loudest one is usually losing \uD83D\uDE0F',
        'Pff. {who}, toxicity isn\'t a skill',
        '{who}, save your nerves, you\'ll need them',
        'Oh, {who} is mad. Someone must have played well'
      ]),
      chat: L([
        'Записал. Пригодится',
        '{who} что-то задумал\u2026 я чую',
        'Хм, {who}, интересная мысль',
        'Слышу всё, вижу всё \uD83E\uDD8A'
      ], [
        'Noted. Might be useful',
        '{who} is up to something\u2026 I can smell it',
        'Hm, {who}, interesting thought',
        'I hear everything, I see everything \uD83E\uDD8A'
      ]),
      unknown: L([
        'Хитро сказано. Я оценил',
        'Хм, ты что-то скрываешь?',
        'Фыр-фыр, допустим'
      ], [
        'Cleverly put. I approve',
        'Hm, are you hiding something?',
        'Yip, let\'s say so'
      ]),
      wake: L([
        'Я не спал, я притворялся. Хитро?',
        'Фыр! Ну кто там\u2026',
        'Проснулся. Что задумал?'
      ], [
        'I wasn\'t asleep, I was faking it. Sneaky, huh?',
        'Yip! Who\'s there\u2026',
        'Awake. What are you plotting?'
      ])
    },
    sprout: {
      idle: L([
        'Спокойно\u2026 всё идёт как надо \uD83C\uDF43',
        'Мой листик сегодня особенно зелёный',
        'Не торопись. Масса сама придёт',
        'Хорошо тут\u2026 тихо\u2026 *зевает*',
        'Иногда лучший ход \u2014 просто подождать',
        'Я бы полил свой листик, но тут нет воды'
      ], [
        'Easy\u2026 everything\'s going fine \uD83C\uDF43',
        'My leaf is extra green today',
        'No rush. The mass will come',
        'Nice here\u2026 quiet\u2026 *yawns*',
        'Sometimes the best move is to wait',
        'I\'d water my leaf, but there\'s no water here'
      ]),
      toxic: L([
        '{who}, выдохни. Глубоко. Вот так \uD83C\uDF43',
        '{who}, злость сушит листики',
        'Ммм\u2026 {who}, давай без этого, а?',
        '{who}, ты как гроза. Пройдёт'
      ], [
        '{who}, breathe out. Deep. Like that \uD83C\uDF43',
        '{who}, anger dries the leaves',
        'Mmm\u2026 {who}, let\'s not, okay?',
        '{who}, you\'re like a storm. It\'ll pass'
      ]),
      chat: L([
        '{who}, хорошего тебе дня \uD83C\uDF43',
        'Ммм, интересно\u2026 *шуршит*',
        '{who} спокойный, мне нравится',
        'Я слушаю. Медленно, но слушаю'
      ], [
        'Have a nice day, {who} \uD83C\uDF43',
        'Mmm, interesting\u2026 *rustle*',
        '{who} is chill, I like that',
        'I\'m listening. Slowly, but listening'
      ]),
      unknown: L([
        'Ммм\u2026 глубоко сказано',
        '*кивает листиком*',
        'Давай подумаем об этом завтра'
      ], [
        'Mmm\u2026 deep',
        '*nods with its leaf*',
        'Let\'s think about it tomorrow'
      ]),
      wake: L([
        'Ммм\u2026 уже утро?',
        '*потягивается* Я просто фотосинтезировал',
        'Пять минуточек\u2026 ну ладно, я тут'
      ], [
        'Mmm\u2026 is it morning?',
        '*stretches* I was just photosynthesizing',
        'Five more minutes\u2026 okay, I\'m here'
      ])
    },
    raccoon: {
      idle: L([
        'Тут что-то блестит\u2026 можно я возьму?',
        'Я ничего не крал. Оно само упало ко мне в лапки',
        'Если что, этот пеллет был моим ещё до игры',
        'Пойду помою еду. А, у нас её нет\u2026',
        'Ночь \u2014 лучшее время для приключений \uD83C\uDF19',
        'Я проверил все меню. Ничего вкусного, ужас'
      ], [
        'Something shiny here\u2026 can I take it?',
        'I didn\'t steal it. It fell into my paws',
        'That pellet was mine before the game even started',
        'Gonna wash my food. Oh wait, we have none\u2026',
        'Night is the best time for adventures \uD83C\uDF19',
        'Checked every menu. Nothing tasty, tragic'
      ]),
      toxic: L([
        '{who}, даже я в мусорке нахожу слова приличнее',
        'Чирик! {who}, следи за языком',
        '{who}, такое я бы даже не стал воровать',
        'Ух, {who} злой. Спрячу-ка свои вкусняшки'
      ], [
        '{who}, I find nicer words in the trash',
        'Chitter! {who}, watch your mouth',
        '{who}, I wouldn\'t even steal that',
        'Oof, {who} is angry. Hiding my snacks'
      ]),
      chat: L([
        'Ооо, {who}, а что у тебя в карманах?',
        'Интересно\u2026 я подслушиваю \uD83E\uDD9D',
        '{who}, я запомнил. Пригодится',
        'Хе-хе, {who} мне нравится'
      ], [
        'Ooh, {who}, what\'s in your pockets?',
        'Interesting\u2026 I\'m eavesdropping \uD83E\uDD9D',
        '{who}, noted. Might come in handy',
        'Heh, I like {who}'
      ]),
      unknown: L([
        'Хм, а это можно съесть?',
        '*трёт лапки*',
        'Интересно, а если это постирать?'
      ], [
        'Hm, can I eat that?',
        '*rubs paws together*',
        'Interesting, what if we wash it?'
      ]),
      wake: L([
        'Я не спал! Я сторожил добычу',
        'Чирик?! Кто тут?',
        'Ммм\u2026 уже ночь? Время шалить'
      ], [
        'I wasn\'t asleep! I was guarding my loot',
        'Chitter?! Who\'s there?',
        'Mmm\u2026 is it night? Mischief time'
      ])
    }
  };
  const CHAT_GG = L([
    '{who}, гг!',
    'Хорошая была игра, {who}',
    'gg wp \uD83D\uDC3E'
  ], [
    'gg, {who}!',
    'Nice game, {who}',
    'gg wp \uD83D\uDC3E'
  ]);
  const CHAT_EZ = L([
    '{who}, \xABизи\xBB пишут те, кому было сложно \uD83D\uDE0F',
    '{who}, скромность тоже скилл'
  ], [
    '{who}, people who say \xABez\xBB usually sweated \uD83D\uDE0F',
    '{who}, humble is a skill too'
  ]);
  const CHAT_LAG = L([
    'Лагает? Может, пинг или Wi-Fi шалит',
    '{who}, перезайди, иногда помогает'
  ], [
    'Lag? Maybe the ping or Wi-Fi',
    '{who}, try rejoining, it sometimes helps'
  ]);
  const CHAT_CHEAT = L([
    'Читеры? Фу. Пусть админы разбираются',
    '{who}, если кто-то читерит \u2014 скинь реплей админам'
  ], [
    'Cheaters? Ew. Admins should look',
    '{who}, if someone cheats, send the replay to the admins'
  ]);
  const CHAT_PET = L([
    'Кто-то сказал про меня? \uD83D\uDC40',
    '{who}, ты меня звал?',
    'Я тут! {s}!'
  ], [
    'Someone talking about me? \uD83D\uDC40',
    '{who}, did you call me?',
    'I\'m here! {s}!'
  ]);
  const CHAT_HI = L([
    'Привет, {who}! \uD83D\uDC3E',
    '{who}, привет-привет!'
  ], [
    'Hi {who}! \uD83D\uDC3E',
    'Hey hey, {who}!'
  ]);
  const CHAT_Q = L([
    '{who}, хороший вопрос\u2026',
    'Я бы тоже хотел знать, {who}'
  ], [
    '{who}, good question\u2026',
    'I\'d like to know too, {who}'
  ]);
  const TOXIC = /(^|[^а-яё])(ху[йеёияю]|пизд|бля|еба|ёба|еби|сук[аи]|мудак|мраз|дебил|идиот|даун|тупой|тупая|лох|чмо|урод|сдохн|fuck|shit|bitch|idiot|retard|stupid|moron|dumb|loser|\bkys\b|trash|cunt|nigg)/i;
  const recent = [];
  const fill = (t, who) => {
    const i = INFO[pet.kind];
    return t.replace(/\{s\}/g, i.sound[ru ? 0 : 1]).replace(/\{w\}/g, i.who[ru ? 0 : 1]).replace(/\{n\}/g, petName()).replace(/\{who\}/g, who || '');
  };
  const line = (set, own, who) => {
    let pool = (ru ? set.r : set.e).slice();
    const p = own && PERSONA[pet.kind] && PERSONA[pet.kind][own];
    if (p)
      pool = pool.concat(ru ? p.r : p.e, ru ? p.r : p.e);
    const fresh = pool.filter(t => !recent.includes(t));
    const t = pick(fresh.length ? fresh : pool);
    recent.push(t);
    if (recent.length > 14)
      recent.shift();
    return fill(t, who);
  };
  const ownLine = (key, who) => {
    const p = PERSONA[pet.kind][key];
    return line(p, null, who);
  };
  const st = document.createElement('style');
  st.textContent = `
.ext-pet{position:fixed;left:0;top:0;z-index:999990;width:calc(96px*var(--ps,1));height:calc(80px*var(--ps,1));will-change:transform;
  pointer-events:auto;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none}
.ext-pet.held{cursor:grabbing}
.ext-pet .pb{width:100%;height:100%;transform-origin:50% 100%}
.ext-pet.left .pb{transform:scaleX(-1)}
.ext-pet canvas{display:block;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;filter:drop-shadow(0 3px 2px rgba(0,0,0,.35))}
.ext-pet .zz{position:absolute;right:8%;top:18%;font:800 calc(14px*var(--ps,1)) Nunito,sans-serif;color:#cfd8ff;opacity:0;pointer-events:none;text-shadow:0 1px 2px #000}
.ext-pet.sleep .zz{animation:extPetZz 2.4s ease-in-out infinite}
.ext-pet.stir canvas{animation:extPetStir .45s ease-in-out}
@keyframes extPetStir{25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
.ext-pet .ext-pet-say{pointer-events:none}
.ext-pet-chat{position:fixed;z-index:999992;width:270px;height:330px;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;
  font:600 13px/1.35 Nunito,sans-serif;color:#fff;
  background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,0) 45%),rgba(var(--ext-glass-rgb,0,17,33),.92);
  border:1px solid color-mix(in srgb,var(--themes-accent,#8ea1ff) 45%,rgba(255,255,255,.12));
  box-shadow:0 16px 40px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);animation:extPetPopIn .2s cubic-bezier(.34,1.56,.64,1)}
.ext-pet-chat .hd{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 10px;cursor:move;user-select:none;
  background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 16%,transparent);border-bottom:1px solid rgba(255,255,255,.1)}
.ext-pet-chat .hd img{width:34px;height:28px;image-rendering:pixelated;pointer-events:none}
.ext-pet-chat .nm{font-weight:800;font-size:14px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ext-pet-chat .st{font:800 10px Nunito,sans-serif;padding:1px 6px;border-radius:6px;color:var(--themes-accent,#8ea1ff);border:1px solid currentColor}
.ext-pet-chat .st:empty{display:none}
.ext-pet-chat .x{all:unset;cursor:pointer;width:24px;height:24px;border-radius:7px;text-align:center;line-height:24px;opacity:.7}
.ext-pet-chat .x:hover{opacity:1;background:rgba(255,255,255,.12)}
.ext-pet-chat .log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px;scrollbar-width:thin}
.ext-pet-chat .m{max-width:84%;padding:6px 10px;border-radius:12px;word-wrap:break-word;white-space:pre-wrap}
.ext-pet-chat .m.pet{align-self:flex-start;background:rgba(255,255,255,.1);border-bottom-left-radius:4px}
.ext-pet-chat .m.me{align-self:flex-end;background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 55%,rgba(0,0,0,.3));border-bottom-right-radius:4px}
.ext-pet-chat .m.sys{align-self:center;max-width:100%;font-size:11px;opacity:.6;padding:2px 6px}
.ext-pet-chat .typing{display:flex;gap:4px;padding:9px 12px}
.ext-pet-chat .typing[hidden]{display:none}
.ext-pet-chat .typing i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.5;animation:extPetDot 1s infinite}
.ext-pet-chat .typing i:nth-child(2){animation-delay:.15s}.ext-pet-chat .typing i:nth-child(3){animation-delay:.3s}
.ext-pet-chat .in{display:flex;gap:6px;margin:0;padding:8px;border-top:1px solid rgba(255,255,255,.1)}
.ext-pet-chat .in input{all:unset;flex:1;min-width:0;box-sizing:border-box;padding:7px 10px;border-radius:9px;font:600 13px Nunito,sans-serif;color:#fff;
  background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.14);cursor:text}
.ext-pet-chat .in input:focus{border-color:var(--themes-accent,#8ea1ff)}
.ext-pet-chat .in input::placeholder{color:rgba(255,255,255,.45)}
.ext-pet-chat .in button{all:unset;cursor:pointer;width:34px;border-radius:9px;text-align:center;font-size:14px;color:#fff;
  background:var(--themes-accent,#8ea1ff)}
.ext-pet-chat .in button:hover{filter:brightness(1.1)}
@keyframes extPetDot{0%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-3px);opacity:1}}
@keyframes extPetPopIn{from{opacity:0;transform:scale(.92)}}
.ext-pet-say{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(calc(-50% + var(--dx,0px)));max-width:220px;width:max-content;
  padding:7px 11px;border-radius:12px;background:#fff;color:#2a2330;font:700 13px/1.3 Nunito,sans-serif;text-align:center;
  box-shadow:0 4px 14px rgba(0,0,0,.35);animation:extPetPop .22s cubic-bezier(.34,1.56,.64,1)}
.ext-pet-say::after{content:"";position:absolute;top:100%;left:calc(50% - var(--dx,0px));margin-left:-6px;border:6px solid transparent;border-top-color:#fff}
.ext-pet-say.out{opacity:0;transform:translateX(calc(-50% + var(--dx,0px))) translateY(4px);transition:opacity .25s,transform .25s}
.ext-pet-say .t:empty{display:none}
.ext-pet-heart{position:fixed;z-index:999991;pointer-events:none;font-size:15px;animation:extPetHeart 1.1s ease-out forwards}
@keyframes extPetZz{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}
@keyframes extPetPop{from{opacity:0;transform:translateX(calc(-50% + var(--dx,0px))) scale(.7)}}
@keyframes extPetHeart{from{opacity:1;transform:translate(0,0) scale(.6)}to{opacity:0;transform:translate(var(--hx,0px),-46px) scale(1.15)}}
.ext-pets-sec .ext-pets-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ext-pets-sec .ext-pets-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 8px}
.ext-pets-sec .ext-pets-grid button{all:unset;box-sizing:border-box;aspect-ratio:1;display:flex;align-items:center;justify-content:center;cursor:pointer;
  border-radius:9px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.12);transition:border-color .12s,transform .12s}
.ext-pets-sec .ext-pets-grid button:hover{border-color:var(--themes-accent,#8ea1ff);transform:scale(1.06)}
.ext-pets-sec .ext-pets-grid button.on{border:2px solid var(--themes-accent,#8ea1ff);background:color-mix(in srgb,var(--themes-accent,#8ea1ff) 18%,transparent)}
.ext-pets-sec .ext-pets-grid img{width:92%;image-rendering:pixelated;pointer-events:none}
.ext-pets-sec .ext-pets-grid .none{font:800 11px Nunito,sans-serif;color:rgba(255,255,255,.6)}
.ext-pets-sec .ext-pets-name{all:unset;box-sizing:border-box;width:130px;padding:3px 10px;border-radius:7px;font:700 12px Nunito,sans-serif;color:#fff;
  background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.16)}
.ext-pets-sec .ext-pets-name:focus{border-color:var(--themes-accent,#8ea1ff)}
.ext-pets-sec .ext-pets-sw{all:unset;position:relative;flex:none;width:36px;height:20px;box-sizing:border-box;border-radius:10px;cursor:pointer;
  background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.22);transition:background .15s,border-color .15s}
.ext-pets-sec .ext-pets-sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .15s}
.ext-pets-sec .ext-pets-sw[aria-checked=true]{background:var(--themes-accent,#8ea1ff);border-color:var(--themes-accent,#8ea1ff)}
.ext-pets-sec .ext-pets-sw[aria-checked=true]::after{transform:translateX(16px)}
.ext-pets-sec .ext-pets-help{margin:4px 0 2px}
.ext-pets-sec .ext-pets-help-btn{all:unset;cursor:pointer;font:700 12.5px Nunito,sans-serif;color:var(--themes-accent,#8ea1ff);opacity:.9}
.ext-pets-sec .ext-pets-help-btn:hover{opacity:1;text-decoration:underline}
.ext-pets-sec .ext-pets-help ol{margin:6px 0 2px;padding:8px 10px 8px 26px;border-radius:9px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);
  font:600 12px/1.45 Nunito,sans-serif;color:rgba(255,255,255,.85)}
.ext-pets-sec .ext-pets-help ol[hidden]{display:none}
.ext-pets-sec .ext-pets-help li{margin:2px 0}
.ext-pets-sec .ext-pets-help li.plain{list-style:none;margin-left:-16px}
`;
  (document.head || document.documentElement).appendChild(st);
  const pet = {
    kind: null,
    el: null,
    x: 0,
    y: 0,
    plat: null,
    anim: null,
    timer: 0,
    mode: 'idle',
    left: false,
    talking: false,
    say: null
  };
  const scale = () => Math.min(1.6, Math.max(0.6, (parseInt(ls.get(K_SIZE), 10) || 100) / 100));
  const PX = () => 2 * scale();
  const W = () => SW * PX(), H = () => SH * PX();
  const petName = () => (ls.get(K_NAME) || '').trim().slice(0, 20) || INFO[pet.kind].name;
  const overlay = () => document.getElementById('overlay');
  const inMenu = () => {
    const o = overlay();
    return !!o && o.style.display !== 'none' && getComputedStyle(o).display !== 'none';
  };
  const MENU_SEL = '.fade-box', HUD_SEL = '.chat-container, #chatbox, .minimap-wrapper, #minimap';
  function platforms() {
    const out = [];
    const menu = inMenu();
    for (const el of document.querySelectorAll(menu ? MENU_SEL : HUD_SEL)) {
      if (pet.el && pet.el.contains(el))
        continue;
      if (!menu && out.some(p => p.el.contains(el) || el.contains(p.el)))
        continue;
      const r = el.getBoundingClientRect();
      if (r.width < 110 || r.height < 30 || r.top < 90 || r.top > innerHeight - 40 || r.left < -2 || r.right > innerWidth + 2)
        continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.3)
        continue;
      if (menu) {
        const probe = document.elementFromPoint(Math.min(r.right - 4, r.left + r.width / 2), r.top + 3);
        if (probe && !el.contains(probe) && !(pet.el && pet.el.contains(probe)) && !(chatEl && chatEl.contains(probe)))
          continue;
      }
      out.push({
        el,
        r
      });
    }
    return out;
  }
  const floorTop = () => innerHeight - 2;
  const surface = p => p ? p.el.getBoundingClientRect().top : floorTop();
  const range = p => {
    const w = W();
    if (!p)
      return [
        4,
        innerWidth - w - 4
      ];
    const r = p.el.getBoundingClientRect();
    return [
      r.left + 2,
      Math.max(r.left + 2, r.right - w - 2)
    ];
  };
  const yOn = p => surface(p) - (GY + 1.4) * PX();
  const tf = (x, y) => `translate(${ x.toFixed(1) }px,${ y.toFixed(1) }px)`;
  function place(x, y) {
    pet.x = x;
    pet.y = y;
    pet.el.style.transform = tf(x, y);
  }
  function face(left) {
    pet.left = left;
    pet.el.classList.toggle('left', left);
  }
  function setMode(m) {
    pet.mode = m;
    pet.frameT = 0;
    for (const c of [
        'sleep',
        'rest'
      ])
      pet.el.classList.toggle(c, m === c);
    draw();
  }
  let blinkAt = 0, blinkUntil = 0;
  function frameName() {
    const t = pet.frameT;
    switch (pet.mode) {
    case 'walk':
      return 'walk' + t % 6;
    case 'crouch':
      return 'crouch';
    case 'air':
      return pet.airDown ? 'down' : 'up';
    case 'land':
      return 'land';
    case 'rest':
      return 'rest' + (t / 5 | 0) % 4;
    case 'sleep':
      return 'sleep' + (t / 9 | 0) % 2;
    case 'held':
      return 'held' + (t / 3 | 0) % 2;
    default: {
        const now = Date.now();
        if (now > blinkAt) {
          blinkUntil = now + 160;
          blinkAt = now + rnd(2500, 6000);
        }
        return (now < blinkUntil ? 'blink' : 'idle') + (t / 4 | 0) % 4;
      }
    }
  }
  let shown = '';
  function draw() {
    if (!pet.el || !pet.ctx)
      return;
    const name = frameName();
    if (name === shown)
      return;
    shown = name;
    const f = sprites(pet.kind)[name];
    pet.ctx.clearRect(0, 0, SW, SH);
    if (f)
      pet.ctx.drawImage(f, 0, 0);
  }
  setInterval(() => {
    if (pet.el) {
      pet.frameT++;
      draw();
    }
  }, 110);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function stopAnim() {
    pet.seq = (pet.seq || 0) + 1;
    cancelMove();
  }
  function cancelMove() {
    if (pet.anim) {
      const a = pet.anim;
      pet.anim = null;
      const m = new DOMMatrix(getComputedStyle(pet.el).transform);
      a.cancel();
      place(m.m41, m.m42);
    }
  }
  function animate(frames, ms, easing, x, y) {
    return new Promise(res => {
      cancelMove();
      place(x, y);
      const a = pet.el.animate(frames, {
        duration: ms,
        easing
      });
      pet.anim = a;
      a.onfinish = () => {
        if (pet.anim === a)
          pet.anim = null;
        res(true);
      };
      a.oncancel = () => res(false);
    });
  }
  function walkTo(x) {
    const d = Math.abs(x - pet.x);
    if (d < 4)
      return Promise.resolve(true);
    face(x < pet.x);
    setMode('walk');
    const y = pet.y;
    return animate([
      { transform: tf(pet.x, y) },
      { transform: tf(x, y) }
    ], d / (62 * scale()) * 1000, 'linear', x, y).then(ok => {
      if (ok)
        setMode('idle');
      return ok;
    });
  }
  async function arc(x1, y1, minLift, msBase) {
    const my = pet.seq = (pet.seq || 0) + 1;
    const x0 = pet.x, y0 = pet.y;
    face(x1 < x0);
    setMode('crouch');
    await wait(230);
    if (my !== pet.seq || !pet.el)
      return false;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const peak = Math.min(y0, y1) - minLift * scale() - Math.abs(x1 - x0) * 0.08;
    const c = 2 * peak - (y0 + y1) / 2;
    const frames = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      frames.push({ transform: tf(x0 + (x1 - x0) * t, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * c + t * t * y1) });
    }
    const ms = Math.min(1300, msBase + dist * 0.7);
    pet.airDown = false;
    setMode('air');
    const flip = setTimeout(() => {
      if (my === pet.seq) {
        pet.airDown = true;
        draw();
      }
    }, ms * 0.52);
    const ok = await animate(frames, ms, 'linear', x1, y1);
    clearTimeout(flip);
    if (!ok || my !== pet.seq)
      return false;
    return land(my);
  }
  async function land(my) {
    setMode('land');
    await wait(170);
    if (my !== pet.seq || !pet.el)
      return false;
    setMode('idle');
    return true;
  }
  function jumpTo(p) {
    const [a, b] = range(p);
    pet.plat = p;
    return arc(rnd(a, b), yOn(p), 45, 420);
  }
  function hop() {
    const [a, b] = range(pet.plat);
    const x = Math.min(b, Math.max(a, pet.x + (pet.left ? -26 : 26) * scale()));
    return arc(x, pet.y, 34, 300);
  }
  async function fall() {
    const my = pet.seq = (pet.seq || 0) + 1;
    const cx = pet.x + W() / 2, bottom = pet.y + (GY + 1.4) * PX();
    let best = null;
    for (const p of platforms())
      if (p.r.left <= cx && p.r.right >= cx && p.r.top >= bottom - 2 && (!best || p.r.top < best.r.top))
        best = p;
    pet.plat = best;
    const [a, b] = range(best);
    const x = Math.min(b, Math.max(a, pet.x));
    const y = yOn(best);
    const d = Math.max(0, y - pet.y);
    pet.airDown = true;
    setMode('air');
    const ok = await animate([
      { transform: tf(pet.x, pet.y) },
      { transform: tf(x, y) }
    ], Math.max(140, Math.sqrt(d) * 32), 'cubic-bezier(.5,0,1,1)', x, y);
    if (!ok || my !== pet.seq)
      return false;
    return land(my);
  }
  function bubble() {
    if (pet.say)
      return pet.say;
    const b = document.createElement('div');
    b.className = 'ext-pet-say';
    b.innerHTML = '<div class="t"></div>';
    b.addEventListener('pointerdown', e => e.stopPropagation());
    pet.el.appendChild(b);
    pet.say = b;
    return b;
  }
  function fitBubble() {
    const b = pet.say;
    if (!b)
      return;
    b.style.setProperty('--dx', '0px');
    const r = b.getBoundingClientRect();
    let dx = 0;
    if (r.left < 6)
      dx = 6 - r.left;
    else if (r.right > innerWidth - 6)
      dx = innerWidth - 6 - r.right;
    b.style.setProperty('--dx', dx + 'px');
  }
  let sayTimer = 0;
  function say(text, ms) {
    if (!pet.el)
      return;
    const b = bubble();
    b.classList.remove('out');
    b.querySelector('.t').textContent = text;
    fitBubble();
    clearTimeout(sayTimer);
    sayTimer = setTimeout(hush, ms || 4200 + text.length * 45);
  }
  function hush() {
    const b = pet.say;
    if (!b)
      return;
    b.classList.add('out');
    setTimeout(() => {
      if (pet.say === b && b.classList.contains('out')) {
        b.remove();
        pet.say = null;
      }
    }, 260);
  }
  function hearts(n) {
    const r = pet.el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const h = document.createElement('div');
      h.className = 'ext-pet-heart';
      h.textContent = '\u2764';
      h.style.left = r.left + r.width * rnd(0.35, 0.8) + 'px';
      h.style.top = r.top + rnd(0, 10) + 'px';
      h.style.color = pick([
        '#ff5d7a',
        '#ff8fab',
        '#ff3d68'
      ]);
      h.style.setProperty('--hx', rnd(-14, 14) + 'px');
      h.style.animationDelay = i * 0.12 + 's';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1500 + i * 120);
    }
  }
  const K_CHATPOS = 'extPetChatPos';
  let chatEl = null, logEl = null, inEl = null, typingEl = null;
  const chatLog = [];
  function addLine(who, text) {
    chatLog.push([
      who,
      text
    ]);
    if (chatLog.length > 60)
      chatLog.shift();
    if (logEl)
      renderLine(who, text);
  }
  function renderLine(who, text) {
    const m = document.createElement('div');
    m.className = 'm ' + who;
    m.textContent = text;
    logEl.insertBefore(m, typingEl);
    logEl.scrollTop = logEl.scrollHeight;
  }
  let typingN = 0;
  function setTyping(on) {
    typingN = Math.max(0, typingN + (on ? 1 : -1));
    if (!typingEl)
      return;
    typingEl.hidden = !typingN;
    if (on)
      logEl.scrollTop = logEl.scrollHeight;
  }
  function placeChat() {
    let pos = null;
    try {
      pos = JSON.parse(ls.get(K_CHATPOS));
    } catch (_) {
    }
    const w = chatEl.offsetWidth, h = chatEl.offsetHeight;
    let x = pos ? pos[0] : innerWidth - w - 24, y = pos ? pos[1] : innerHeight - h - 24;
    x = Math.min(innerWidth - w - 4, Math.max(4, x));
    y = Math.min(innerHeight - h - 4, Math.max(4, y));
    chatEl.style.left = x + 'px';
    chatEl.style.top = y + 'px';
  }
  function openTalk() {
    if (chatEl) {
      chatEl.querySelector('.nm').textContent = petName();
      return inEl.focus();
    }
    pet.talking = true;
    chatEl = document.createElement('div');
    chatEl.className = 'ext-pet-chat';
    chatEl.innerHTML = '<div class="hd"><img alt=""><span class="nm"></span><span class="st"></span><button type="button" class="x" title="Close (Esc)">\u2715</button></div>' + '<div class="log"><div class="m pet typing" hidden><i></i><i></i><i></i></div></div>' + '<form class="in"><input maxlength="200" autocomplete="off" spellcheck="false"><button type="submit" title="Send">\u27A4</button></form>';
    chatEl.querySelector('img').src = preview(pet.kind);
    chatEl.querySelector('.nm').textContent = petName();
    chatEl.querySelector('.st').textContent = ai.key ? 'AI' : '';
    logEl = chatEl.querySelector('.log');
    typingEl = chatEl.querySelector('.typing');
    inEl = chatEl.querySelector('input');
    inEl.placeholder = ru ? 'Напиши что-нибудь\u2026' : 'Say something\u2026';
    for (const [w, t] of chatLog)
      renderLine(w, t);
    typingEl.hidden = !typingN;
    for (const t of [
        'keydown',
        'keyup',
        'keypress'
      ])
      chatEl.addEventListener(t, e => e.stopPropagation());
    for (const t of [
        'pointerdown',
        'mousedown',
        'wheel',
        'contextmenu'
      ])
      chatEl.addEventListener(t, e => e.stopPropagation());
    chatEl.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const msg = inEl.value.trim();
      inEl.value = '';
      inEl.focus({ preventScroll: true });
      if (msg)
        answer(msg);
    });
    chatEl.querySelector('.x').addEventListener('click', closeTalk);
    const hd = chatEl.querySelector('.hd');
    hd.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.x'))
        return;
      e.preventDefault();
      const r = chatEl.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      const mv = ev => {
        chatEl.style.left = Math.min(innerWidth - r.width - 4, Math.max(4, ev.clientX - ox)) + 'px';
        chatEl.style.top = Math.min(innerHeight - r.height - 4, Math.max(4, ev.clientY - oy)) + 'px';
      };
      const up = () => {
        removeEventListener('pointermove', mv, true);
        removeEventListener('pointerup', up, true);
        ls.set(K_CHATPOS, JSON.stringify([
          parseInt(chatEl.style.left, 10),
          parseInt(chatEl.style.top, 10)
        ]));
      };
      addEventListener('pointermove', mv, true);
      addEventListener('pointerup', up, true);
    });
    document.body.appendChild(chatEl);
    placeChat();
    if (!chatLog.length) {
      const hi = line(L([
        'Привет! О чём поболтаем?',
        '{s}! Я слушаю'
      ], [
        'Hi! What shall we talk about?',
        '{s}! I\'m listening'
      ]));
      addLine('pet', hi);
      say(hi);
    }
    inEl.focus({ preventScroll: true });
  }
  for (const t of [
      'keydown',
      'keyup',
      'keypress'
    ])
    addEventListener(t, e => {
      if (!chatEl || !chatEl.contains(e.target))
        return;
      e.stopImmediatePropagation();
      if (t === 'keydown' && e.key === 'Escape') {
        e.preventDefault();
        closeTalk();
      }
    }, true);
  function closeTalk() {
    pet.talking = false;
    if (chatEl)
      chatEl.remove();
    chatEl = logEl = inEl = typingEl = null;
  }
  function sayBack(text) {
    addLine('pet', text);
    say(text);
  }
  function answer(msg) {
    if (/[а-яё]/i.test(msg))
      ru = true;
    else if (/[a-z]/i.test(msg))
      ru = false;
    let reply = null, act = null;
    for (const [re, set, a] of REPLIES) {
      if (!re.test(msg))
        continue;
      if (set === 'tip')
        reply = line(TIPS);
      else if (set === 'joke')
        reply = line(JOKES);
      else
        reply = line(set);
      act = a || null;
      break;
    }
    if (!reply)
      reply = line(UNKNOWN, 'unknown');
    addLine('me', msg);
    if (pet.mode === 'sleep' || pet.mode === 'rest')
      wake(true);
    if (ai.key)
      return askAi(msg, reply);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      sayBack(reply);
      doAction(act);
    }, 350 + Math.random() * 450);
  }
  function doAction(act) {
    if (act === 'love')
      hearts(3);
    if (act === 'jump')
      hop().then(fitBubble);
    if (act === 'sleep')
      setTimeout(() => {
        clearTimeout(pet.timer);
        stopAnim();
        sleep(9000);
      }, 1400);
    if (act === 'come')
      setTimeout(() => {
        clearTimeout(pet.timer);
        stopAnim();
        const ps = platforms();
        (ps.length ? jumpTo(pick(ps)) : walkTo(innerWidth / 2)).then(() => schedule());
      }, 900);
  }
  const AI_KEY = 'extPetAi';
  const ai = {
    key: '',
    model: ''
  };
  const store = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  if (store)
    store.get(AI_KEY).then(o => Object.assign(ai, o[AI_KEY] || {})).catch(() => {
    });
  const saveAi = () => store && store.set({
    [AI_KEY]: {
      key: ai.key,
      model: ai.model
    }
  });
  const viaLoader = () => typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id === 'ext-loader';
  let aiSeq = 0;
  function aiRequest(system, messages) {
    const req = {
      key: ai.key,
      model: ai.model,
      system,
      messages
    };
    if (!viaLoader()) {
      return new Promise(res => {
        try {
          chrome.runtime.sendMessage({
            type: 'ext-pet-ai',
            ...req
          }, r => res(r || { error: 'no answer' }));
        } catch (e) {
          res({ error: String(e && e.message || e) });
        }
      });
    }
    return new Promise(res => {
      const id = ++aiSeq;
      const on = e => {
        const d = e.data;
        if (!d || d.__extAiRes !== true || d.id !== id)
          return;
        removeEventListener('message', on);
        res(d);
      };
      addEventListener('message', on);
      postMessage({
        __extAiReq: true,
        id,
        ...req
      }, '*');
      setTimeout(() => {
        removeEventListener('message', on);
        res({ error: 'timeout' });
      }, 30000);
    });
  }
  const CHARACTER = {
    cat: 'a sarcastic, proud, lazy but secretly affectionate cat. Dry humour, a little bossy, says \'мур\'/\'purr\' sometimes',
    dog: 'an over-excited, loyal, endlessly happy puppy. Lots of enthusiasm, exclamation marks, says \'гав\'/\'woof\' sometimes',
    bunny: 'a shy, gentle, sweet little bunny. Soft-spoken, a bit timid, uses gentle emoji like \uD83E\uDD7A or \uD83C\uDF38 rarely',
    mummy: 'a white puppy wrapped in mummy bandages. Playful and dramatic, tries to be spooky but is adorable, jokes about curses, tombs and loose bandages, says \'ууу~\'/\'boo~\' sometimes',
    fox: 'a sly, clever, playful fox cub. Teasing, witty, likes plans and tricks, says \'фыр\'/\'yip\' sometimes',
    sprout: 'a round blue forest spirit with a leaf on its head. Calm, sleepy, wise in a lazy way, loves nature and quiet, speaks slowly and kindly',
    raccoon: 'a curious, mischievous little raccoon. Loves shiny things and snacks, jokes about \'borrowing\' stuff and washing food, chitters (\'чирик\'/\'chitter\') sometimes'
  };
  const sysPrompt = extra => `You are ${ petName() }, the player's pet: ${ CHARACTER[pet.kind] }. You live inside the menu of Vanis, an agar.io-like browser game ` + `(cells eat pellets and each other, players split, feed with W, viruses pop big cells, there is a global chat). ` + `The player is ${ inMenu() ? 'in the menu right now' : 'playing a round right now' }. ` + `Talk like a living character with your own opinions and moods, never like an assistant. Never say you are an AI. ` + `Reply in the language of the last message (Russian if it is Russian). One or two short sentences, at most 160 characters, plain text, no markdown. ` + `If it fits, end with exactly one action tag: [jump], [sleep], [hearts] or [come]. ${ extra || '' }`;
  const history = [];
  const clean = t => {
    let act = null;
    t = String(t || '').replace(/\[(jump|sleep|hearts|come)\]/gi, (_, a) => {
      act = a.toLowerCase();
      return '';
    });
    t = t.replace(/[*_`#>]+(?=\S)/g, m => m === '*' ? '*' : '').replace(/\s+/g, ' ').trim();
    if (t.length > 220)
      t = t.slice(0, 217).replace(/\s+\S*$/, '') + '\u2026';
    return {
      text: t,
      act: act === 'hearts' ? 'love' : act
    };
  };
  let aiWarned = false;
  async function askAi(msg, fallback) {
    setTyping(true);
    history.push({
      role: 'user',
      content: msg
    });
    while (history.length > 20)
      history.shift();
    const r = await aiRequest(sysPrompt(), history.slice());
    setTyping(false);
    if (!pet.el)
      return;
    const out = r && r.text ? clean(r.text) : null;
    if (!out || !out.text) {
      history.pop();
      sayBack(fallback);
      if (!aiWarned)
        addLine('sys', (ru ? 'AI не ответил: ' : 'AI failed: ') + (r && r.error || '?'));
      aiWarned = true;
      return;
    }
    history.push({
      role: 'assistant',
      content: out.text
    });
    sayBack(out.text);
    doAction(out.act);
  }
  async function aiComment(who, text, fallback) {
    const r = await aiRequest(sysPrompt('Someone wrote in the global game chat. React to it in character with your own opinion, ' + 'address them by name. If the message is rude or toxic, disapprove in your own style. Do not use action tags.'), [{
        role: 'user',
        content: `${ who }: ${ text }`
      }]);
    const out = r && r.text ? clean(r.text) : null;
    if (pet.el)
      say(out && out.text ? out.text : fallback);
  }
  let chatSeen = null, lastComment = 0, lastAiComment = 0;
  const ownNick = () => {
    const n = document.getElementById('nickname');
    return n && n.value ? n.value.trim() : '';
  };
  function readChat() {
    const rows = document.querySelectorAll('.message-row');
    if (chatSeen === null) {
      chatSeen = new WeakSet(rows);
      return;
    }
    for (const row of rows) {
      if (chatSeen.has(row))
        continue;
      chatSeen.add(row);
      const nameEl = row.querySelector('.message-from-name') || row.querySelector('.message-from');
      const textEl = row.querySelector('.message-text');
      const who = (nameEl ? nameEl.textContent : '').replace(/:\s*$/, '').trim().slice(0, 24);
      const text = (textEl ? textEl.textContent : '').trim();
      if (!who || !text || who === ownNick())
        continue;
      onChat(who, text);
    }
  }
  function onChat(who, text) {
    if (!pet.el || ls.get(K_QUIET) === '1')
      return;
    const now = Date.now();
    if (now - lastComment < 9000)
      return;
    const t = text.toLowerCase();
    const names = [
      petName().toLowerCase(),
      'кот',
      'кош',
      'пёс',
      'пес',
      'собак',
      'заяц',
      'зайк',
      'енот',
      'мумия',
      'лис',
      'дух',
      'cat',
      'dog',
      'bunny',
      'raccoon',
      'mummy',
      'fox',
      'sprout',
      'pet'
    ];
    let set = null, own = null, chance = 0.1;
    if (TOXIC.test(t)) {
      own = 'toxic';
      chance = 0.85;
    } else if (names.some(n => n && t.includes(n))) {
      set = CHAT_PET;
      chance = 0.9;
    } else if (/\bez\b|изи/.test(t)) {
      set = CHAT_EZ;
      chance = 0.5;
    } else if (/\bgg\b|гг\b|good game/.test(t)) {
      set = CHAT_GG;
      chance = 0.35;
    } else if (/лаг|\blag|пинг|\bping/.test(t)) {
      set = CHAT_LAG;
      chance = 0.4;
    } else if (/чит|cheat|hack|бот\b|\bbot/.test(t)) {
      set = CHAT_CHEAT;
      chance = 0.5;
    } else if (/^(прив|здрав|hi\b|hello|hey)/.test(t)) {
      set = CHAT_HI;
      chance = 0.25;
    } else if (/\?\s*$/.test(t)) {
      set = CHAT_Q;
      chance = 0.15;
    } else
      own = 'chat';
    if (Math.random() > chance)
      return;
    lastComment = now;
    if (/[а-яё]/i.test(text))
      ru = true;
    else if (/[a-z]/i.test(text))
      ru = false;
    const fallback = set ? line(set, own === 'toxic' ? 'toxic' : null, who) : ownLine(own, who);
    if (pet.mode === 'sleep' || pet.mode === 'rest')
      wake(true);
    if (ai.key && now - lastAiComment > 20000) {
      lastAiComment = now;
      return aiComment(who, text, fallback);
    }
    say(fallback);
  }
  function schedule(ms) {
    clearTimeout(pet.timer);
    pet.timer = setTimeout(act, ms == null ? rnd(1200, 4200) : ms);
  }
  function sleep(ms, mode) {
    clearTimeout(pet.timer);
    setMode(mode || 'sleep');
    pet.timer = setTimeout(() => {
      setMode('idle');
      act();
    }, ms);
  }
  let pokes = 0, pokeAt = 0;
  function poke() {
    const now = Date.now();
    pokes = now - pokeAt < 1600 ? pokes + 1 : 1;
    pokeAt = now;
    if (pet.mode === 'rest' || pokes >= 2)
      return wake();
    pet.el.classList.remove('stir');
    void pet.el.offsetWidth;
    pet.el.classList.add('stir');
    say(line(L([
      '*ворочается*',
      'Ммм\u2026',
      'Зззз\u2026 *чмок*'
    ], [
      '*stirs*',
      'Mmm\u2026',
      'Zzz\u2026 *smack*'
    ])), 1500);
  }
  function wake(silent) {
    pokes = 0;
    clearTimeout(pet.timer);
    pet.el.classList.remove('stir');
    setMode('idle');
    if (!silent)
      say(ownLine('wake'));
    hop().then(() => schedule(2500));
  }
  async function act() {
    if (!pet.el || pet.anim || pet.drag)
      return schedule();
    const menu = inMenu();
    const r = Math.random();
    const others = platforms().filter(p => !pet.plat || p.el !== pet.plat.el);
    let ok = true;
    if (r < 0.34) {
      const [a, b] = range(pet.plat);
      ok = await walkTo(rnd(a, b));
    } else if (r < 0.6) {
      if (others.length)
        ok = await jumpTo(pick(others));
      else if (pet.plat) {
        pet.plat = null;
        ok = await fall();
      } else
        ok = await hop();
    } else if (r < 0.7) {
      ok = await hop();
    } else if (r < 0.74) {
      return sleep(rnd(8000, 20000), 'rest');
    } else if (r < 0.82) {
      return sleep(rnd(menu ? 20000 : 30000, menu ? 45000 : 70000));
    } else if (r < 0.92 && ls.get(K_QUIET) !== '1') {
      say(new Date().getHours() < 5 && Math.random() < 0.5 ? line(NIGHT) : line(IDLE, 'idle'));
    }
    if (ok !== false)
      schedule();
  }
  let wasMenu = null;
  function tick() {
    if (!pet.el)
      return;
    const menu = inMenu();
    if (wasMenu !== null && menu !== wasMenu && ls.get(K_QUIET) !== '1')
      say(line(menu ? ON_DEATH : ON_PLAY));
    wasMenu = menu;
    readChat();
    if (pet.say)
      fitBubble();
    if (pet.anim || pet.drag)
      return;
    if (pet.plat) {
      const still = document.contains(pet.plat.el) && platforms().some(p => p.el === pet.plat.el);
      if (!still) {
        pet.plat = null;
        clearTimeout(pet.timer);
        if (pet.mode === 'sleep')
          setMode('idle');
        fall().then(ok => ok && schedule());
        return;
      }
    }
    const [a, b] = range(pet.plat);
    const y = yOn(pet.plat);
    const x = Math.min(b, Math.max(a, pet.x));
    if (Math.abs(y - pet.y) > 0.5 || Math.abs(x - pet.x) > 0.5)
      place(x, y);
  }
  function bindPointer(el) {
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0)
        return;
      e.preventDefault();
      e.stopPropagation();
      const sx = e.clientX, sy = e.clientY;
      let ox = 0, oy = 0, moved = false;
      const move = ev => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5)
          return;
        if (!moved) {
          moved = true;
          pet.drag = true;
          clearTimeout(pet.timer);
          stopAnim();
          setMode('held');
          el.classList.add('held');
          ox = sx - pet.x;
          oy = sy - pet.y;
        }
        place(Math.min(innerWidth - W(), Math.max(0, ev.clientX - ox)), Math.min(innerHeight - H(), Math.max(0, ev.clientY - oy)));
      };
      const up = () => {
        removeEventListener('pointermove', move, true);
        removeEventListener('pointerup', up, true);
        if (!moved)
          return pet.mode === 'sleep' || pet.mode === 'rest' ? poke() : openTalk();
        el.classList.remove('held');
        pet.drag = false;
        pet.plat = null;
        fall().then(ok => {
          if (!ok)
            return;
          if (ls.get(K_QUIET) !== '1' && Math.random() < 0.6)
            say(line(L([
              'Уиии!',
              'Ещё раз!',
              'Хоп \u2014 и я тут'
            ], [
              'Wheee!',
              'Again!',
              'Hop, here I am'
            ])));
          schedule();
        });
      };
      addEventListener('pointermove', move, true);
      addEventListener('pointerup', up, true);
    });
  }
  function spawn() {
    remove();
    const kind = ls.get(K_PET);
    if (!KINDS.includes(kind))
      return;
    pet.kind = kind;
    const el = document.createElement('div');
    el.className = 'ext-pet';
    el.style.setProperty('--ps', String(scale()));
    el.innerHTML = '<div class="pb"><canvas width="' + SW + '" height="' + SH + '"></canvas></div><div class="zz">z Z</div>';
    document.body.appendChild(el);
    pet.el = el;
    pet.ctx = el.querySelector('canvas').getContext('2d');
    shown = '';
    bindPointer(el);
    pet.plat = null;
    face(false);
    setMode('idle');
    place(rnd(40, Math.max(41, innerWidth - W() - 40)), -H());
    fall().then(ok => {
      if (!ok)
        return;
      if (ls.get(K_QUIET) !== '1')
        say(line(L([
          'Привет, я {n}! Кликни меня \uD83D\uDC3E',
          '{s}! Я тут!'
        ], [
          'Hi, I\'m {n}! Click me \uD83D\uDC3E',
          '{s}! I\'m here!'
        ])));
      schedule();
    });
  }
  function remove() {
    clearTimeout(pet.timer);
    clearTimeout(sayTimer);
    if (pet.anim) {
      pet.anim.cancel();
      pet.anim = null;
    }
    if (pet.el)
      pet.el.remove();
    pet.seq = (pet.seq || 0) + 1;
    closeTalk();
    Object.assign(pet, {
      kind: null,
      el: null,
      ctx: null,
      plat: null,
      talking: false,
      say: null,
      drag: false
    });
  }
  function mountSection() {
    const isSettings = c => [...c.querySelectorAll('.section > .header')].some(h => /^(Renderer|Game)/.test(h.textContent.trim()));
    const cont = [...document.querySelectorAll('.content.fade-box > .container')].find(isSettings);
    if (!cont || cont.querySelector('.ext-pets-sec'))
      return;
    const ref = [...cont.querySelectorAll('.section')].find(s => !s.classList.contains('ext-section'));
    const slideRow = [...cont.querySelectorAll('.option-row')].find(r => r.querySelector(':scope > input[type=range]') && r.querySelector(':scope > .right'));
    if (!ref || !slideRow || !ref.querySelector('.header') || !ref.querySelector('.options'))
      return;
    const sec = ref.cloneNode(false);
    sec.classList.add('ext-pets-sec');
    const head = ref.querySelector('.header').cloneNode(false);
    head.textContent = 'Pets';
    const opts = ref.querySelector('.options').cloneNode(false);
    const plain = label => {
      const r = slideRow.cloneNode(false);
      r.removeAttribute('tip');
      r.classList.add('ext-pets-row');
      r.append(document.createTextNode(label));
      return r;
    };
    const stop = el => {
      for (const t of [
          'mousedown',
          'pointerdown',
          'keydown',
          'keyup',
          'keypress'
        ])
        el.addEventListener(t, e => e.stopPropagation());
    };
    const grid = document.createElement('div');
    grid.className = 'ext-pets-grid';
    const paint = () => {
      const cur = ls.get(K_PET);
      for (const b of grid.children)
        b.classList.toggle('on', (b.dataset.k || null) === (KINDS.includes(cur) ? cur : null));
    };
    for (const k of [
        null,
        ...KINDS
      ]) {
      const b = document.createElement('button');
      b.type = 'button';
      if (k) {
        b.dataset.k = k;
        b.title = k[0].toUpperCase() + k.slice(1);
        const im = new Image();
        im.src = preview(k);
        im.alt = '';
        b.appendChild(im);
      } else {
        b.title = 'No pet';
        b.innerHTML = '<span class="none">None</span>';
      }
      stop(b);
      b.addEventListener('click', () => {
        ls.set(K_PET, k);
        paint();
        spawn();
        b.blur();
      });
      grid.appendChild(b);
    }
    paint();
    const nameRow = plain('Name ');
    const name = document.createElement('input');
    name.className = 'ext-pets-name';
    name.maxLength = 20;
    name.placeholder = 'Default';
    name.value = ls.get(K_NAME) || '';
    stop(name);
    name.addEventListener('input', () => ls.set(K_NAME, name.value.trim() ? name.value : null));
    nameRow.appendChild(name);
    const sizeRow = slideRow.cloneNode(true);
    sizeRow.removeAttribute('tip');
    for (const n of [...sizeRow.childNodes])
      if (n.nodeType === 3)
        n.remove();
    sizeRow.prepend(document.createTextNode('Size '));
    const span = sizeRow.querySelector('.right'), inp = sizeRow.querySelector('input');
    const cur = Math.round(scale() * 100);
    Object.assign(inp, {
      min: '60',
      max: '160',
      step: '5'
    });
    inp.className = 'slider';
    inp.value = String(cur);
    span.textContent = cur + '%';
    inp.addEventListener('input', () => {
      const v = Math.min(160, Math.max(60, Math.round(+inp.value) || 100));
      span.textContent = v + '%';
      ls.set(K_SIZE, v === 100 ? null : String(v));
      if (pet.el) {
        pet.el.style.setProperty('--ps', String(scale()));
        tick();
      }
    });
    const talkRow = plain('Talkative ');
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'ext-pets-sw';
    sw.setAttribute('role', 'switch');
    const paintSw = () => sw.setAttribute('aria-checked', String(ls.get(K_QUIET) !== '1'));
    paintSw();
    stop(sw);
    sw.addEventListener('click', () => {
      ls.set(K_QUIET, ls.get(K_QUIET) === '1' ? null : '1');
      paintSw();
      sw.blur();
    });
    talkRow.appendChild(sw);
    const field = (label, ph, val, type, onSet) => {
      const r = plain(label);
      const f = document.createElement('input');
      f.className = 'ext-pets-name';
      f.type = type;
      f.placeholder = ph;
      f.value = val;
      f.autocomplete = 'off';
      f.spellcheck = false;
      stop(f);
      f.addEventListener('change', () => {
        onSet(f.value.trim());
        saveAi();
      });
      r.appendChild(f);
      return [
        r,
        f
      ];
    };
    const [keyRow, keyIn] = field('Gemini key ', 'Paste API key', ai.key, 'password', v => {
      ai.key = v;
      history.length = 0;
      aiWarned = false;
    });
    keyRow.title = 'Free key: aistudio.google.com \u2192 Get API key. Kept only in this browser\'s extension storage.';
    const [modelRow, modelIn] = field('Gemini model ', 'gemini-flash-latest', ai.model, 'text', v => {
      ai.model = v;
    });
    if (store)
      store.get(AI_KEY).then(o => {
        const v = o[AI_KEY] || {};
        if (document.activeElement !== keyIn)
          keyIn.value = v.key || '';
        if (document.activeElement !== modelIn)
          modelIn.value = v.model || '';
      }).catch(() => {
      });
    const help = document.createElement('div');
    help.className = 'ext-pets-help';
    const HELP = ru ? [
      'Как пользоваться питомцем?',
      [
        'Выбери питомца в сетке выше. Он появится на экране и начнёт гулять по меню и чату.',
        'Кликни по питомцу, чтобы поговорить. Перетащи мышкой, чтобы перенести. Спит \u2014 кликни два раза, чтобы разбудить.',
        'Без ключа питомец отвечает своими фразами. Чтобы он общался как живой (нейросеть), нужен бесплатный ключ Gemini:',
        '1. Открой aistudio.google.com и войди через Google-аккаунт.',
        '2. Нажми \xABGet API key\xBB \u2192 \xABCreate API key\xBB. Если просит проект \u2014 \xABCreate project\xBB, потом снова \xABCreate key\xBB.',
        '3. Скопируй ключ и вставь в поле \xABGemini key\xBB выше, затем кликни мимо поля.',
        'Поле \xABGemini model\xBB можно не трогать. Ключ хранится только в твоём браузере. Никому его не отправляй.'
      ]
    ] : [
      'How do pets work?',
      [
        'Pick a pet in the grid above. It appears on screen and walks around the menu and chat.',
        'Click it to talk, drag it to carry it. If it sleeps, click twice to wake it up.',
        'Without a key the pet uses its own lines. To make it talk like a living thing (AI), get a free Gemini key:',
        '1. Open aistudio.google.com and sign in with Google.',
        '2. Click \u201CGet API key\u201D \u2192 \u201CCreate API key\u201D. If it asks for a project, \u201CCreate project\u201D, then \u201CCreate key\u201D again.',
        '3. Copy the key, paste it into \u201CGemini key\u201D above, then click outside the field.',
        'Leave \u201CGemini model\u201D empty. The key stays in your browser only. Never share it.'
      ]
    ];
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ext-pets-help-btn';
    toggle.textContent = '\u2754 ' + HELP[0];
    const body = document.createElement('ol');
    body.hidden = true;
    for (const t of HELP[1]) {
      const li = document.createElement('li');
      li.textContent = t.replace(/^\d\.\s*/, '');
      if (!/^\d\./.test(t))
        li.className = 'plain';
      body.appendChild(li);
    }
    stop(toggle);
    toggle.addEventListener('click', () => {
      body.hidden = !body.hidden;
      toggle.blur();
    });
    help.append(toggle, body);
    opts.append(grid, nameRow, sizeRow, talkRow, keyRow, modelRow, help);
    sec.append(head, opts);
    const ext = cont.querySelector('.ext-section');
    if (ext)
      ext.after(sec);
    else
      cont.prepend(sec);
  }
  const start = () => {
    spawn();
    setInterval(tick, 500);
    setInterval(mountSection, 800);
    addEventListener('resize', () => {
      if (pet.el && !pet.anim)
        tick();
    });
    addEventListener('storage', e => {
      if (e.key === K_PET)
        spawn();
    });
  };
  if (document.body)
    start();
  else
    addEventListener('DOMContentLoaded', start);
})());
