// Insten სადგამი + Xbox Series S — ნამდვილი 3D (360° ტრიალი). სადგამის ზედაპირი = ორიგინალი ფოტოს გასწორებული ტექსტურა.
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

// სადგამის მარცხენა კონტური (მმ; x — მარცხნიდან მარჯვნივ, z — უკნიდან წინ), ფოტოდან ამოღებული
const L = [[-45.2,-88.3],[-58.2,-84.3],[-65.9,-80.3],[-71.5,-76.3],[-76.2,-72.3],[-80.2,-68.3],[-83.5,-64.3],[-86.5,-60.3],[-89.5,-56.3],[-91.9,-52.3],[-94.2,-48.3],[-96.2,-44.3],[-98.2,-40.3],[-99.9,-36.3],[-101.5,-32.3],[-102.9,-28.3],[-103.9,-24.3],[-105.2,-20.3],[-106.2,-16.3],[-107.2,-12.3],[-107.9,-8.3],[-108.9,-4.3],[-109.2,-0.3],[-109.9,3.7],[-110.2,7.7],[-110.5,11.7],[-110.9,15.7],[-110.9,23.7],[-110.9,31.7],[-110.5,37.7],[-110.2,41.7],[-109.5,45.7],[-108.9,49.7],[-108.2,53.7],[-107.5,57.7],[-106.5,61.7],[-105.5,65.7],[-104.5,69.7],[-103.2,73.7],[-101.9,77.7],[-100.2,81.7],[-98.5,85.7],[-96.5,89.7],[-94.5,93.7],[-92.2,97.7],[-89.5,101.7],[-86.5,105.7],[-83.2,109.7],[-79.5,113.7],[-76.2,117.7],[-72.5,121.7]];
const TEX = { x0: -110.9, x1: 111.1, z0: -90.3, z1: 123.7 }; // top.webp-ის საზღვრები მმ-ში
const SH = 34, BV = 4;          // სადგამის სისქე და კიდის მომრგვალება
const CW = 63.5, CD = 151, CH = 275, CR = 4; // Series S

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

const FILES = ['top', 'panel', 'c-vent', 'c-front', 'c-back'];
// პროდუქტის გვერდზე შესვლისთანავე სურათები წინასწარ ჩამოიტვირთება, რომ 3D დაჭერისას მაშინვე გაიხსნას
export function preload(base = 'img/stand/') { FILES.forEach(f => { const i = new Image(); i.decoding = 'async'; i.src = base + f + '.webp'; }); }

