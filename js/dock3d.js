// კონტროლერების დამტენი დოკი (P-5) — ნამდვილი 3D. გვერდების სურათი ორიგინალი ფოტოდანაა გასწორებული.
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const BASE = 'img/dock/';
export const COLORS = { cyan: 0x19e6ff, red: 0xff1f1f, green: 0x21ff3a, yellow: 0xffe01a, blue: 0x3b4dff, purple: 0xff25f0, white: 0xffffff };
export function preload() { const i = new Image(); i.decoding = 'async'; i.src = BASE + 'art.webp'; }

const cnv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// ტეხილი ხაზის კუთხეების მომრგვალება: [x, y, რადიუსი]
function rounded(pts, closed, seg = 5) {
  const out = [], n = pts.length;
  pts.forEach((p, i) => {
    const rad = p[2] || 0; if (!rad || (!closed && (i === 0 || i === n - 1))) return out.push([p[0], p[1]]);
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    const d = Math.min(rad, lu * .48, lv * .48), A = [p[0] + u[0] / lu * d, p[1] + u[1] / lu * d], B = [p[0] + v[0] / lv * d, p[1] + v[1] / lv * d];
    for (let k = 0; k <= seg; k++) { const t = k / seg, q = 1 - t; out.push([q * q * A[0] + 2 * q * t * p[0] + t * t * B[0], q * q * A[1] + 2 * q * t * p[1] + t * t * B[1]]); }
  });
  return out;
}

const HL = 77, TOP = 65;              // კორპუსის ნახევარსიგრძე და სიმაღლე, მმ
const Y0 = 4, YS = 44;                // ძირი და ყველაზე განიერი ადგილი
const LEAN = 5;                       // ტორსების დახრა
const halfW = y => y <= YS ? 18.5 + (y - Y0) / (YS - Y0) * 2.5 : 21 - (y - YS) / (TOP - YS) * 8;
const lean = y => (y - Y0) / (TOP - Y0) * LEAN;

function bodyGeometry() {
  // ზედა კონტური: ბლოკი — ბუდე — შუა ნაწილი — ბუდე — ბლოკი
  const half = [[-HL, TOP], [-50, TOP, 1.6], [-41.5, 49, 9], [-32, 47.6, 5], [-21, TOP, 1.6]];
  const prof = rounded([...half, ...half.slice(1).reverse().map(([x, y, q]) => [-x, y, q]), [HL, TOP]], false, 7);
  const ring = T => rounded([[-halfW(Y0), Y0, 2], [-halfW(YS), YS, 3], [-halfW(T), T, 1.6], [halfW(T), T, 1.6], [halfW(YS), YS, 3], [halfW(Y0), Y0, 2]], true, 4);
  // ტორსებთან მცირე მომრგვალება
  const st = []; const e = 1.4;
  [[0, e], [e * .3, e * .45], [e, 0]].forEach(([dx, s]) => st.push([-HL + dx, TOP, s]));
  prof.slice(1, -1).forEach(([x, t]) => st.push([x, t, 0]));
  [[e, 0], [e * .3, e * .45], [0, e]].forEach(([dx, s]) => st.push([HL - dx, TOP, s]));
  // გრძელ სწორ მონაკვეთებში დამატებითი კვეთები, რომ ტორსის დახრა სწორად გადანაწილდეს
  const pos = [], idx = []; let N = 0;
  st.forEach(([x, T, s]) => {
    const R = ring(T); N = R.length;
    R.forEach(([z, y]) => {
      const k = Math.max(0, (Math.abs(x) - 52) / (HL - 52)), zz = z - Math.sign(z) * Math.min(s, Math.abs(z)), yy = y > 34 ? y - s : y + s;
      pos.push(x - Math.sign(x) * lean(y) * k, yy, zz);
    });
  });
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
  const cap = (i, flip) => { const o = pos.length / 3; for (let j = 0; j < N; j++) pos.push(pos[(i * N + j) * 3], pos[(i * N + j) * 3 + 1], pos[(i * N + j) * 3 + 2]); for (let j = 1; j < N - 1; j++) flip ? idx.push(o, o + j, o + j + 1) : idx.push(o, o + j + 1, o + j); };
  cap(0, false); cap(st.length - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// კონტროლერის ნიშანი მაჩვენებელზე
function padIcon(g, x, y, s, n, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = col; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 16;
  g.beginPath(); g.moveTo(-42, -46); g.lineTo(-66, -46); g.quadraticCurveTo(-80, -44, -84, -22); g.lineTo(-100, 46); g.quadraticCurveTo(-102, 78, -84, 74); g.quadraticCurveTo(-72, 70, -58, 34);
  g.quadraticCurveTo(-54, 26, -40, 26); g.lineTo(40, 26); g.quadraticCurveTo(54, 26, 58, 34); g.quadraticCurveTo(72, 70, 84, 74); g.quadraticCurveTo(102, 78, 100, 46); g.lineTo(84, -22); g.quadraticCurveTo(80, -44, 66, -46); g.lineTo(42, -46); g.stroke();
  g.beginPath(); g.moveTo(-42, -50); g.lineTo(42, -50); g.lineTo(34, -6); g.quadraticCurveTo(32, 0, 26, 0); g.lineTo(-26, 0); g.quadraticCurveTo(-32, 0, -34, -6); g.closePath(); g.stroke();
  const dot = (a, b, r) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); };
  dot(-26, 14, 13); dot(26, 14, 13);
  [[0, -11], [0, 11], [-11, 0], [11, 0]].forEach(([a, b]) => { dot(-62 + a, -16 + b, 5); dot(62 + a, -16 + b, 5); });
  g.shadowBlur = 8; g.font = '700 34px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, -24); g.restore();
}

