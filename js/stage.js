/* Palco 3D: montaria, cavaleiro, chao que corre, particulas e projeteis. Gerado do visualizador do projeto. */
function makeStage(first) {
let stage = first, cur, beast, anim = 'idle', yaw = 42, pitch = 13, zoom = 1, t0 = 0, clock = 0, from = null, blend = 1, dist = 0, last = null, scroll = 0, kitNow = {};
let opt = { rider: true, saddle: true, lantern: true, ejector: true };
const INFO = {
  war_wolf: ['#a9c4cf',['#5f7f4a','#6b8c52','#557343'],115,20],
  war_ram: ['#b7d0de',['#8a8f8f','#979c9b','#7b8080'],115,21],
  war_buffalo: ['#9fc6dc',['#7f9a4a','#8ba754','#728b41'],140,21],
  terror_bird: ['#e2c88c',['#a59a4c','#b1a656','#978c43'],140,26],
  great_stag: ['#a7c6b6',['#5b7a43','#67874b','#50703c'],165,34],
  giant_elk: ['#b3c7cb',['#5f7350','#6b7f5a','#546747'],205,30],
  war_horse: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],165,32],
  giant_spider: ['#4a5560',['#6c6c6c','#787878','#606060'],150,17],
  sand_scorpion: ['#f0cf96',['#dcc98e','#e6d59c','#cfbb7f'],175,24],
  night_scorpion: ['#1b2140',['#6d6857','#777260','#625d4d'],175,24],
  nether_draken: ['#5a1c18',['#6b2a28','#7a3331','#5b2220'],195,28],
  war_eagle: ['#8fc3ea',['#8a8f8f','#979c9b','#7b8080'],150,20],
  phantom: ['#262b52',['#3c5a3c','#456644','#334e34'],185,10],
  war_turtle: ['#9fd3e0',['#dccb90','#e6d69e','#cfbd80'],165,18],
  dolphin: ['#8fd0e6',['#d8c78c','#e2d298','#cbb97e'],135,12],
  horse: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],115,22],
  donkey: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],115,21],
  camel: ['#f0cf96',['#dcc98e','#e6d59c','#cfbb7f'],140,28],
  pig: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],100,19],
  polar_bear: ['#bcd9ea',['#bccdd4','#c8d7dd','#aec1c9'],140,20],
  strider: ['#4a1512',['#d9581a','#f08a24','#b83c12'],140,28],
  happy_ghast: ['#8fc3ea',['#6f9a4a','#7ba754','#658d43'],330,56],
  nautilus: ['#1f5f96',['#5d7f8f','#688b9b','#527282'],125,20]};
