(function () {
  let NAME = 'Quỳnh Anh'; // đổi tên ở đây
  try {
    const param = new URLSearchParams(window.location.search).get('to');
    if (param) NAME = param;
  } catch (e) {}

  const cv = document.getElementById('c');
  const code = document.getElementById('code');
  const title = document.getElementById('title');
  const to = document.getElementById('to');
  const wish = document.getElementById('wish');
  if (!cv || !code || !title || !to || !wish) return;

  const g = cv.getContext('2d');
  if (!g) return;

  let W = 0, H = 0, S = 0, CX = 0;
  let yaw = 0, pitch = 0.18;
  let zoom = 1, panX = 0, panY = 0;
  let start = null;
  let last = '';
  const pts = new Map();

  function resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1280);
    H = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 720);
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    g.setTransform(d, 0, 0, d, 0, 0);
    S = Math.min(H * 0.63, W * 1.05);
    CX = W / 2;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);
  resize();

  // Hạt sáng vẽ sẵn
  function sprite(hex, rgb) {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const x = s.getContext('2d');
    const r = x.createRadialGradient(16, 16, 6, 16, 16, 16);
    r.addColorStop(0, 'rgba(' + rgb + ', 0.4)');
    r.addColorStop(1, 'rgba(' + rgb + ', 0)');
    x.fillStyle = r;
    x.fillRect(0, 0, 32, 32);
    x.fillStyle = hex;
    x.beginPath();
    x.arc(16, 16, 7, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(16, 16, 3.5, 0, Math.PI * 2);
    x.fill();
    return s;
  }

  const SP = [
    sprite('#ffd9ec', '255,217,236'),
    sprite('#ff9fcd', '255,159,205'),
    sprite('#d873ad', '216,115,173')
  ];

  const R = Math.random;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
  const mix = (a, b, t) => a + (b - a) * t;

  const N = W < 700 ? 4500 : 9000;
  const P = Array.from({ length: N }, (_, i) => {
    const h = 1 - Math.sqrt(R()); // độ cao 0..1
    const tier = (h * 9) % 1; // 9 tầng lá
    const rad = (1 - h) * 0.34 * (1.25 - tier * 0.65) * (R() < 0.7 ? 0.82 + R() * 0.18 : Math.sqrt(R()));
    let a = R() * TAU;
    let y = h;
    let r2 = rad;

    if (i % 20 < 9) { // hạt xếp thành cành
      const L = Math.floor(R() * 13);
      const n = Math.max(5, 17 - L);
      const u = Math.sqrt(R());
      const h0 = L / 13;
      const len = (1 - h0) * 0.38 + 0.012;
      a = (Math.floor(R() * n) + L * 0.5) * TAU / n + (R() - 0.5) * 0.09 * (1.2 - u);
      r2 = u * len;
      y = Math.max(0, h0 + 0.06 * (1 - u) - 0.025 * u + (R() - 0.5) * 0.012);
    }

    const arm = i % 3;
    const dr = Math.sqrt(R()) * 0.62;
    return {
      h: y,
      rad: r2,
      a,
      dr,
      da: arm * TAU / 3 + dr * 7 + (R() - 0.5) * 0.9,
      c: i % 3,
      s: 0.65 + R() * R() * 1.9,
      f: R() * TAU,
      d: R()
    };
  });

  const stars = Array.from({ length: 180 }, () => ({
    x: R(),
    y: R(),
    s: R() * 3 + 1,
    f: R() * TAU
  }));

  function dot(x, y, size, c, a) {
    if (a <= 0.004) return;
    g.globalAlpha = a;
    const d = Math.max(size * 4, 3) / Math.sqrt(Math.max(1, zoom));
    g.drawImage(SP[c], x - d / 2, y - d / 2, d, d);
  }

  // 3D: xoay ngang (yaw), nghiêng (pitch), phối cảnh
  function proj(r, a, y) {
    const X = Math.cos(a + yaw) * r;
    const Z = Math.sin(a + yaw) * r;
    const Y = y - 0.5;
    const c = Math.cos(pitch);
    const n = Math.sin(pitch);
    const y2 = Y * c - Z * n;
    const z = Y * n + Z * c;
    const k = 1.6 / (1.6 - z);
    return [CX + X * S * k, H / 2 - y2 * S * k, k, z];
  }

  function gift(t) {
    const a = clamp(t * 2.5 + 0.35) * (1 - clamp((t - 2) * 2));
    const k = t < 3 ? a : clamp(t - 6);
    if (k <= 0) return;
    const w = S * (t < 3 ? 0.07 : 0.035);
    const pos = t < 3 ? [CX, H / 2] : proj(0, 0, -0.02);
    const x = pos[0], y = pos[1];
    const