export function mount(host, opt = {}) {
  const lite = matchMedia('(pointer:coarse)').matches;
  const Phys = o => { if (!lite) return new THREE.MeshPhysicalMaterial(o); const { clearcoat, clearcoatRoughness, ...k } = o; return new THREE.MeshStandardMaterial(k); };
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, lite ? 1.75 : 2); r.setPixelRatio(ratio);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .86;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(r.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); scene.environmentIntensity = .38;
  const cam = new THREE.PerspectiveCamera(28, 1, 10, 3000); cam.position.set(-222, 150, 262);
  const ctl = new OrbitControls(cam, r.domElement);
  ctl.target.set(0, 27, 0); ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false; ctl.minDistance = 190; ctl.maxDistance = 700; ctl.maxPolarAngle = Math.PI * .49; ctl.rotateSpeed = .8;
  ctl.autoRotate = !opt.still; ctl.autoRotateSpeed = 1.5;
  let idle = 0; ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(idle); opt.onTouch && opt.onTouch(); });
  ctl.addEventListener('end', () => { clearTimeout(idle); if (!opt.still) idle = setTimeout(() => ctl.autoRotate = true, 5000); });

  let artOk; const wait = new Promise(z => artOk = z);
  const art = new THREE.TextureLoader().load(BASE + 'art.webp', artOk, undefined, artOk); art.colorSpace = THREE.SRGBColorSpace; art.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());

  const dock = new THREE.Group(); scene.add(dock);
  // ---------- კორპუსი ----------
  const blue = Phys({ color: 0x1d1894, roughness: .48, clearcoat: .25, clearcoatRoughness: .5 });
  const body = new THREE.Mesh(bodyGeometry(), blue); body.castShadow = body.receiveShadow = true; dock.add(body);
  const foot = new THREE.Mesh(new RoundedBoxGeometry(140, 4, 30, 2, 1), new THREE.MeshStandardMaterial({ color: 0x15132f, roughness: .8 })); foot.position.y = 2.6; dock.add(foot);
  // ბუდეების კონტაქტები
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9c46a, metalness: 1, roughness: .25 }), dark = new THREE.MeshStandardMaterial({ color: 0x0c0b1c, roughness: .6 });
  [-1, 1].forEach(s => {
    const n = new THREE.Group(); n.position.set(s * 36.6, 48.4, 0); n.rotation.z = s * -.12; dock.add(n);
    const pl = new THREE.Mesh(new RoundedBoxGeometry(6, 1.6, 15, 2, .7), dark); n.add(pl);
    [-4.5, -1.5, 1.5, 4.5].forEach(z => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 2.6, 14), gold); c.position.set(0, 1.4, z); n.add(c); const h = new THREE.Mesh(new THREE.SphereGeometry(.75, 14, 8), gold); h.position.set(0, 2.7, z); n.add(h); });
  });

  // ---------- მანათობელი გვერდები ----------
  const PB = 79, PT = 71.5, PH = 42, TH = 3;
  const shape = (i, q) => { const k = (PB - PT) / PH, w = y => PB - y * k; const P = rounded([[-(w(i) - i * 1.02), i, q], [w(i) - i * 1.02, i, q], [w(PH - i) - i * 1.02, PH - i, q], [-(w(PH - i) - i * 1.02), PH - i, q]], true, 8); return new THREE.Shape(P.map(p => new THREE.Vector2(...p))); };
  const glowM = new THREE.MeshBasicMaterial({ color: COLORS.cyan, toneMapped: false });
  const plateG = new THREE.ExtrudeGeometry(shape(0, 5), { depth: TH - 1.2, bevelEnabled: true, bevelThickness: .6, bevelSize: .5, bevelSegments: 3, curveSegments: 6 });
  const artG = new THREE.ShapeGeometry(shape(1.3, 4)); { const p = artG.attributes.position, uv = artG.attributes.uv, w = PB - 1.3; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) - 1.3) / (PH - 2.6)); }
  const artM = Phys({ map: art, color: 0x3a3a3a, toneMapped: false, roughness: .4, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: .8, clearcoat: .35, clearcoatRoughness: .25 });
  // რბილი ნათება გვერდების გარშემო
  const haloT = cnv(512, 192, (g, w, h) => { g.filter = 'blur(20px)'; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(62, 58); g.lineTo(w - 62, 58); g.lineTo(w - 48, h - 58); g.lineTo(48, h - 58); g.closePath(); g.fill(); });
  const haloM = new THREE.MeshBasicMaterial({ map: haloT, color: COLORS.cyan, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  [0, 1].forEach(k => {
    const s = new THREE.Group(); s.rotation.y = k * Math.PI; dock.add(s);
    const t = new THREE.Group(); t.position.set(0, .7, 22.6); t.rotation.x = -.045; s.add(t);
    const pg = new THREE.Mesh(plateG, glowM); pg.castShadow = true; t.add(pg);
    const a = new THREE.Mesh(artG, artM); a.position.z = TH - .5; t.add(a);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(208, 96), haloM); hl.position.set(0, PH / 2, .4); t.add(hl);
  });

  // ---------- მაჩვენებელი ტორსზე ----------
  const PW = 384, PHx = 600, yb = 6.5, yt = 62.5; let lcd = null;
  const paint = (cols) => {
    const g = lcd.image.getContext('2d'); g.fillStyle = '#07080c'; g.fillRect(0, 0, PW, PHx);
    padIcon(g, PW / 2, PHx * .36, 1.32, '2', cols[1]); padIcon(g, PW / 2, PHx * .7, 1.32, '1', cols[0]);
    const gl = g.createLinearGradient(0, 0, PW * .5, PHx * .55); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(1, 'rgba(255,255,255,.05)'); g.fillStyle = gl; g.beginPath(); g.moveTo(0, 0); g.lineTo(PW, 0); g.lineTo(PW, PHx * .3); g.lineTo(0, PHx * .62); g.closePath(); g.fill();
    lcd.needsUpdate = true;
  };
  lcd = cnv(PW, PHx, () => {});
  const wm = 19.2, pn = rounded([[-(halfW(yb) - 1.8), yb, 2], [halfW(yb) - 1.8, yb, 2], [wm, YS, 2], [halfW(yt) - 1.9, yt, 2], [-(halfW(yt) - 1.9), yt, 2], [-wm, YS, 2]], true, 6);
  const pg = new THREE.ShapeGeometry(new THREE.Shape(pn.map(p => new THREE.Vector2(p[0], p[1] - Y0)))); { const p = pg.attributes.position, uv = pg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + wm) / (2 * wm), (p.getY(i) + Y0 - yb) / (yt - yb)); }
  const panel = new THREE.Mesh(pg, Phys({ color: 0x0a0b10, emissive: 0xffffff, emissiveMap: lcd, emissiveIntensity: 1.25, roughness: .16, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .3 }));
  const tilt = Math.atan2(LEAN, TOP - Y0), eg = new THREE.Group(); eg.position.set(-HL - .12, Y0, 0); eg.rotation.z = -tilt; panel.rotation.y = -Math.PI / 2; eg.add(panel); dock.add(eg);

  // ---------- USB-C ბუდე და კაბელი უკანა ტორსზე ----------
  const blk = Phys({ color: 0x111113, roughness: .42, clearcoat: .3 }), steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: .25 });
  const pc = new THREE.Mesh(new RoundedBoxGeometry(17, 6.4, 11, 3, 2.4), blk); pc.position.set(HL + 6, 21, 0); pc.castShadow = true; dock.add(pc);
  const path = new THREE.CatmullRomCurve3([[HL + 13, 21, 0], [HL + 27, 19, 1], [HL + 40, 7, 8], [HL + 42, 2, 28], [HL + 30, 1.9, 52], [HL + 4, 1.9, 66], [36, 1.9, 70], [18, 2.6, 70]].map(p => new THREE.Vector3(...p)));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(path, 90, 1.7, 12), blk); cable.castShadow = true; dock.add(cable);
  const ua = new THREE.Mesh(new RoundedBoxGeometry(24, 7.6, 14, 3, 2.2), blk); ua.position.set(7, 4, 70); ua.castShadow = true; dock.add(ua);
  const um = new THREE.Mesh(new RoundedBoxGeometry(13, 4.5, 12, 2, .5), steel); um.position.set(-10, 4, 70); um.castShadow = true; dock.add(um);
  [-3, 3].forEach(z => { const h = new THREE.Mesh(new THREE.BoxGeometry(2.4, .1, 2.4), dark); h.position.set(-11, 6.28, 70 + z); dock.add(h); });

  // ---------- განათება ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0x4a4a60, .5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-120, 330, 190); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 50, far: 800 }); key.shadow.radius = 6; key.shadow.bias = -.0008; key.shadow.normalBias = .4; scene.add(key);
  const fill = new THREE.DirectionalLight(0xe4e8ff, .9); fill.position.set(220, 160, -240); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(500, 48), new THREE.ShadowMaterial({ opacity: .35 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const pool = cnv(256, 256, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const poolM = new THREE.MeshBasicMaterial({ map: pool, color: COLORS.cyan, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(300, 170), poolM); pl.rotation.x = -Math.PI / 2; pl.position.y = .15; scene.add(pl);

  // ---------- მდგომარეობა ----------
  const cur = new THREE.Color(COLORS.cyan), want = new THREE.Color(COLORS.cyan), names = Object.keys(COLORS); let auto = false, ai = 0, at = 0;
  const RED = '#ff2020', BLUE = '#1f49ff'; let ch = null; paint([BLUE, BLUE]);
  let alive = true, raf = 0, last = 0, nf = 0, slow = 0, vis = true;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.zoom = Math.min(1, cam.aspect / 1.2); if (w < 480) cam.setViewOffset(w, h, 0, h * .085, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(host);
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (!vis || document.hidden || !host.offsetParent) { last = now; return; }
    const raw = now - (last || now), dt = Math.min(.05, raw / 1000); last = now;
    if (raw > 0 && raw < 400) { slow += raw; if (++nf === 24) { if (slow / nf > 23 && ratio > 1) { ratio = Math.max(1, ratio * .8); r.setPixelRatio(ratio); size(); } nf = slow = 0; } }
    if (auto && (at += dt) > 1.5) { at = 0; ai = (ai + 1) % names.length; want.set(COLORS[names[ai]]); opt.onColor && opt.onColor(names[ai]); }
    cur.lerp(want, Math.min(1, dt * 5)); glowM.color.copy(cur); haloM.color.copy(cur); poolM.color.copy(cur);
    if (ch) { ch.t += dt; const one = ch.t > 3.2, two = ch.t > 4.4, k = +one + +two; if (k !== ch.k) { ch.k = k; paint([one ? BLUE : RED, two ? BLUE : RED]); if (two) { ch = null; opt.onCharged && opt.onCharged(); } } }
    panel.material.emissiveIntensity = ch ? 1.05 + Math.sin(now / 260) * .4 : 1.25;
    ctl.update(dt); r.render(scene, cam);
  }
  (async () => {
    await Promise.race([wait, new Promise(z => setTimeout(z, 8000))]); if (!alive) return;
    if (r.compileAsync) await r.compileAsync(scene, cam).catch(() => {}); if (!alive) return;
    r.shadowMap.needsUpdate = true; r.render(scene, cam); await new Promise(z => requestAnimationFrame(z)); if (!alive) return;
    opt.onReady && opt.onReady(); raf = requestAnimationFrame(frame);
  })();
  return {
    color(n) { auto = false; want.set(COLORS[n]); },
    auto() { auto = true; at = 9; },
    charge() { ch = { t: 0, k: -1 }; },
    view(x, y, z) { ctl.autoRotate = false; cam.position.set(x, y, z); ctl.update(); },
    dispose() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(idle); ctl.dispose();
      const seen = new Set(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { if (seen.has(m)) return; seen.add(m); ['map', 'emissiveMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); });
      if (scene.environment) scene.environment.dispose(); r.dispose(); try { r.forceContextLoss(); } catch (e) {} r.domElement.remove();
    }
  };
}