const ren = new THREE.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); stage.prepend(ren.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 3000), amb = new THREE.AmbientLight(0xffffff, .74), sun = new THREE.DirectionalLight(0xffffff, .5); sun.position.set(3, 6, -4); scene.add(amb, sun);
const holder = new THREE.Group(); scene.add(holder);
const holderOut = 0;
const riderB = new Beast('rider'), reins = new Reins(scene), caps = new Captives(), trails = new Trails(scene); caps.add(holder);
// som, poeira do passo e tremor
const sfx = new Sfx(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PUFF = { terror_bird: [13,3.8,1], war_buffalo: [6,4.4,.7] }; let shake = 0, talk = 1, puffed = false;
function cue(m, u, dt, rest) {
  shake *= Math.exp(-dt*8); sfx.poll(); if (dt <= 0) return; const [step, w, voice, effort] = VOICE[cur], was = last === null ? -1 : last, an = beast.data.anim[anim], hit = p => !rest && (u >= was ? u > p && was <= p : an.loop && (p > was || p < u)), run = /^(run|charge|boost)$/.test(anim), P = 1.25-w*.35;
  for (const [p, bone] of footfalls(beast, anim)) if (hit(p)) {
    sfx.play(step, w*(run ? 1 : .55), step === 'heavy' ? 1.3-w*.3 : 1.18-w*.22, .045); const f = PUFF[cur]; if (cur === 'war_buffalo') shake = Math.max(shake, run ? 1 : 0);
    if (f && run) { const q = beast.bones[bone].g; q.updateWorldMatrix(true, false); const at = q.getWorldPosition(new THREE.Vector3()); at.y = 1.5; for (let i = 0; i < f[0]; i++) { const r = Math.random; spawn('dust', at, new THREE.Vector3((r()-.5)*46, 16+r()*34*f[2], 40+r()*110*f[2]), .35+r()*.35, f[1]*(.7+r()*.6), 46); } }
  }
  for (const [p, s] of (OWNCUE[cur] || {})[anim] || CUES[anim] || []) if (hit(p)) { sfx.play(s === 'voice' ? voice : s === 'effort' ? effort : s, 1, 1); if (s === 'slam') shake = 2.4; if (s === 'roar') shake = 1.6;
    if (s === 'stampf') { shake = 2.2; for (const n of ['leg_fl_low','leg_fr_low']) { const at = beast.bones[n].g.getWorldPosition(new THREE.Vector3()); at.y = 1.5; for (let i = 0; i < 12; i++) { const r = Math.random; spawn('dust', at, new THREE.Vector3((r()-.5)*90, 14+r()*40, (r()-.6)*90), .4+r()*.35, 4.2, 60); } } } }
  // enquanto ruge, a cena treme
  if (anim === 'bellow' && cur === 'nether_draken' && !rest && u > .3 && u < .8) shake = Math.max(shake, .9);
  if (!rest) { if (/glide/.test(anim)) sfx.loop('wind', .35); if (m.fx === 'wind') sfx.loop('wind', 1); if (m.trail && u > .28 && u < .74) sfx.loop('wind', 1.2); if (m.water) sfx.loop('water', .5); if (m.fx === 'fire' && u > (m.fxw || [0])[0] && u < (m.fxw || [0,1])[1]) sfx.loop('fire', 1); if (m.fx === 'web' && u > (m.fxw || [0])[0] && u < (m.fxw || [0,1])[1]) sfx.loop('web', 1); if (m.fx === 'sand' && ((u > .08 && u < .42) || (u > .68 && u < .88))) sfx.loop('sand', 1); }
  // fala sozinho de vez em quando
  if (an.loop && !CUES_VOICE.has(anim) && (talk -= dt) <= 0) { talk = 6+Math.random()*6; sfx.play(/charge|boost/.test(anim) ? effort : voice, .8); }
}
const CUES_VOICE = new Set(['shiver']);
// chao em pixel, arvores/pedras de cubos que passam para dar velocidade
const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gt = new THREE.CanvasTexture(gc); gt.magFilter = gt.minFilter = THREE.NearestFilter; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(24, 24);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1536, 1536), new THREE.MeshLambertMaterial({ map: gt })); ground.rotation.x = -Math.PI/2; scene.add(ground);
const rocks = new THREE.Group(); scene.add(rocks); const rockM = [0,1].map(() => new THREE.MeshLambertMaterial());
let seed = 7; const rnd = () => (seed = seed*16807 % 2147483647) / 2147483647;
for (let i = 0; i < 26; i++) { const g = new THREE.Group(), h = 1 + (rnd()*3|0), x = (rnd()<.5?-1:1) * (90 + rnd()*330); for (let k = 0; k < h; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(16,16,16), rockM[k === h-1 ? 1 : 0]); m.position.set((k%2)*0, 8+k*16, 0); g.add(m); if (rnd() < .4) { const n = m.clone(); n.position.set(16, 8, 0); g.add(n); } } g.position.set(Math.round(x/16)*16, 0, Math.round((rnd()*900-450)/16)*16); rocks.add(g); }
const water = new THREE.Mesh(new THREE.PlaneGeometry(1536, 1536), new THREE.MeshLambertMaterial({ color: '#2f7fc4', transparent: true, opacity: .62, depthWrite: false })); water.rotation.x = -Math.PI/2; scene.add(water);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(17, 10), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false })); shadow.rotation.x = -Math.PI/2; scene.add(shadow);
const wall = new THREE.Mesh(new THREE.BoxGeometry(128, 256, 128), new THREE.MeshLambertMaterial({ map: gt.clone() })); wall.material.map.image = gc; wall.material.map.repeat.set(2, 4); wall.position.set(0, 128, -64); scene.add(wall);
// particulas de cubo
const parts = [], pg = new THREE.BoxGeometry(1,1,1), PC = { fire: ['#fff0a0','#ffb03a','#f0761c','#a82a10','#3a2622'], web: ['#ffffff','#e4e4e4','#cfcfcf'], sand: ['#e6d59c','#cfbb7f','#b9a468'], dust: ['#b9ad93','#a39880'], venom: ['#b8f05a','#7cc93a','#4a8a22'], spit: ['#f3f0d8','#d9d3ae'], bubble: ['#dff6ff','#9fdcf2'], smoke: ['#6a6460','#4a4643','#8a8580'], spark: ['#ffd36a','#ff9a2e','#d4501a'], wind: ['#ffffff','#e8f4fb','#cfe6f3'], steam: ['#f4f1ea','#d8d3ca','#b3ada4','#8d877f'], fume: ['#b9afa8','#8a807b','#5f5754','#3f3a39'], boom: ['#fff6c8','#ffb03a','#f0761c','#6a6460','#3a3634'], splash: ['#ffffff','#bfe4f5','#6db4de'], ring: ['#b9ad93','#a39880'] };
const pm = {}; for (const k in PC) pm[k] = PC[k].map(c => new THREE.MeshBasicMaterial({ color: c }));
for (let i = 0; i < 170; i++) { const m = new THREE.Mesh(pg, pm.fire[0]); m.visible = false; scene.add(m); parts.push({ m, life: 0 }); }
const V = new THREE.Vector3(), Q = new THREE.Quaternion();
function spawn(k, p, v, life, size, grav) { const q = parts.find(o => o.life <= 0); if (!q) return; Object.assign(q, { k, life, max: life, v, size, grav }); q.m.position.copy(p); q.m.visible = true; }
function fx(meta, u, dt, sp) {
  if (!meta.fx || dt <= 0) return; const w = meta.fxw || [0, 1], r = Math.random, n = r;
  const at = (b, x, y, z) => { const o = beast.bones[b].g; o.updateWorldMatrix(true, false); return o.localToWorld(new THREE.Vector3(x, y, z)); };
  if ((meta.fx === 'fire' || meta.fx === 'web') && u > w[0] && u < w[1]) { const web = meta.fx === 'web', b = web ? 'head' : 'jaw', a = at(b, 0, web ? 0 : 1, web ? -9 : -12), d = at(b, 0, web ? 2 : 0, web ? -40 : -40).sub(a).normalize(); for (let i = 0; i < (web ? 2 : 3); i++) { const s = web ? 190 : 110 + r()*50, j = web ? 8 : 26; spawn(meta.fx, a, new THREE.Vector3(d.x*s+(r()-.5)*j, d.y*s+(r()-.5)*j, d.z*s+(r()-.5)*j), web ? .45 : .4+r()*.25, web ? 2.4 : 3.2, web ? 40 : -30); } }
  const hit = k => u > k && (last || 0) <= k;
  if (meta.fx === 'venom' && hit(.56)) { const a = at('sting2', 0, 0, 7.5); for (let i = 0; i < 14; i++) spawn('venom', a, new THREE.Vector3((r()-.5)*70, 20+r()*45, (r()-.7)*60), .5+r()*.2, 2.4, 170); }
  if (meta.fx === 'spit' && u > w[0] && u < w[1]) { const a = at('head', 0, 0, -12); for (let i = 0; i < 2; i++) spawn('spit', a, new THREE.Vector3((r()-.5)*14, 14+r()*10, -170), .5, 2.6, 90); }
  if (meta.fx === 'bubble' && u > .28 && u < .6) spawn('bubble', V.set((r()-.5)*10, 20+r()*8, 14), new THREE.Vector3((r()-.5)*20, 22, 80), .7, 3, -30);
  if (meta.fx === 'shell') for (const [q, h, s] of [['_r', .12, 1], ['_l', .55, -1]]) if (hit(h) && opt.saddle && opt.ejector) { const a = at('ejector'+q, s*2, 0, -22); shoot('ball', a, new THREE.Vector3(0, -34, -230)); for (let i = 0; i < 8; i++) spawn('smoke', a, new THREE.Vector3((r()-.5)*40, r()*26, -20-r()*40), .5, 6, -10); }
  if (meta.fx === 'tnt') for (const [k, x, z] of [[.24,-6,-5],[.4,6,3],[.56,-5,6]]) if (hit(k) && opt.saddle) shoot('tnt', at('bay', x, -12, z), new THREE.Vector3(0, -20, 0));
  if (meta.fx === 'sand' && ((u > .08 && u < .42) || (u > .68 && u < .88))) for (let i = 0; i < 3; i++) spawn('sand', V.set((r()-.5)*44, 1, (r()-.5)*50), new THREE.Vector3((r()-.5)*50, 40+r()*50, (r()-.5)*50), .5+r()*.3, 3, 190);
  if (meta.fx === 'dust' && r() < .7) spawn('dust', V.set((r()-.5)*16, 1, 10+r()*8), new THREE.Vector3((r()-.5)*16, 14+r()*14, 60), .4, 3, 30);
  if (meta.fx === 'wind') for (const d of [1, -1]) if (r() < .55) spawn('wind', V.set(d*(26+r()*18), 62+(r()-.5)*66, -40+r()*20), new THREE.Vector3(d*8, 0, 230+r()*60), .5+r()*.2, 2.6, 0);
  if (meta.fx === 'ring' && u > .59 && last < .59) for (let i = 0; i < 34; i++) { const a = i/34*6.28; spawn('ring', V.set(Math.sin(a)*14, 2, -10+Math.cos(a)*14), new THREE.Vector3(Math.sin(a)*120, 26+r()*16, Math.cos(a)*120), .45, 4, 90); }
  if (meta.fx === 'splash' && ((u > .1 && last <= .1) || (u > .84 && last <= .84))) for (let i = 0; i < 36; i++) spawn('splash', V.set((r()-.5)*22, 11, (r()-.5)*34), new THREE.Vector3((r()-.5)*70, 60+r()*70, (r()-.5)*70), .7, 3, 230);
}
// bufada: depois de correr um pouco, fumaca pelas duas narinas a cada passada; quem respira fogo solta brasa junto
let puffT = 0;
function snort(s, run, dt) {
  if (!s || dt <= 0 || run < s.after) { puffT = 0; return; }
  puffT += dt; const u = puffT % s.every; if (u > .26) { puffed = false; return; } if (!puffed) { puffed = true; sfx.play('snort', .45, s.ember ? .75 : .95); } const r = Math.random, h = beast.bones.head, k = 1-u/.26;
  h.g.updateWorldMatrix(true, false); for (const d of [1, -1]) { const p = h.g.localToWorld(new THREE.Vector3(-d*s.at[0], s.at[1]-h.piv[1], s.at[2]-h.piv[2])); for (let i = 0; i < 2; i++) if (r() < dt*60*.62) { const e = s.ember && r() < .16; spawn(e ? 'spark' : s.ember ? 'fume' : 'steam', p, new THREE.Vector3(-d*(12+r()*20), 5+r()*15, 24+r()*62), .4+r()*.65, e ? 1 : 1.2+r()*1.7, -26); } }
}
// projeteis: bola de fogo e TNT
const shots = [], ballM = pm.fire[1], tc = document.createElement('canvas'); tc.width = tc.height = 8; { const x = tc.getContext('2d'); x.fillStyle = '#d1402e'; x.fillRect(0,0,8,8); x.fillStyle = '#eeeadd'; x.fillRect(0,3,8,3); x.fillStyle = '#2a2320'; x.fillRect(2,4,1,1); x.fillRect(4,4,2,1); } const tt = new THREE.CanvasTexture(tc); tt.magFilter = tt.minFilter = THREE.NearestFilter; const tntM = new THREE.MeshLambertMaterial({ map: tt });
for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(pg, tntM); m.visible = false; scene.add(m); shots.push({ m, on: false }); }
function shoot(kind, p, v) { const q = shots.find(o => !o.on); if (!q) return; q.on = true; q.kind = kind; q.v = v; q.age = 0; q.m.material = kind === 'tnt' ? tntM : ballM; q.m.scale.setScalar(kind === 'tnt' ? 15 : 9); q.m.position.copy(p); q.m.visible = true; sfx.play(kind === 'tnt' ? 'drop' : 'launch'); }
function boom(p, n, s) { sfx.play('boom', n > 20 ? 1 : .6, n > 20 ? 1 : 1.3); for (let i = 0; i < n; i++) { const a = Math.random()*6.28, e = Math.random(), k = s*(.4+Math.random()*.6); spawn('boom', p, new THREE.Vector3(Math.sin(a)*k, e*k*1.1+10, Math.cos(a)*k), .5+Math.random()*.35, 8, 40); } }
function fly(dt) { for (const q of shots) if (q.on) { q.age += dt; if (q.kind === 'tnt') q.v.y -= 260*dt; q.m.position.addScaledVector(q.v, dt); if (q.kind === 'tnt') q.m.rotation.y += dt*2; else { q.m.rotation.z += dt*9; if (Math.random() < .7) spawn('fire', q.m.position, new THREE.Vector3((Math.random()-.5)*20, 8, (Math.random()-.5)*20), .3, 5, 0); } if (q.m.position.y < 7 || q.age > 1.6) { q.on = false; q.m.visible = false; boom(V.copy(q.m.position), q.kind === 'tnt' ? 34 : 14, q.kind === 'tnt' ? 150 : 80); } } }
function tick(dt) { fly(dt); for (const q of parts) if (q.life > 0) { q.life -= dt; if (q.life <= 0) { q.m.visible = false; continue; } q.v.y -= q.grav*dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < .5) { q.m.position.y = .5; q.v.multiplyScalar(.6); } const f = 1-q.life/q.max, c = pm[q.k]; q.m.material = c[Math.min(c.length-1, f*c.length|0)]; q.m.scale.setScalar(Math.max(1, Math.round(q.size*(q.k === 'fire' ? .7+f*1.5 : q.k === 'steam' || q.k === 'fume' ? .7+f*1.3 : 1.1-f*.5)))); } }