export function mount(host, opt = {}) {
  const lite = matchMedia('(pointer:coarse)').matches; // ტელეფონი: მსუბუქი მასალები და გარჩევადობა
  const Phys = o => { if (!lite) return new THREE.MeshPhysicalMaterial(o); const { clearcoat, clearcoatRoughness, ...k } = o; return new THREE.MeshStandardMaterial(k); };
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, lite ? 1.6 : 2); r.setPixelRatio(ratio);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .9;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(r.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  cam.position.set(480, 420, 650);
  const ctl = new OrbitControls(cam, r.domElement);
  ctl.target.set(0, 128, 10); ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false;
  ctl.minDistance = 420; ctl.maxDistance = 1500; ctl.maxPolarAngle = Math.PI * .49; ctl.rotateSpeed = .8;
  ctl.autoRotate = true; ctl.autoRotateSpeed = 1.6;
  let idle = 0; ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(idle); opt.onTouch && opt.onTouch(); });
  ctl.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => ctl.autoRotate = true, 5000); });

  const loader = new THREE.TextureLoader();
  const waits = [], texs = [];
  const ld = (u, cs = true) => { let ok; waits.push(new Promise(z => ok = z)); const t = loader.load(u, ok, undefined, ok); texs.push(t); if (cs) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; };
  const base = opt.base || 'img/stand/';

  // ---------- სადგამი (ფორმა და რელიეფი ორიგინალი ფოტოებიდან) ----------
  const stand = new THREE.Group(); scene.add(stand);
  const V2 = (x, z) => new THREE.Vector2(x, -z);
  const rr = (P, x0, z0, x1, z1, r) => { P.moveTo(...V2(x0 + r, z0).toArray()); P.lineTo(...V2(x1 - r, z0).toArray()); P.quadraticCurveTo(...V2(x1, z0).toArray(), ...V2(x1, z0 + r).toArray()); P.lineTo(...V2(x1, z1 - r).toArray()); P.quadraticCurveTo(...V2(x1, z1).toArray(), ...V2(x1 - r, z1).toArray()); P.lineTo(...V2(x0 + r, z1).toArray()); P.quadraticCurveTo(...V2(x0, z1).toArray(), ...V2(x0, z1 - r).toArray()); P.lineTo(...V2(x0, z0 + r).toArray()); P.quadraticCurveTo(...V2(x0, z0).toArray(), ...V2(x0 + r, z0).toArray()); return P; };
  const R_ = L.map(([x, z]) => [-x, z]).reverse();
  const outline = [[-45.2, -90.3], ...L, ...R_, [45.2, -90.3]];
  const PK = [[-98.2, -46.3, -51.5, 84.7], [51.5, -46.3, 98.2, 84.7]], PD = 15; // ჯოისტიკის ბუდეები
  const deckShape = () => { const s = new THREE.Shape(outline.map(([x, z]) => V2(x, z))); PK.forEach(p => s.holes.push(rr(new THREE.Path(), ...p, 15))); return s; };
  const planarUV = g => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - TEX.x0) / (TEX.x1 - TEX.x0), 1 - (p.getZ(i) - TEX.z0) / (TEX.z1 - TEX.z0)); return g; };
  const side = Phys({ color: 0x1e1f21, roughness: .6, clearcoat: .15, clearcoatRoughness: .6 });
  const wall = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: .7, side: THREE.DoubleSide });
  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  const body = new THREE.ExtrudeGeometry(deckShape(), { depth: SH - 2 * BV, bevelEnabled: true, bevelThickness: BV, bevelSize: BV, bevelSegments: 5, curveSegments: 10 });
  body.rotateX(-Math.PI / 2); body.translate(0, BV, 0);
  const bodyM = new THREE.Mesh(body, side); bodyM.castShadow = true; bodyM.receiveShadow = true; stand.add(bodyM);
  const topMap = ld(base + 'top.webp');
  const topMat = new THREE.MeshStandardMaterial({ map: topMap, color: 0x9a9a9a, roughness: .72 });
  const topG = planarUV((() => { const g = new THREE.ShapeGeometry(deckShape(), 12); g.rotateX(-Math.PI / 2); return g; })());
  const topM = new THREE.Mesh(topG, topMat); topM.position.y = SH + .2; topM.receiveShadow = true; stand.add(topM);
  PK.forEach(p => {
    const sh = rr(new THREE.Shape(), ...p, 15);
    const w = new THREE.ExtrudeGeometry(sh, { depth: PD, bevelEnabled: false, curveSegments: 10 }); w.rotateX(-Math.PI / 2);
    const wm = new THREE.Mesh(w, [hidden, wall]); wm.position.y = SH - PD + .2; wm.receiveShadow = true; stand.add(wm);
    const f = planarUV((() => { const g = new THREE.ShapeGeometry(sh, 10); g.rotateX(-Math.PI / 2); return g; })());
    const fm = new THREE.Mesh(f, topMat); fm.position.y = SH - PD + .25; fm.receiveShadow = true; stand.add(fm);
    // სამაგრი USB-C კონექტორით
    const sx = Math.sign(p[0]), cx = sx * 75.4;
    const cr = new THREE.Mesh(new RoundedBoxGeometry(30, PD - 4, 52, 3, 3), side); cr.position.set(cx, SH - PD + (PD - 4) / 2, 25); cr.castShadow = cr.receiveShadow = true; stand.add(cr);
    const tg = new THREE.Mesh(new RoundedBoxGeometry(2.6, 7, 8.4, 2, 1.1), new THREE.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 1, roughness: .28 })); tg.position.set(sx * 77.9, SH - 4 + 3.5, 23); stand.add(tg);
  });
  // ცხაურის ამოწეული ჩარჩო
  const trayS = rr(new THREE.Shape(), -40.2, -89, 40.2, 86.7, 5); trayS.holes.push(rr(new THREE.Path(), -34.2, -83, 34.2, 80.7, 2.5));
  const tray = new THREE.ExtrudeGeometry(trayS, { depth: 10, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1, bevelSegments: 3, curveSegments: 8 }); tray.rotateX(-Math.PI / 2);
  const trayM = new THREE.Mesh(tray, side); trayM.position.y = SH; trayM.castShadow = trayM.receiveShadow = true; stand.add(trayM);
  // LED-ინდიკატორი (წითელი — იტენება, მწვანე — დატენილია)
  const iconT = tex(512, 128, (g, w, h) => {
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, w, h);
    const pad = (x, col) => { g.save(); g.translate(x, h / 2); g.strokeStyle = col; g.lineWidth = 7; g.shadowColor = col; g.shadowBlur = 14; g.beginPath(); g.moveTo(-34, -16); g.quadraticCurveTo(0, -26, 34, -16); g.quadraticCurveTo(52, 22, 34, 26); g.quadraticCurveTo(16, 20, 0, 12); g.quadraticCurveTo(-16, 20, -34, 26); g.quadraticCurveTo(-52, 22, -34, -16); g.stroke(); g.restore(); };
    pad(w * .36, '#36e06b'); pad(w * .64, '#ff3b3b');
  });
  const pill = new THREE.Mesh(new RoundedBoxGeometry(68, 3, 18, 4, 1.4), Phys({ color: 0x0a0a0b, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 }));
  pill.position.set(1, SH + 1.4, 104.3); pill.receiveShadow = true; stand.add(pill);
  const iconM = new THREE.MeshBasicMaterial({ map: iconT, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false });
  const icons = new THREE.Mesh(new THREE.PlaneGeometry(64, 16), iconM); icons.rotation.x = -Math.PI / 2; icons.position.set(1, SH + 3, 104.3); stand.add(icons);
  // წინა პანელი: 3 USB + ჩამრთველი (ფოტოდან)
  const pMap = ld(base + 'panel.webp');
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(101.8, 28.5), new THREE.MeshStandardMaterial({ map: pMap, roughness: .5, emissive: 0xffffff, emissiveMap: pMap, emissiveIntensity: .08 }));
  panel.position.set(3.9, SH / 2 - 1, 121.7 + BV + .35); stand.add(panel);
  const ledM = new THREE.MeshBasicMaterial({ color: 0x2f8cff, transparent: true, opacity: 0 });
  const led = new THREE.Mesh(new THREE.PlaneGeometry(70, 1.6), ledM); led.position.set(3.9, 3.2, 121.7 + BV + .4); stand.add(led);
  // კაბელი USB-ით
  const path = new THREE.CatmullRomCurve3([[30, SH * .6, -95], [52, 10, -104], [92, 3, -96], [118, 3, -62], [133, 3, -20], [140, 3, 15], [141, 3, 30]].map(p => new THREE.Vector3(...p)));
  const blackP = Phys({ color: 0x111113, roughness: .4, clearcoat: .3 });
  const cable = new THREE.Mesh(new THREE.TubeGeometry(path, 80, 2.1, 12), blackP); cable.castShadow = true; stand.add(cable);
  const plug = new THREE.Group(); plug.position.set(141, 4.2, 30); stand.add(plug);
  const pb = new THREE.Mesh(new RoundedBoxGeometry(13, 8, 26, 3, 2.5), blackP); pb.position.z = 13; pb.castShadow = true; plug.add(pb);
  const metal = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 13), new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: .25 })); metal.position.z = 32; plug.add(metal);

  // ---------- Xbox Series S (ზედაპირები ნამდვილი ფოტოებიდან) ----------
  const con = new THREE.Group(); scene.add(con);
  const white = Phys({ color: 0xf1f1ef, roughness: .5, clearcoat: .1, clearcoatRoughness: .6 });
  const cb = new THREE.Mesh(new RoundedBoxGeometry(CW, CH, CD, 8, CR), white); cb.position.y = CH / 2; cb.castShadow = true; cb.receiveShadow = true; con.add(cb);
  const face = (file, w, h, pos, ry) => {
    const m = ld(base + file); m.repeat.set(1 - 2 * CR / w, 1 - 2 * CR / h); m.offset.set(CR / w, CR / h);
    const mat = new THREE.MeshStandardMaterial({ map: m, roughness: .5, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .1, polygonOffset: true, polygonOffsetFactor: -2 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * CR, h - 2 * CR), mat); p.position.set(...pos); p.rotation.y = ry; p.receiveShadow = true; con.add(p); return p;
  };
  face('c-vent.webp', CD, CH, [-CW / 2 - .05, CH / 2, 0], -Math.PI / 2);
  face('c-front.webp', CW, CH, [0, CH / 2, CD / 2 + .05], 0);
  face('c-back.webp', CW, CH, [0, CH / 2, -CD / 2 - .05], Math.PI);
  const topT = tex(512, 1200, (g, w, h) => { g.fillStyle = '#f1f1ef'; g.fillRect(0, 0, w, h); const s = 13; for (let y = 40; y < h - 40; y += s) for (let x = 36 + ((y / s | 0) % 2) * s / 2; x < w - 36; x += s) { g.fillStyle = '#3a3b3e'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } });
  const topP = new THREE.Mesh(new THREE.PlaneGeometry(CW - 2 * CR, CD - 2 * CR), new THREE.MeshStandardMaterial({ map: topT, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
  topP.rotation.x = -Math.PI / 2; topP.position.y = CH + .05; con.add(topP);
  const CON_Y = SH; con.position.set(0, CON_Y, 0);

  // ---------- განათება ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a6a6a, .55));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(260, 700, 420); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -320, right: 320, top: 320, bottom: -320, near: 100, far: 1800 }); key.shadow.radius = 6; key.shadow.bias = -.0006;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, .8); fill.position.set(-500, 300, -200); scene.add(fill);
  const glow = new THREE.PointLight(0xff5a2a, 0, 420, 1.6); glow.position.set(0, 160, 0); scene.add(glow);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(900, 64), new THREE.ShadowMaterial({ opacity: .28 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const blobT = tex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.55, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(330, 320), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(0, .3, 15); scene.add(blob);

  // ---------- ჰაერი და მტვერი ----------
  const dotT = tex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const NA = 150, ND = 40;
  const mkPts = (n, size, blending) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotT, vertexColors: true, transparent: true, depthWrite: false, blending, sizeAttenuation: true })); p.frustumCulled = false; scene.add(p); return p;
  };
  const airP = mkPts(NA, 4.5, THREE.AdditiveBlending), dustP = mkPts(ND, 5, THREE.NormalBlending);
  const air = Array.from({ length: NA }, () => ({ life: 0 })), dust = Array.from({ length: ND }, () => ({ life: 0 }));
  const spawnAir = a => { const s = Math.random() < .5 ? -1 : 1, onX = Math.random() < .6; a.x = onX ? s * (CW / 2 + 4 + Math.random() * 10) : (Math.random() - .5) * CW; a.z = onX ? (Math.random() - .5) * CD : s * (CD / 2 + 4 + Math.random() * 10); a.y = SH + 12; a.v = 70 + Math.random() * 80; a.life = 1; a.ph = Math.random() * 7; };
  const spawnDust = d => { const ang = Math.random() * Math.PI * 2; d.x = Math.cos(ang) * 30; d.z = Math.sin(ang) * 70; d.y = SH + 4 + Math.random() * 20; d.vx = Math.cos(ang) * (60 + Math.random() * 70); d.vz = Math.sin(ang) * (60 + Math.random() * 70); d.vy = 10 + Math.random() * 30; d.life = 1; };

  let on = false, cool = 0, dirty = true, alive = true, raf = 0, last = 0, nf = 0, slow = 0, odd = 0, drop = null, run = 0;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const fit = Math.max(1, .75 / cam.aspect); cam.zoom = 1 / fit; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  let vis = true; const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(host);

  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (!vis || document.hidden || !host.offsetParent) { last = now; return; }
    const raw = now - (last || now), dt = Math.min(.05, raw / 1000); last = now;
    // სუსტ მოწყობილობაზე გარჩევადობა თვითონ იკლებს, რომ მოძრაობა გლუვი დარჩეს
    if (raw > 0 && raw < 400) { slow += raw; if (++nf === 24) { if (slow / nf > 23 && ratio > 1) { ratio = Math.max(1, ratio * .8); r.setPixelRatio(ratio); size(); } nf = slow = 0; } }
    cool += ((on ? 1 : 0) - cool) * Math.min(1, dt * 1.1);
    if (drop) { drop.t += dt; const k = Math.min(1, drop.t / 1.4); if (!lite || (odd ^= 1) || k >= 1) r.shadowMap.needsUpdate = true; const e = k < 1 ? 1 - Math.pow(1 - k, 3) : 1, b = k > .82 ? Math.sin((k - .82) / .18 * Math.PI) * 3 : 0; con.position.y = CON_Y + 260 * (1 - e) + b; if (k >= 1) { const f = drop.done; drop = null; con.position.y = CON_Y; f && f(); } }
    // ფერი: ცხელი (ნარინჯისფერი) → გრილი (ცისფერი)
    const hot = 1 - cool; glow.color.setRGB(1 * hot + .25 * cool, .35 * hot + .8 * cool, .15 * hot + 1 * cool); glow.intensity = (hot * 9000 + cool * 5000) * (.85 + Math.sin(now / 380) * .15 * hot);
    ledM.opacity = .15 + cool * .85;
    const ap = airP.geometry.attributes.position.array, ac = airP.geometry.attributes.color.array;
    for (let i = 0; i < NA; i++) {
      const a = air[i];
      if (a.life <= 0) { if (on && !drop && Math.random() < dt * 4) spawnAir(a); else { ap[i * 3 + 1] = -999; continue; } }
      a.y += a.v * dt; a.life -= dt * (on ? .42 : 1.5); const h = (a.y - SH) / CH;
      if (h > 1.15 || a.life <= 0) { a.life = 0; ap[i * 3 + 1] = -999; continue; }
      const sw = Math.sin(a.y / 22 + a.ph) * 3;
      ap[i * 3] = a.x + (Math.abs(a.x) > CW / 2 ? Math.sign(a.x) * sw : sw); ap[i * 3 + 1] = a.y; ap[i * 3 + 2] = a.z + (Math.abs(a.z) > CD / 2 ? Math.sign(a.z) * sw : 0);
      const f = Math.min(1, a.life * 1.4) * Math.min(1, (1.15 - h) * 3) * .45; ac[i * 3] = .1 * f; ac[i * 3 + 1] = .75 * f; ac[i * 3 + 2] = 1 * f;
    }
    airP.geometry.attributes.position.needsUpdate = airP.geometry.attributes.color.needsUpdate = true;
    const dp = dustP.geometry.attributes.position.array, dc = dustP.geometry.attributes.color.array;
    for (let i = 0; i < ND; i++) {
      const d = dust[i];
      if (d.life <= 0) { if (on && !drop && Math.random() < dt * 1.2) spawnDust(d); else { dp[i * 3 + 1] = -999; continue; } }
      d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt; d.life -= dt * .7;
      if (d.life <= 0) { dp[i * 3 + 1] = -999; continue; }
      dp[i * 3] = d.x; dp[i * 3 + 1] = d.y; dp[i * 3 + 2] = d.z; dc[i * 3] = .78; dc[i * 3 + 1] = .72; dc[i * 3 + 2] = .6;
    }
    dustP.material.opacity = .9; dustP.geometry.attributes.position.needsUpdate = dustP.geometry.attributes.color.needsUpdate = true;
    ctl.update(dt);
    r.render(scene, cam);
    opt.onFrame && opt.onFrame(cool);
  }
  // ჯერ ყველა სურათი და შეიდერი მზადდება, ერთი კადრი უხილავად იხატება და მხოლოდ მერე ჩნდება
  const tick = () => new Promise(z => requestAnimationFrame(z));
  (async () => {
    await Promise.race([Promise.all(waits), new Promise(z => setTimeout(z, 8000))]);
    for (const t of texs) { if (!alive) return; if (t.image) { r.initTexture(t); await tick(); } }
    if (!alive) return;
    if (r.compileAsync) await r.compileAsync(scene, cam).catch(() => {});
    if (!alive) return;
    r.shadowMap.needsUpdate = true; r.render(scene, cam); await tick(); if (!alive) return;
    con.position.y = CON_Y + 260; r.shadowMap.needsUpdate = true; r.render(scene, cam); await tick(); if (!alive) return;
    opt.onReady && opt.onReady(); last = 0; raf = requestAnimationFrame(frame);
  })();

  const api = {
    get cool() { return cool; },
    setFan(v) { on = v; },
    play(done) { const id = ++run; on = false; cool = 0; air.forEach(a => a.life = 0); dust.forEach(d => d.life = 0); drop = { t: 0, done: () => id === run && done && done() }; },
    land() { drop = null; r.shadowMap.needsUpdate = true; con.position.y = CON_Y; },
    dispose() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(idle); ctl.dispose();
      const seen = new Set();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { if (seen.has(m)) return; seen.add(m); ['map', 'emissiveMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); });
      if (scene.environment) scene.environment.dispose();
      r.dispose(); try { r.forceContextLoss(); } catch (e) {} r.domElement.remove();
    }
  };
  return api;
}