function gear() { const m = beast.data.meta[anim] || {}; beast.show(opt); riderB.group.visible = opt.rider && opt.saddle && !m.nor; }
function play(a) { if (!beast.data.anim[a]) a = Object.keys(beast.data.anim)[0]; from = beast.lastPose || null; blend = from ? 0 : 1; anim = a; t0 = clock; last = null; parts.forEach(q => { q.life = 0; q.m.visible = false; }); shots.forEach(q => { q.on = false; q.m.visible = false; }); gear(); }
function open(n, kit) {
  if (cur !== n) { cur = n; const [sky, gr, d] = INFO[n]; if (beast) { holder.remove(beast.group); beast.dispose(); }
    beast = new Beast(n); holder.add(beast.group); beast.bones.seat.g.add(riderB.group); reins.reset(); zoom = 1; anim = 'idle'; kitNow = {};
    const c = new THREE.Color(sky); scene.background = c; scene.fog = new THREE.Fog(c, 130+d, 420+d*1.7); const night = n === 'night_scorpion' || n === 'phantom'; amb.intensity = night ? .5 : .66; amb.color.set(night ? '#aab8ff' : '#ffffff'); sun.intensity = night ? .34 : .62;
    const h = c.getHSL({}), a = new THREE.Color().setHSL(h.h, Math.max(.3, h.s), Math.max(.68, h.l)); document.documentElement.style.setProperty('--sky', '#'+a.getHexString());
    const x = gc.getContext('2d'); seed = 11; for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { const v = rnd(); x.fillStyle = gr[v < .58 ? 0 : v < .8 ? 1 : 2]; x.fillRect(i, j, 1, 1); } gt.needsUpdate = true; wall.material.map.needsUpdate = true; rockM[0].color.set(gr[2]); rockM[1].color.set(gr[0]); gear(); }
  armor(kit || {});
}
function armor(kit) { if (JSON.stringify(kit) === JSON.stringify(kitNow)) return; kitNow = { ...kit }; beast.armor(kitNow); }
const pts = new Map(); let pinch = 0; const cv = ren.domElement;
cv.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { const p = pts.get(e.pointerId); if (!p) return; if (pts.size === 1) { yaw += (e.clientX-p[0])*.5; pitch = Math.max(-4, Math.min(70, pitch+(e.clientY-p[1])*.35)); } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (pinch) zoom = Math.max(.45, Math.min(2, zoom*pinch/d)); pinch = d; } };
cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); pinch = 0; };
cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.shiftKey) return; e.preventDefault(); zoom = Math.max(.45, Math.min(2, zoom*(1+e.deltaY*.002))); }, { passive: false });

function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w/h;
  // no topo, o texto fica a esquerda (ou em cima, no celular) e o bicho no resto
  if (stage.id === 'stage') { if (w > 900) cam.setViewOffset(w, h, -w*.17, -h*.02, w, h); else cam.setViewOffset(w, h, 0, -h*.17, w, h); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
const ro = new ResizeObserver(size); ro.observe(stage);
function frame(dt) {
  const m = beast.data.meta[anim] || {}, an = beast.data.anim[anim], L = an.animation_length; clock += dt; let t = clock-t0, rest = 0;
  if (!an.loop) { t = t % (L+.7); if (t > L) rest = 1; }
  const u = Math.min(1, (an.loop ? t % L : t)/L); let P = beast.sample(anim, rest ? L : t);
  if (blend < 1) { blend = Math.min(1, blend+dt/.18); P = mix(from, P, blend*blend*(3-2*blend)); }
  beast.pose(P); beast.lastPose = P;
  const alt = m.alt || 0, wt = !!m.water, sp = (m.speed || 0)*16; scroll += (rest ? sp*.4 : sp)*dt;
  holder.position.y = alt-(calm ? 0 : Math.abs(Math.sin(clock*60))*shake*.35); holder.rotation.x = m.wall ? Math.PI/2 : 0; if (m.wall) holder.position.set(0, 58, 0); wall.visible = !!m.wall; wall.material.map.offset.y = m.wall ? scroll/64 : 0;
  const deep = m.water === 2, gy = deep ? 0 : wt ? -46 : 0; ground.position.y = gy; water.visible = wt && !deep; water.position.y = 11.5; rocks.position.y = gy;
  caps.update(beast, holder, m, rest ? 1+(t-L)/L : u, L, clock); if (caps.landed) sfx.play('land'); if (caps.landed) for (let i = 0; i < 12; i++) spawn('dust', V.copy(caps.landed).add(holder.position), new THREE.Vector3((Math.random()-.5)*70, 14+Math.random()*24, (Math.random()-.5)*70), .5, 4, 60);
  trails.update(beast, rest ? null : m.trail, u, sp, dt);
  reins.update(beast, riderB, opt.saddle, riderB.group.visible);
  const g = m.wall ? 0 : scroll; gt.offset.y = g/64; rocks.children.forEach(r => { r.userData.z ??= r.position.z; r.position.z = ((r.userData.z+g+450) % 900+900) % 900-450; r.visible = !m.wall; });
  const big = cur === 'happy_ghast'; shadow.visible = !m.wall && (!wt || deep); shadow.position.y = .3; shadow.scale.setScalar(big ? 2.7 : alt ? 1.5 : 1.05);
  cue(m, u, dt, rest); if (!rest) fx(m, u, dt); snort(m.snort, clock-t0, dt); last = rest ? 1 : u; tick(dt);
  const D = INFO[cur], por = Math.max(1, 1.15/cam.aspect), far = /leap|jump|dive|takeoff|swoop|gore|toss/.test(anim), ry = P.root && P.root.position ? P.root.position[1] : 0, d = D[2]*zoom*por*(m.wall ? 1.45 : far ? 1.42 : alt > 20 ? 1.2 : 1.12), y = yaw*R, p = pitch*R, cy = m.wall ? 62 : D[3]+alt+8+(far ? Math.max(0, ry)*.6 : 0);
  cam.position.set(Math.sin(y)*Math.cos(p)*d, Math.max(4, cy+Math.sin(p)*d), -Math.cos(y)*Math.cos(p)*d); if (m.wall) cam.position.set(Math.sin(y+1.1)*Math.cos(p)*d, cy+Math.sin(p)*d, Math.abs(Math.cos(y+1.1)*Math.cos(p)*d)+10); cam.lookAt(0, cy, 0); if (shake > .02 && !calm) { cam.position.y += Math.sin(clock*88)*shake; cam.position.x += Math.sin(clock*67)*shake*.5; } ren.render(scene, cam);
}

const api = { sleep: false, paused: matchMedia('(prefers-reduced-motion:reduce)').matches, open, armor, play, gear(o) { opt = o; gear(); }, anims: () => Object.keys(beast.data.anim), has: p => Object.keys(beast.bones).some(b => b.startsWith(p)),
  host(el) { if (el === stage) return; ro.unobserve(stage); stage = el; el.prepend(cv); ro.observe(el); size(); }, hide(v) { cv.style.visibility = v ? 'hidden' : ''; }, sound(v) { if (v !== undefined) sfx.set(v); return !!sfx.live; }, tapSound() { return sfx.toggle(); }, wake() { sfx.unlock(); }, onsound(f) { sfx.change = r => { if (r) sfx.ready.then(() => { talk = 0; }); f(r); }; },
  wear(k, kit) { cv.style.visibility = ''; if (cur !== k) { open(k, kit); play('idle'); yaw = 42; } else armor(kit); }, frame(dt) { frame(dt); }, set yaw(v) { yaw = v; }, stop: false };
let prev = performance.now(), slow = 1; (function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (n-prev)/1000)); prev = n; if (api.sleep || api.stop || !beast) return; frame(api.paused ? 0 : dt); })(prev);
return api;
}
