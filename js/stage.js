/* Palco 3D: montaria, cavaleiro, chao que corre, particulas e projeteis. Gerado do visualizador do projeto. */
function makeStage(first) {
let stage = first, cur, beast, anim = 'idle', yaw = 42, pitch = 13, zoom = 1, t0 = 0, clock = 0, from = null, blend = 1, dist = 0, last = null, scroll = 0, kitNow = {};
let opt = { rider: true, saddle: true, lantern: true, ejector: true };
const INFO = {
  war_wolf: ['#a9c4cf',['#5f7f4a','#6b8c52','#557343'],115,20],
  dread_lion: ['#e2c88c',['#a59a4c','#b1a656','#978c43'],140,22],
  war_boar: ['#a7c6b6',['#5b7a43','#67874b','#50703c'],135,20],
  titan_bull: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],165,27],
  grizzly: ['#a7c6b6',['#5b7a43','#67874b','#50703c'],150,22],
  rift_stalker: ['#1a1326',['#d6d79c','#e2e3ad','#c3c488'],195,20],
  sporeback_toad: ['#123233',['#1c6f6c','#238682','#165a58'],165,22],
  ember_steed: ['#3a0f0d',['#6b2a28','#7a3331','#5b2220'],160,30],
  soul_steed: ['#12323a',['#4a382c','#574335','#3d2e24'],160,30],
  silverback: ['#a9d6b8',['#3f8a34','#4a983d','#377a2d'],160,26],
  war_ram: ['#b7d0de',['#8a8f8f','#979c9b','#7b8080'],115,21],
  marsh_buffalo: ['#9fc6dc',['#7f9a4a','#8ba754','#728b41'],140,21],
  terror_bird: ['#e2c88c',['#a59a4c','#b1a656','#978c43'],140,26],
  great_stag: ['#a7c6b6',['#5b7a43','#67874b','#50703c'],165,34],
  giant_elk: ['#b3c7cb',['#5f7350','#6b7f5a','#546747'],205,30],
  war_horse: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],165,32],
  giant_spider: ['#4a5560',['#6c6c6c','#787878','#606060'],150,17],
  sand_scorpion: ['#f0cf96',['#dcc98e','#e6d59c','#cfbb7f'],175,24],
  night_scorpion: ['#1b2140',['#6d6857','#777260','#625d4d'],175,24],
  nether_draken: ['#5a1c18',['#6b2a28','#7a3331','#5b2220'],195,28],
  storm_eagle: ['#8fc3ea',['#8a8f8f','#979c9b','#7b8080'],150,20],
  phantom: ['#262b52',['#3c5a3c','#456644','#334e34'],185,10],
  bulwark_turtle: ['#9fd3e0',['#dccb90','#e6d69e','#cfbd80'],165,18],
  dolphin: ['#8fd0e6',['#d8c78c','#e2d298','#cbb97e'],135,12],
  horse: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],115,22],
  skeleton_horse: ['#8fa3b4',['#6f9a4a','#7ba754','#658d43'],115,22],
  donkey: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],115,21],
  camel: ['#f0cf96',['#dcc98e','#e6d59c','#cfbb7f'],140,28],
  pig: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],100,19],
  hoglin: ['#4a1512',['#7d1f22','#93282a','#68181b'],150,22],
  ravager: ['#a9d2ec',['#6f9a4a','#7ba754','#658d43'],200,34],
  panda: ['#a9d6b8',['#3f8a34','#4a983d','#377a2d'],130,17],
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
const sfx = new Sfx(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PUFF = { titan_bull: [9,4.2,.8], war_boar: [7,3.4,.6], terror_bird: [13,3.8,1], marsh_buffalo: [6,4.4,.7] }; let shake = 0, talk = 1, puffed = false;
// uma batida por pata que encosta: forca pela velocidade da pata, tamanho do som pelo tempo ate a proxima
let paws = null;
function touch(L, run, v) {
  if (!L.length) return; const [step, w] = VOICE[cur], busy = ['slam','stampf','clawhit','land'].some(n => sfx.c && sfx.c.currentTime-(sfx.at[n] ?? -9) < .09), f = PUFF[cur];
  if (L[0].flight > .3 && !busy) { sfx.play('land', .5+w*.5); }
  else if (!busy) for (const t of L) sfx.play(step, w*Math.min(1, v ? .3+v*.045+.4*t.force : .4+.6*t.force), (step === 'heavy' ? 1.3-w*.3 : 1.2-w*.22)*(1.08-.12*t.force), .02, Math.max(.1, Math.min(.42, t.since*.62)));
  if (cur === 'marsh_buffalo' && run) shake = Math.max(shake, 1);
  if (f && run) for (const t of L) { const at = t.at.clone(); at.y = 1.5; for (let i = 0; i < f[0]; i++) { const r = Math.random; spawn('dust', at, new THREE.Vector3((r()-.5)*46, 16+r()*34*f[2], 40+r()*110*f[2]), .35+r()*.35, f[1]*(.7+r()*.6), 46); } }
}
function cue(m, u, dt, rest) {
  shake *= Math.exp(-dt*8); sfx.poll(); if (dt <= 0) return; const [step, w, voice, effort] = VOICE[cur], was = last === null ? -1 : last, an = beast.data.anim[anim], hit = p => !rest && (u >= was ? u > p && was <= p : an.loop && (p > was || p < u)), run = /^(run|charge|boost)$/.test(anim);
  if (!paws || paws.beast !== beast) paws = new Paws(beast); if (last === null) paws.reset();
  if (!m.water && !m.alt) touch(paws.update(dt, anim), run, m.speed);
  for (const [p, s] of (OWNCUE[cur] || {})[anim] || CUES[anim] || []) if (hit(p)) { sfx.play(s === 'voice' ? voice : s === 'effort' ? effort : s, 1, 1); if (s === 'slam') shake = 2.4; if (s === 'clawhit') shake = 1.3; if (s === 'ravroar') shake = 2; if (s === 'lionroar' || s === 'grizroar' || s === 'bullroar') shake = 1.4; if (s === 'roar') shake = 1.6;
    if (s === 'stampf') { shake = 2.2; for (const n of ['leg_fl_low','leg_fr_low']) { const at = beast.bones[n].g.getWorldPosition(new THREE.Vector3()); at.y = 1.5; for (let i = 0; i < 12; i++) { const r = Math.random; spawn('dust', at, new THREE.Vector3((r()-.5)*90, 14+r()*40, (r()-.6)*90), .4+r()*.35, 4.2, 60); } } } }
  // enquanto ruge, a cena treme
  if (anim === 'bellow' && (cur === 'nether_draken' || cur === 'dread_lion') && !rest && u > .3 && u < .8) shake = Math.max(shake, .9);
  if (!rest) { if (/glide/.test(anim)) sfx.loop('wind', .35); if (m.fx === 'wind') sfx.loop('wind', 1); if (m.trail && u > .28 && u < .74) sfx.loop('wind', 1.2); if (m.water) sfx.loop(m.lava ? 'fire' : 'water', m.lava ? .4 : .5); if (m.fx === 'fire' && u > (m.fxw || [0])[0] && u < (m.fxw || [0,1])[1]) sfx.loop('fire', 1); if (m.fx === 'web' && u > (m.fxw || [0])[0] && u < (m.fxw || [0,1])[1]) sfx.loop('web', 1); if (m.fx === 'sand' && ((u > .08 && u < .42) || (u > .68 && u < .88))) sfx.loop('sand', 1); }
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
// lava de Minecraft: manchas em pixel que correm devagar
const lc = document.createElement('canvas'); lc.width = lc.height = 64; { const x = lc.getContext('2d'), C = ['#a8330a','#c9480c','#dd6012','#ec7d1c','#f7a432','#ffd05a'], F = (i, j) => Math.sin(i*.196*2+Math.sin(j*.0982*2)*1.7)+Math.sin(j*.0982*3+Math.sin(i*.0982)*2.1)+Math.sin((i+j)*.0982*2); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const h = Math.sin(i*127.1+j*311.7)*43758.5, n = F(i>>1<<1, j>>1<<1)/3+(h-Math.floor(h)-.5)*.42; x.fillStyle = C[Math.max(0, Math.min(5, Math.floor(2.4+n*3.1)))]; x.fillRect(i, j, 1, 1); } }
const lt = new THREE.CanvasTexture(lc); lt.magFilter = lt.minFilter = THREE.NearestFilter; lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(24, 24);
const waterM = water.material, lavaM = new THREE.MeshBasicMaterial({ map: lt });
// presa do Draken: um Strider na lava. Leva a mordida, e sacudido e some na fumaca
const preyB = new Beast('strider'); preyB.group.visible = false; preyB.show({ saddle: false }); scene.add(preyB.group);
function prey(m, u, dt, rest) {
  const g = preyB.group, w = m.prey; g.visible = !!w && !rest && u < w[1]; if (!g.visible) return; const run = preyB.sample('run', clock), [a, b] = w, S = 11.5;
  if (u < a) { const k = u/a, flee = k > .5 ? 1 : 0; g.position.set(0, S, -250+176*Math.min(1, k*1.04)); g.rotation.set(0, .35*Math.sin(clock*2)*(1-k), 0); preyB.pose(flee ? run : preyB.sample('walk', clock)); preyB.mat.color.set('#ffffff'); }
  else { const j = beast.bones.jaw.g; j.updateWorldMatrix(true, false); const p = j.localToWorld(new THREE.Vector3(0, -1, -12)), e = new THREE.Euler().setFromQuaternion(j.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'), k = (u-a)/(b-a); g.position.set(p.x, p.y-24, p.z-6); g.rotation.set(0, e.y*1.3, e.z+.5*k, 'YXZ'); const q = preyB.sample('shiver', clock*2); for (const n of ['leg_r','leg_l']) q[n] = { rotation: [30*Math.sin(clock*26+(n === 'leg_l' ? 2 : 0)), 0, 0] }; preyB.pose(q); preyB.mat.color.set((u-a) < .05 || (k*4%1 < .35) ? '#ff7a70' : '#ffffff'); }
  if (u >= b-dt/4.2-.001 && !prey.done) { prey.done = true; const c = g.position; for (let i = 0; i < 30; i++) spawn('steam', V.set(c.x+(Math.random()-.5)*16, c.y+14+Math.random()*16, c.z+(Math.random()-.5)*16), new THREE.Vector3((Math.random()-.5)*34, 10+Math.random()*26, (Math.random()-.5)*34), .5+Math.random()*.5, 3.4, -20); }
  if (u < .5) prey.done = false;
}
// alvo dos golpes: um boneco do tamanho de um zumbi, que so mostra para onde o golpe joga
const dollB = new Beast('captive'); dollB.group.visible = false; scene.add(dollB.group);
function doll(m, u, L, rest) {
  const g = dollB.group, D = m.dummy; g.visible = !!D && !rest; if (!g.visible) return; const [kind, a, b, zz] = D, sn = f => Math.sin(clock*f*6.283), z0 = zz || (kind === 'swipe' ? -41 : -56); let P = { c_arm_r: { rotation: [-86+3*sn(.8), 0, 0] }, c_arm_l: { rotation: [-86-3*sn(.8), 0, 0] } };
  const G0 = holder.position.z; g.position.set(0, 0, z0+G0); g.rotation.set(0, Math.PI, 0, 'YXZ'); const hurt = x => u > x && (u-x)*L < .22; dollB.mat.color.set(hurt(a) || hurt(b) ? '#ff7a70' : '#ffffff');
  const fly = (t, x0, z1, dx, dz, h, T) => { const k = Math.min(t, T), e = Math.min(1, k/T); g.position.set(x0+dx*e, Math.max(2*(k >= T), 4*h*e*(1-e)), z1+dz*e); g.rotation.set(-1.57*e, Math.PI-1.5*e, 0, 'YXZ'); P = { c_arm_r: { rotation: [-150*e, 0, -20] }, c_arm_l: { rotation: [-160*e, 0, 24] }, c_leg_r: { rotation: [24*(1-e), 0, 0] }, c_leg_l: { rotation: [-24*(1-e), 0, 0] } }; if (t >= T && t-T < .034) { sfx.play('land'); for (let i = 0; i < 10; i++) spawn('dust', V.copy(g.position), new THREE.Vector3((Math.random()-.5)*60, 12+Math.random()*22, (Math.random()-.5)*60), .5, 4, 60); } };
  if (kind === 'chase') { const w = Math.sin(clock*9), on = (clock % .5) < .16; g.position.set(0, Math.abs(w)*1.4, zz-68+8*Math.sin(clock*.9)); g.rotation.set(-.1, 0, 0, 'YXZ'); dollB.mat.color.set(on ? '#ff7a70' : '#ffffff'); P = { c_arm_r: { rotation: [-92+6*w, 0, 0] }, c_arm_l: { rotation: [-92-6*w, 0, 0] }, c_leg_r: { rotation: [46*w, 0, 0] }, c_leg_l: { rotation: [-46*w, 0, 0] } }; if (Math.random() < .5) spawn(FLAME[cur] || 'fire', V.set((Math.random()-.5)*10, 4+Math.random()*24, g.position.z+(Math.random()-.5)*6), new THREE.Vector3((Math.random()-.5)*8, 22, 20), .35, 2.4, -10); }
  else if (kind === 'swipe') {
    if (u > a && u <= b) { const k = Math.min(1, (u-a)*L/.16), r = Math.max(0, 1-(u-a)*L/.36); g.position.x = -7*k; g.position.z = z0-3*k; g.rotation.z = -.34*Math.sin(k*1.57)*r; g.rotation.y = Math.PI+.7*k*r; P = { c_arm_r: { rotation: [-50, 0, 40*r] }, c_arm_l: { rotation: [-50, 0, 30*r] }, c_head: { rotation: [0, 34*r, 0] } }; }
    if (u > b) fly((u-b)*L, -7, z0-3, 62, -46, 19, .62);
  } else if (kind === 'toss' && u > a) fly((u-a)*L, 0, z0, 8, -22, 74, 1.05); else if (kind === 'fling' && u > a) fly((u-a)*L, 0, z0, cur === 'rift_stalker' ? 74 : 6, cur === 'rift_stalker' ? -30 : -78, 20, .62);
  else if (kind === 'grab' && u > a) { if (u < b) { const q = beast.bones.jaw.g; q.updateWorldMatrix(true, false); const p = q.localToWorld(new THREE.Vector3(0, 0, -13)), e = new THREE.Euler().setFromQuaternion(q.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); g.position.set(p.x, Math.max(0, p.y-15), p.z-3); g.rotation.set(.25, Math.PI+e.y*1.4, e.z*.8, 'YXZ'); P = { c_arm_r: { rotation: [-40+30*sn(5), 0, 30] }, c_arm_l: { rotation: [-40-30*sn(5), 0, -30] }, c_leg_r: { rotation: [24*sn(4), 0, 0] }, c_leg_l: { rotation: [-24*sn(4), 0, 0] } }; doll.x = g.position.x; doll.z = g.position.z; } else fly((u-b)*L, doll.x || 0, doll.z || z0, 10, -14, 5, .3); }
  else if (kind === 'pull' && u > a) { const k = Math.min(1, (u-a)/(b-a)), e = k**1.5, z1 = -35; if (k < 1) { g.position.z = z0+(z1-z0)*e; g.position.y = 9*Math.sin(Math.PI*e)+3*e; g.rotation.x = .5*Math.min(1, k*4); P = { c_arm_r: { rotation: [-165, 0, 12] }, c_arm_l: { rotation: [-165, 0, -12] }, c_leg_r: { rotation: [40+10*sn(4), 0, 0] }, c_leg_l: { rotation: [30-10*sn(4), 0, 0] } }; } else fly((u-b)*L, 0, z1, 4, -16, 6, .34); }
  dollB.pose(P);
}
// fenda do Rift Stalker: um vao de vazio no caminho. Some de um lado e aparece do outro
const gap = new THREE.Mesh(new THREE.PlaneGeometry(1600, 58), new THREE.MeshBasicMaterial({ color: '#07050c' })); gap.rotation.x = -Math.PI/2; gap.position.y = .25; gap.visible = false; scene.add(gap);
const lip = [-1,1].map(q => { const e = new THREE.Mesh(new THREE.PlaneGeometry(1600, 5), new THREE.MeshBasicMaterial({ color: '#8f8f5e' })); e.rotation.x = -Math.PI/2; e.position.set(0, .3, q*31); gap.userData[q] = e; e.visible = false; scene.add(e); return e; });
function rift(m, u, rest, dt) {
  const B = m.blink; gap.visible = !!B; lip.forEach(e => e.visible = !!B); if (!B) { if (!m.wall) holder.position.z = m.dummy && m.dummy[0] === 'chase' ? -68 : 0; holder.visible = true; return; }
  const [a, b, d] = B, gone = !rest && u > a && u < b; holder.position.z = rest || u >= b ? -d : d; holder.visible = !gone; if (rest || dt <= 0) return; const r = Math.random;
  const burst = (z, n, inn) => { for (let i = 0; i < n; i++) { const p = new THREE.Vector3((r()-.5)*40, r()*40, z+(r()-.5)*96), v = new THREE.Vector3((r()-.5)*30, 10+r()*30, (r()-.5)*30); if (inn) { v.set(-p.x*2.4, (18-p.y)*2.4, (z-p.z)*2.4); } spawn('portal', p, v, .35+r()*.45, 1.6+r()*2, -10); } };
  if (u > a-.1 && u < a) burst(d, 3, true); if (u > a && (last || 0) <= a) burst(d, 46); if (gone) for (let i = 0; i < 4; i++) { const k = (u-a)/(b-a); spawn('portal', new THREE.Vector3((r()-.5)*10, 14+r()*12, d-2*d*k), new THREE.Vector3((r()-.5)*12, (r()-.5)*12, 0), .3, 2.4, 0); } if (u > b && (last || 0) <= b) { burst(-d, 50); shake = 1.4; }
}
// cavalos de fogo: faisca na crina e na cauda, e pegada em chama quando corre
// rastro: a chama nasce 1 s depois da passagem, dura 2 s, nao espalha e fere quem pisa
const fireTex = pal => [0,1,2,3].map(f => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), H = (i, q) => { const v = Math.sin((i+1)*(12.9+q*7.7)+f*(3.1+q))*43758.5; return v-Math.floor(v); }; for (let i = 0; i < 16; i++) { const e = 1-Math.abs(i-7.5)/9, h = Math.round(3+e*(5+8*H(i >> 1, 0))); for (let k = 0; k < h; k++) { const t = k/h, n = t < .28 ? 0 : t < .55 ? 1 : t < .82 ? 2 : 3; if (t > .5 && H(i*3+k, 1) < .22) continue; x.fillStyle = pal[n]; x.fillRect(i, 15-k, 1, 1); } } const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide }); });
const fireM = { fire: fireTex(['#fff3a8','#ffc23a','#f0761c','#b8330f']), soul: fireTex(['#e8ffff','#8ff2f2','#2cc3d2','#11788f']) }, fg = new THREE.PlaneGeometry(15, 16); fg.translate(0, 8, 0);
const blazes = Array.from({ length: 60 }, () => { const g = new THREE.Group(); for (const a of [.78,-.78]) { const e = new THREE.Mesh(fg, fireM.fire[0]); e.rotation.y = a; g.add(e); } g.visible = false; scene.add(g); return { g, on: false, age: 0 }; }); let since = 0, side = 1;
function wake(dt, sp) {
  const k = FLAME[cur]; for (const b of blazes) if (b.on) { b.age += dt; b.z += sp*dt; if (b.age > 3 || !k) { b.on = b.g.visible = false; continue; } b.g.visible = b.age > 1; if (!b.g.visible) continue; const a = b.age-1, q = Math.min(1, a/.12)*Math.min(1, (2-a)/.45); b.g.position.set(b.x, .2, b.z); b.g.scale.set(.8+.2*q, Math.max(.05, q*b.h), .8+.2*q); b.g.children.forEach((e, i) => e.material = fireM[k][Math.floor(clock*11+b.s+i) % 4]); }
  if (!k || dt <= 0 || sp <= 0) return; since += sp*dt; while (since > 13) { since -= 13; const b = blazes.find(o => !o.on); if (!b) break; side = -side; Object.assign(b, { on: true, age: 0, x: side*4.5+(Math.random()-.5)*3, z: holder.position.z+(Math.random()-.5)*6, h: .8+Math.random()*.45, s: Math.floor(Math.random()*4) }); }
}
const FLAME = { ember_steed: 'fire', soul_steed: 'soul' };
function burn(dt, sp) {
  const k = FLAME[cur]; if (!k || dt <= 0) return; const r = Math.random, at = (b, x, y, z) => beast.bones[b].g.localToWorld(new THREE.Vector3(x, y, z));
  if (r() < .4) spawn(k, at('mane', (r()-.5)*3, r()*10, r()*3), new THREE.Vector3((r()-.5)*8, 14+r()*12, 6+sp*.35), .35+r()*.3, 1.8, -10); if (r() < .5) spawn(k, at('tail2', (r()-.5)*4, 0, r()*8), new THREE.Vector3((r()-.5)*8, 10+r()*12, 6+sp*.35), .35+r()*.35, 2, -10); if (r() < .15) spawn(k, at('core', (r()-.5)*7, 0, (r()-.5)*10), new THREE.Vector3((r()-.5)*10, 18, sp*.35), .3, 1.4, -10);
}
// rastro das garras: tres riscos claros que somem rapido
const slashM = ['#ffffff','#e9e4d2','#c9c2ab'].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .92, depthWrite: false })), slash = Array.from({ length: 150 }, () => { const e = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), slashM[0]); e.visible = false; e.life = 0; scene.add(e); return e; }), tipWas = {};
function claws(m, u, dt) {
  for (const e of slash) if (e.life > 0) { e.life -= dt; if (e.life <= 0) e.visible = false; else { const f = 1-e.life/.2; e.material = slashM[f < .35 ? 0 : f < .7 ? 1 : 2]; const w = Math.max(.15, 1.5*(1-f)); e.scale.x = w; e.scale.y = w; } }
  for (const [a, b, n] of m.claws || []) { if (u < a || u > b) { delete tipWas[n]; continue; } const B = beast.bones[n], s = n.includes('r_low') ? 1 : -1, now = [2.8,4.8,6.8].map(x => B.g.localToWorld(new THREE.Vector3(s*x-B.piv[0], .5-B.piv[1], -16-B.piv[2]))), old = tipWas[n]; tipWas[n] = now; if (!old) continue;
    now.forEach((p, i) => { const e = slash.find(q => q.life <= 0); if (!e || p.distanceTo(old[i]) > 60) return; e.life = .2; e.visible = true; e.position.copy(p).add(old[i]).multiplyScalar(.5); e.scale.set(1.5, 1.5, p.distanceTo(old[i])+.6); e.up.set(0, 1, 0); e.lookAt(p); }); }
}
// casco que risca: torroes voam para tras e fica a marca no chao
const clodC = ['#6b4a2a','#573a20','#7d5a36'].map(c => new THREE.MeshLambertMaterial({ color: c }));
function strokes(m, u, dt) { for (const [a, b, n] of m.strokes || []) if (u > a && u < b) { const q = beast.bones[n].g.getWorldPosition(new THREE.Vector3()), r = Math.random; q.y = 1; q.z += 2; for (let i = 0; i < 2; i++) spawn('clod', q, new THREE.Vector3((r()-.5)*36, 26+r()*52, 60+r()*90), .45+r()*.35, 1.4+r()*2, 230); if (r() < .5) spawn('dust', q, new THREE.Vector3((r()-.5)*20, 8+r()*12, 20+r()*40), .5, 4, 20); } }
const shadow = new THREE.Mesh(new THREE.CircleGeometry(17, 10), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false })); shadow.rotation.x = -Math.PI/2; scene.add(shadow);
const wall = new THREE.Mesh(new THREE.BoxGeometry(128, 256, 128), new THREE.MeshLambertMaterial({ map: gt.clone() })); wall.material.map.image = gc; wall.material.map.repeat.set(2, 4); wall.position.set(0, 128, -64); scene.add(wall);
// arvore da selva: tronco de 2x2, cipo e folhas que descem enquanto a montaria sobe
const pix = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const v = f(i, j); if (v) { x.fillStyle = v; x.fillRect(i, j, 1, 1); } } const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, hz = (i, j, k) => { const v = Math.sin(i*12.9+j*78.2+k*37.7)*43758.5; return v-Math.floor(v); };
const bark = pix(16, 32, (i, j) => { const g = hz(i, 0, 1), r = hz(i, j >> 2, 2); return g < .2 ? '#3b2a14' : r < .16 ? '#4a361a' : r > .82 ? '#7a5f32' : g > .7 ? '#6a5029' : '#5b4522'; }); bark.repeat.set(2, 12);
const vine = pix(16, 32, (i, j) => { const r = hz(i >> 1, j >> 1, 5), k = Math.abs(i-8-3*Math.sin(j*.2)); return k < 1.4 ? '#2f5a1e' : k < 5 && r > .55 ? r > .8 ? '#5c9a34' : '#437a28' : null; }); vine.repeat.set(1, 12);
const leafT = pix(16, 16, (i, j) => { const r = hz(i, j, 7); return r < .16 ? null : r < .45 ? '#2c6a22' : r < .8 ? '#3a8230' : '#4f9c3e'; });
const tree = new THREE.Group(); tree.visible = false; scene.add(tree); { const e = new THREE.Mesh(new THREE.BoxGeometry(32, 384, 32), new THREE.MeshLambertMaterial({ map: bark })); e.position.set(0, 160, -16); tree.add(e); for (const [x, y, z, r] of [[-17, 160, -12, Math.PI/2], [17, 160, -20, Math.PI/2], [6, 160, -33, 0]]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(16, 384), new THREE.MeshLambertMaterial({ map: vine, alphaTest: .5, side: THREE.DoubleSide })); v.position.set(x, y, z); v.rotation.y = r; tree.add(v); } }
const tufts = [[-34, 0, -30, 2], [36, 120, -26, 2], [-30, 230, -44, 3], [34, 320, -40, 2]].map(([x, y, z, n]) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const e = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 16), new THREE.MeshLambertMaterial({ map: leafT, alphaTest: .5, side: THREE.DoubleSide })); e.position.set((x < 0 ? -1 : 1)*i*16, j*16*(i < n-1 || !j ? 1 : 0), (i+j)%2 ? -8 : 0); g.add(e); } g.position.set(x, y, z); g.userData.y = y; tree.add(g); return g; });
function climbTree(on) { tree.visible = on; if (!on) return; bark.offset.y = scroll/32; vine.offset.y = scroll/32; for (const g of tufts) g.position.y = ((g.userData.y-scroll) % 400+400) % 400-70; }
// particulas de cubo
const parts = [], pg = new THREE.BoxGeometry(1,1,1), PC = { roar: ['#fffdf2','#fff0bf','#f0c869','#b9782c'], soul: ['#e4ffff','#7eeef0','#25b9cc','#0d6f86','#123038'], portal: ['#f0b8ff','#c774f0','#8a35c0','#4a1870'], spore: ['#5fe0cf','#2fbcab','#f59a34'], fire: ['#fff0a0','#ffb03a','#f0761c','#a82a10','#3a2622'], web: ['#ffffff','#e4e4e4','#cfcfcf'], sand: ['#e6d59c','#cfbb7f','#b9a468'], dust: ['#b9ad93','#a39880'], venom: ['#b8f05a','#7cc93a','#4a8a22'], spit: ['#f3f0d8','#d9d3ae'], bubble: ['#dff6ff','#9fdcf2'], smoke: ['#6a6460','#4a4643','#8a8580'], clod: ['#7d5a36','#6b4a2a','#573a20'], spark: ['#ffd36a','#ff9a2e','#d4501a'], wind: ['#ffffff','#e8f4fb','#cfe6f3'], steam: ['#f4f1ea','#d8d3ca','#b3ada4','#8d877f'], fume: ['#b9afa8','#8a807b','#5f5754','#3f3a39'], boom: ['#fff6c8','#ffb03a','#f0761c','#6a6460','#3a3634'], splash: ['#ffffff','#bfe4f5','#6db4de'], ring: ['#b9ad93','#a39880'] };
const pm = {}; for (const k in PC) pm[k] = PC[k].map(c => new THREE.MeshBasicMaterial({ color: c }));
for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(pg, pm.fire[0]); m.visible = false; scene.add(m); parts.push({ m, life: 0 }); }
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
  if (meta.fx === 'spore' && u > .12 && u < .9) for (let i = 0; i < 2; i++) spawn('spore', at('body', (r()-.5)*24, 14+r()*8, (r()-.5)*24), new THREE.Vector3((r()-.5)*46, 8+r()*16, (r()-.5)*46), .9+r()*.6, 1.6+r()*1.4, -2);
  if (meta.fx === 'blaze' && u > .12 && u < .85) for (let i = 0; i < 2; i++) spawn(FLAME[cur], at(r() < .6 ? 'mane' : 'crest', (r()-.5)*4, r()*12, 0), new THREE.Vector3((r()-.5)*30, 34+r()*40, (r()-.5)*30), .45+r()*.3, 3, -20);
  if (meta.fx === 'nova' && u > meta.at && (last || 0) <= meta.at) for (let i = 0; i < 56; i++) { const a = i/56*6.283; spawn(FLAME[cur], new THREE.Vector3(Math.cos(a)*10, 2, -16+Math.sin(a)*10), new THREE.Vector3(Math.cos(a)*105, 10+r()*20, Math.sin(a)*105), .4+r()*.25, 4, 0); }
  if (meta.fx === 'lava') { for (const [b, z] of [['body',-8],['tail2',28],['tail4',50]]) if (r() < .3) { const q = beast.bones[b], g = q.g.localToWorld(new THREE.Vector3((r()-.5)*12, 0, z-q.piv[2])); g.y = 12; spawn(r() < .35 ? 'spark' : 'fire', g, new THREE.Vector3((r()-.5)*44, 16+r()*30, 30+r()*30), .3+r()*.35, r() < .5 ? 2 : 3, 120); } }
  // rugido: ondas saem da boca em circulo que abre, e o chao levanta poeira em volta
  if (meta.fx === 'roar') { for (const k of [.26,.36,.46,.56,.66]) if (hit(k)) { const o = at('head', 0, -4, -16), f = at('head', 0, -4, -40).sub(o).normalize(), a0 = new THREE.Vector3(1, 0, 0), b0 = a0.clone().cross(f).normalize(); for (let i = 0; i < 24; i++) { const a = i/24*6.283; spawn('roar', o.clone().addScaledVector(a0, Math.cos(a)*5).addScaledVector(b0, Math.sin(a)*5), f.clone().multiplyScalar(120).addScaledVector(a0, Math.cos(a)*62).addScaledVector(b0, Math.sin(a)*62), .55, 2.8, 0); } }
    for (const k of [.27,.47]) if (hit(k)) for (let i = 0; i < 28; i++) { const a = (i+r()*.5)/28*6.283; spawn('dust', new THREE.Vector3(Math.cos(a)*16, 1.5, Math.sin(a)*20), new THREE.Vector3(Math.cos(a)*115, 14+r()*16, Math.sin(a)*115), .7, 4, 40); } }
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
    const c = new THREE.Color(sky); scene.background = c; scene.fog = new THREE.Fog(c, (130+d)*(FLAME[n] ? 2.2 : 1), (420+d*1.7)*(FLAME[n] ? 2.2 : 1)); const night = n === 'night_scorpion' || n === 'phantom'; amb.intensity = night ? .5 : .66; amb.color.set(night ? '#aab8ff' : '#ffffff'); sun.intensity = night ? .34 : .62;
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
  if (anim.startsWith('g_') && view !== 'bench') return gameFrame(dt);
  const m = beast.data.meta[anim] || {}, an = beast.data.anim[anim], L = an.animation_length; clock += dt; let t = clock-t0, rest = 0;
  if (!an.loop) { t = t % (L+.7); if (t > L) rest = 1; }
  const u = Math.min(1, (an.loop ? t % L : t)/L); let P = beast.sample(anim, rest ? L : t);
  if (blend < 1) { blend = Math.min(1, blend+dt/.18); P = mix(from, P, blend*blend*(3-2*blend)); }
  beast.pose(P); beast.lastPose = P;
  const alt = m.alt || 0, wt = !!m.water, sp = (m.speed || 0)*16; scroll += (rest ? sp*.4 : sp)*dt;
  holder.position.y = alt-(calm ? 0 : Math.abs(Math.sin(clock*60))*shake*.35); holder.rotation.x = m.wall ? Math.PI/2 : 0; if (m.wall) holder.position.set(0, 58, 0); wall.visible = m.wall === 1; climbTree(m.wall === 2); wall.material.map.offset.y = m.wall ? scroll/64 : 0;
  const deep = m.water === 2, gy = deep ? 0 : wt ? -46 : 0; ground.position.y = gy; water.visible = wt && !deep; water.material = m.lava && wt ? lavaM : waterM; lt.offset.y = scroll/64; lt.offset.x = clock*.02; water.position.y = 11.5; prey(m, u, dt, rest); doll(m, u, L, rest); claws(m, rest ? 2 : u, dt); if (!rest && dt > 0) strokes(m, u, dt); rocks.position.y = gy;
  rift(m, u, rest, dt); burn(rest ? 0 : dt, sp); wake(dt, rest ? sp*.4 : sp);
  caps.update(beast, holder, m, rest ? 1+(t-L)/L : u, L, clock); if (caps.landed) sfx.play('land'); if (caps.landed) for (let i = 0; i < 12; i++) spawn('dust', V.copy(caps.landed).add(holder.position), new THREE.Vector3((Math.random()-.5)*70, 14+Math.random()*24, (Math.random()-.5)*70), .5, 4, 60);
  trails.update(beast, rest ? null : m.trail, u, sp, dt);
  reins.update(beast, riderB, opt.saddle && holder.visible, riderB.group.visible);
  const g = m.wall ? 0 : scroll; gt.offset.y = g/64; rocks.children.forEach(r => { r.userData.z ??= r.position.z; r.position.z = ((r.userData.z+g+450) % 900+900) % 900-450; r.visible = !m.wall; });
  const big = cur === 'happy_ghast'; shadow.visible = !m.wall && (!wt || deep); shadow.position.y = .32; shadow.position.z = holder.position.z; if (!holder.visible) shadow.visible = false; shadow.scale.setScalar(big ? 2.7 : alt ? 1.5 : 1.05);
  cue(m, u, dt, rest); if (!rest) fx(m, u, dt); snort(m.snort, clock-t0, dt); last = rest ? 1 : u; tick(dt);
  const D = INFO[cur], por = Math.max(1, 1.15/cam.aspect), far = /leap|jump|dive|takeoff|swoop|gore|toss|devour|rift/.test(anim), ry = P.root && P.root.position ? P.root.position[1] : 0, d = D[2]*zoom*por*(m.wall ? m.wall === 2 ? 1.18 : 1.45 : m.blink ? 1.75 : m.dummy && m.dummy[0] === 'pull' ? 1.5 : m.dummy && m.dummy[0] === 'chase' ? 2.05 : far ? 1.42 : alt > 20 ? 1.2 : 1.12), y = yaw*R, p = pitch*R, cy = m.wall ? 62 : D[3]+alt+8+(far ? Math.max(0, ry)*.6 : 0);
  cam.position.set(Math.sin(y)*Math.cos(p)*d, Math.max(4, cy+Math.sin(p)*d), -Math.cos(y)*Math.cos(p)*d); if (m.wall) cam.position.set(Math.sin(y+1.1)*Math.cos(p)*d, cy+Math.sin(p)*d, Math.abs(Math.cos(y+1.1)*Math.cos(p)*d)+10); cam.lookAt(0, cy, 0); if (shake > .02 && !calm) { cam.position.y += Math.sin(clock*88)*shake; cam.position.x += Math.sin(clock*67)*shake*.5; } ren.render(scene, cam);
}
// ---- cenas do War Wolf como ele e no jogo: a mesma conta do mod (WarWolf, WarWolfAnimator) e da AzureLib
const GAME = { war_wolf: {
  g_ride: ['Do passo ao galope', 'Parado, andar e correr se misturam pela velocidade. Na curva, a cauda e as orelhas ficam para trás.'],
  g_step: ['Patas nos degraus', 'Cada pata procura o chão de verdade. O corpo desce para a pata mais baixa alcançar.'],
  g_snap: ['Morder correndo', 'Só o pescoço morde: as pernas seguem no galope. 7 de dano.'],
  g_leap: ['Bote', 'O pulo em cima de um monstro vira mordida, 50% mais forte.'],
  g_howl: ['Uivo com osso', 'Montado, clique direito com um osso. Marca os monstros a 24 blocos por 8 s. O osso não gasta.'] } };
const inGame = () => !!(GAME[cur] && GAME[cur][anim]);
let azure = true, G = null;
const FEETS = ['leg_fr','leg_fl','leg_br','leg_bl'], NECK = ['neck','head','jaw','ear_r','ear_l'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// perfil do chao em pixels: [comprimento, altura]
const STEPS = [[96,0],[24,8],[24,16],[24,24],[72,24],[24,16],[24,8],[48,0],[40,8]], STEPL = STEPS.reduce((a, s) => a+s[0], 0);
const heightAt = s => { s = ((s%STEPL)+STEPL)%STEPL; for (const [l, h] of STEPS) { if (s < l) return h; s -= l; } return 0; };
const slabs = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshLambertMaterial({ color: '#9a9a98' })); m.visible = false; scene.add(m); return m; });
const foes = [0,1,2].map(() => { const b = new Beast('captive'); b.group.visible = false; scene.add(b.group); const glow = []; b.group.traverse(e => { if (e.isMesh) glow.push(e); });
  b.glow = glow.map(e => { const s = new THREE.Mesh(e.geometry, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide, fog: false })); e.geometry.computeBoundingBox(); const c = e.geometry.boundingBox.getCenter(v3()), z = e.geometry.boundingBox.getSize(v3()), k = v3((z.x+2)/z.x, (z.y+2)/z.y, (z.z+2)/z.z); s.scale.copy(k); s.position.copy(c).sub(c.clone().multiply(k)); s.visible = false; e.add(s); return s; }); return b; });
const boneM = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9, 1.4), new THREE.MeshLambertMaterial({ color: '#e9e4d0' })); { const k = new THREE.BoxGeometry(3.4, 1.8, 1.8); for (const y of [-4.5, 4.5]) { const e = new THREE.Mesh(k, boneM.material); e.position.y = y; boneM.add(e); } } boneM.position.set(0, -11, -2); boneM.rotation.x = 1.2; boneM.visible = false; riderB.bones.r_arm_r.g.add(boneM);
function clearGame() { slabs.forEach(m => m.visible = false); foes.forEach(f => { f.group.visible = false; f.mat.color.set('#ffffff'); f.glow.forEach(g => g.visible = false); }); boneM.visible = false; holder.rotation.y = 0; rocks.position.x = 0; gt.offset.x = 0; G = null; }
function startGame() { clearGame(); G = { t: 0, v: 0, ph: 0, s: 0, x: 0, h: 0, y: 0, stoop: 0, spring: {}, bite: -1, vy: 0, wait: 0, mark: 0, foe: null, next: 0, i: 0, hist: 0 }; }
const swing = (bone, q) => { const p = bone.parent.getWorldQuaternion(new THREE.Quaternion()), i = p.clone(); i.invert ? i.invert() : i.inverse(); bone.quaternion.premultiply(i.multiply(q).multiply(p)); bone.updateWorldMatrix(true, true); };
const wpos = b => b.getWorldPosition(v3());
// AzSpringBone: cada junta e um peso numa mola, presa pelo comprimento
function spring(id, bones, tip, k, damp, grav, inertia, max, move, ticks) {
  const g = bones.map(n => beast.bones[n].g), T = [...g.map(wpos), g[g.length-1].localToWorld(v3(...tip))]; let S = G.spring[id];
  if (!S) S = G.spring[id] = { p: T.map(p => p.clone()), v: T.map(() => v3()) };
  for (let j = 1; j < T.length; j++) S.p[j].addScaledVector(move, inertia); S.p[0].copy(T[0]);
  while (ticks > 1e-4) { const dt = Math.min(ticks, 1), keep = Math.max(0, 1-damp*dt); ticks -= dt; const old = S.p.map(p => p.clone());
    for (let j = 1; j < T.length; j++) { const rest = T[j].clone().sub(T[j-1]).add(S.p[j-1]); S.v[j].addScaledVector(rest.sub(S.p[j]), k*dt); S.v[j].y -= grav*16*dt; S.v[j].multiplyScalar(keep); S.p[j].addScaledVector(S.v[j], dt); }
    for (let j = 1; j < T.length; j++) { const r = T[j].clone().sub(T[j-1]), d = S.p[j].clone().sub(S.p[j-1]), a = r.angleTo(d), L = r.length(); d.normalize(); if (a > max) d.copy(r).normalize().applyAxisAngle(r.clone().cross(d).normalize(), max); S.p[j].copy(S.p[j-1]).addScaledVector(d, L); S.v[j].copy(S.p[j]).sub(old[j]).divideScalar(dt); } }
  for (let j = 0; j < g.length; j++) { const o = wpos(g[j]), e = (j+1 < g.length ? wpos(g[j+1]) : g[j].localToWorld(v3(...tip))).sub(o).normalize(), to = S.p[j+1].clone().sub(o).normalize(); swing(g[j], new THREE.Quaternion().setFromUnitVectors(e, to)); }
}
// AzIkChain de dois ossos, com o joelho virado para o lado certo
function leg(n, target, w) {
  const f = n.startsWith('leg_f'), A = beast.bones[n].g, B = beast.bones[n+'_low'].g, tip = v3(0, f ? -8 : -9, 0), qa = A.quaternion.clone(), qb = B.quaternion.clone();
  let a = wpos(A), b = wpos(B), c = B.localToWorld(tip.clone()); const up = a.distanceTo(b), lo = b.distanceTo(c), reach = clamp(a.distanceTo(target), Math.abs(up-lo)+.01, up+lo-.01), u = a.clone().sub(b).normalize(), v = c.clone().sub(b).normalize();
  let ax = u.clone().cross(v); if (ax.length() < 1e-4) ax = v3(1,0,0).applyQuaternion(A.getWorldQuaternion(new THREE.Quaternion())); ax.normalize();
  swing(B, new THREE.Quaternion().setFromAxisAngle(ax, Math.acos(clamp((up*up+lo*lo-reach*reach)/(2*up*lo), -1, 1))-Math.acos(clamp(u.dot(v), -1, 1)))); c = B.localToWorld(tip.clone());
  swing(A, new THREE.Quaternion().setFromUnitVectors(c.sub(a).normalize(), target.clone().sub(a).normalize()));
  const k = target.clone().sub(a).normalize(), pole = holder.localToWorld(v3(0, 8, f ? -40 : 50)).sub(a), kn = wpos(B).sub(a); kn.addScaledVector(k, -kn.dot(k)); pole.addScaledVector(k, -pole.dot(k)); if (kn.length() > .02) swing(A, new THREE.Quaternion().setFromAxisAngle(k, Math.atan2(kn.clone().cross(pole).dot(k), kn.dot(pole))));
  if (w < 1) { A.quaternion.copy(qa.slerp(A.quaternion, w)); B.quaternion.copy(qb.slerp(B.quaternion, w)); A.updateWorldMatrix(true, true); }
}
function gait(v, dt) {
  const L = n => beast.data.anim[n].animation_length; let w = v <= 1.6 ? [1-v/1.6, v/1.6, 0] : v <= 8 ? [0, 1-(v-1.6)/6.4, (v-1.6)/6.4] : [0,0,1]; if (!azure) w = v < .4 ? [1,0,0] : v < 4 ? [0,1,0] : [0,0,1];
  const was = G.ph; G.ph += dt*(w[0]/L('idle')+w[1]/L('walk')+w[2]/L('run')*Math.max(1, v/8)); const wrap = G.ph >= 1; G.ph %= 1; const s = n => beast.sample(n, G.ph*L(n));
  return w[1]+w[2] === 0 ? s('idle') : w[2] === 0 ? mix(s('idle'), s('walk'), w[1]) : mix(s('walk'), s('run'), w[2]);
}
function foe(z, x = 0) { const f = foes[0]; f.group.visible = true; f.mat.color.set('#ffffff'); G.foe = { f, x, z, y: 0, vx: 0, vy: 0, vz: 0, hit: 0 }; }
function strike(power) { const o = G.foe; o.hit = .01; o.vy = 60+power*40; o.vz = -G.v*16*.55-power*70; o.vx = o.x ? -60 : 0; sfx.play('bite', 1); sfx.play('hit', .9); const p = v3(o.x, 22, o.z); for (let i = 0; i < 10; i++) spawn('spark', p, v3((Math.random()-.5)*70, Math.random()*50, (Math.random()-.5)*70), .35, 2.2, 120); }
function gameFrame(dt) {
  if (!G) startGame(); clock += dt; G.t += dt; const t = G.t, ticks = dt*20, ease = k => 1-Math.pow(1-k, ticks), oldY = G.y; let want = 0, head = 0, P;
  if (anim === 'g_ride') { const c = t%17; want = c < 2 ? 0 : c < 5 ? 1.8 : c < 7 ? 4.5 : c < 13 ? 9 : c < 15 ? 3 : 0; head = c > 3 && c < 15 ? Math.sin((c-3)/12*6.283*2)*.55 : 0; }
  if (anim === 'g_step') { want = G.wait > 0 ? 0 : 2; if (G.wait > 0) { G.wait -= dt; } else { const a = G.s%STEPL; for (const m of [98, 122, 243, 267, 340]) if (a >= m && a < m+4 && G.mark !== m) { G.mark = m; G.wait = 1.7; } } }
  if (anim === 'g_snap' || anim === 'g_leap') want = anim === 'g_snap' ? 8 : 7;
  G.v = anim === 'g_step' && G.wait > 0 ? 0 : G.v+(want-G.v)*ease(.12); if (want === 0 && G.v < .05) G.v = 0; G.h += (head-G.h)*ease(.12);
  const d = G.v*16*dt, sx = Math.sin(G.h)*d, sz = Math.cos(G.h)*d; G.s += d; G.x += sx; G.z = (G.z || 0)+sz; holder.rotation.set(0, G.h, 0);
  // chao, blocos e altura do corpo (caixa de 1,3 bloco, como no jogo)
  const st = anim === 'g_step'; G.floor = 0; if (st) for (let k = -10; k <= 10; k += 2) G.floor = Math.max(G.floor, heightAt(G.s+k));
  if (anim !== 'g_leap' || G.vy === 0 && G.y <= 0) G.y = G.y < G.floor ? Math.min(G.floor, G.y+dt*110) : Math.max(G.floor, G.y-dt*90);
  let n = 0; if (st) { let a = -Math.floor(G.s/STEPL); for (let r = Math.floor((G.s-260)/STEPL); r <= Math.floor((G.s+300)/STEPL); r++) { let q = r*STEPL; for (const [l, h] of STEPS) { if (h && n < slabs.length) { const m = slabs[n++]; m.visible = true; m.scale.set(34, h, l); m.position.set(0, h/2, -(q+l/2-G.s)); m.material.color.set(h === 8 ? '#a3a3a0' : h === 16 ? '#8f8f8c' : '#7f7f7d'); } q += l; } } } for (; n < slabs.length; n++) slabs[n].visible = false;
  // cenas com monstro
  if (anim === 'g_snap' || anim === 'g_leap') {
    const leap = anim === 'g_leap'; if (!G.foe && t > G.next) foe(-330, leap ? 0 : -15); const o = G.foe;
    if (o) { o.z += o.hit ? 0 : d; if (leap && !o.hit && o.z > -112 && G.vy === 0 && G.y <= 0) { G.vy = 150; sfx.play('snarl', .9); }
      if (!leap && !o.hit && G.bite < 0 && o.z > -34-G.v*16*.3) { G.bite = 0; sfx.play('snarl', .9); } if (leap && G.bite < 0 && !o.hit && o.z > -52) G.bite = .1;
      if (!o.hit && (leap ? o.z > -32 : G.bite >= .3)) strike(leap ? 1.5 : 1);
      if (o.hit) { o.hit += dt; o.vy -= 420*dt; o.y += o.vy*dt; o.x += o.vx*dt; o.z += o.vz*dt+d; if (o.y < 0) { o.y = 0; o.vz *= .5; o.vx *= .5; } o.f.mat.color.set(o.hit < .4 ? '#ff7b6b' : '#ffffff'); }
      const a = Math.min(1, o.hit*2.4); o.f.group.position.set(o.x, o.y+(o.hit ? a*2 : 0), o.z); o.f.group.rotation.set(a*1.45, Math.PI, 0, 'YXZ'); const w = o.hit ? 0 : Math.sin(clock*7)*22; o.f.pose({ c_arm_r: { rotation: [-86, 0, 0] }, c_arm_l: { rotation: [-86, 0, 0] }, c_leg_r: { rotation: [w, 0, 0] }, c_leg_l: { rotation: [-w, 0, 0] } });
      if (o.z > 150) { o.f.group.visible = false; G.foe = null; G.next = t+.5; } }
    if (leap && (G.vy !== 0 || G.y > 0)) { G.y += G.vy*dt; G.vy -= 380*dt; if (G.y <= 0) { G.y = 0; G.vy = 0; for (let i = 0; i < 10; i++) spawn('dust', v3((Math.random()-.5)*16, 1.5, (Math.random()-.5)*20), v3((Math.random()-.5)*50, 16+Math.random()*20, 60), .4, 3.4, 50); } }
  }
  P = gait(G.v, dt); const fade = (u, L) => clamp(Math.min(u/.1, (L-u)/.12), 0, 1);
  if (G.bite >= 0) { G.bite += dt; const L = .7/1.3, k = fade(G.bite, L), S = beast.sample('attack', Math.min(.7, G.bite*1.3)); if (G.bite > L) G.bite = -1; else { const M = mix(P, S, k); for (const b of azure ? NECK : Object.keys(M)) P[b] = M[b]; } }
  if (anim === 'g_howl') { const c = t%9; boneM.visible = riderB.group.visible && c > .5 && c < 3.6; const u = c-1; if (u > 0 && u < 2.6) P = mix(P, beast.sample('howl', u), fade(u, 2.6)); if (c >= 1 && c-dt < 1) sfx.play('howl', 1);
    [[-70,-150],[25,-215],[95,-130]].forEach(([x, z], i) => { const f = foes[i], w = Math.sin(clock*1.2+i)*4; f.group.visible = true; f.group.position.set(x, 0, z); f.group.rotation.set(0, Math.PI+x*.004, 0); f.pose({ c_arm_r: { rotation: [w, 0, 0] }, c_arm_l: { rotation: [-w, 0, 0] } }); f.glow.forEach(g => g.visible = c > 1.2 && c < 8.4); }); }
  // corpo desce para a pata mais baixa (WarWolf.stoop)
  const plant = azure && G.y <= G.floor+.5 ? 1-clamp((G.v-3)/3, 0, 1) : 0, gnd = p => st ? heightAt(G.s-p.z) : 0; let low = 0; if (st) for (const z of [-7, 10.2]) low = Math.max(low, G.y-heightAt(G.s-z)); G.stoop += (Math.min(low, 8)-G.stoop)*ease(.4);
  P.root = { rotation: (P.root || {}).rotation || [0,0,0], position: ((P.root || {}).position || [0,0,0]).map((v, i) => i === 1 ? v-G.stoop*plant : v) };
  beast.pose(P); beast.lastPose = P; holder.position.set(0, G.y, 0); beast.group.updateWorldMatrix(true, true);
  if (plant > 0) for (const n of FEETS) { const f = beast.bones[n+'_low'].g.localToWorld(v3(0, n.startsWith('leg_f') ? -8 : -9, 0)), to = f.clone(); to.y += G.stoop*plant+clamp(gnd(f)-G.y, -9.6, 9.6); leg(n, to, plant); }
  if (!paws || paws.beast !== beast) paws = new Paws(beast); if (t <= dt) paws.reset(); beast.group.updateWorldMatrix(true, true); touch(paws.update(dt, G.v > 4.8 ? 'run' : 'walk', p => gnd(p)-G.y), G.v > 4.8, G.v);
  if (azure && dt > 0) { const mv = v3(sx, oldY-G.y, sz); spring('tail', ['tail','tail2'], [0,0,11], .35, .3, .002, 1, 50*R, mv, ticks); for (const e of ['ear_r','ear_l']) spring(e, [e], [0,4.5,0], .45, .25, 0, .6, 30*R, mv, ticks); } else if (dt === 0) for (const k in G.keep || {}) beast.bones[k].g.quaternion.copy(G.keep[k]);
  if (dt > 0) { G.keep = {}; for (const k of ['tail','tail2','ear_r','ear_l']) G.keep[k] = beast.bones[k].g.quaternion.clone(); }
  reins.update(beast, riderB, opt.saddle, riderB.group.visible); if (boneM.visible) riderB.bones.r_arm_r.g.rotation.set(2.3, 0, .15);
  gt.offset.set(-G.x/64, G.z/64); ground_(G.z); shadow.visible = true; shadow.position.y = G.floor+.3; shadow.scale.setScalar(1.05); water.visible = wall.visible = false; ground.position.y = 0; caps.c.forEach(c => c.group.visible = false); trails.update(beast, null, 0, 0, dt); sfx.poll(); tick(dt);
  if (++G.hist % 12 === 0) $('role').textContent = `${G.v.toFixed(1).replace('.', ',')} blocos por segundo`;
  const D = INFO[cur], z = D[2]*zoom*Math.max(1, 1.15/cam.aspect)*({ g_snap: 1.3, g_leap: 1.55, g_howl: 1.5, g_step: 1.12 }[anim] || 1.15), a = yaw*R, p = pitch*R, cy = D[5]+(anim === 'g_step' ? 0 : 8)+G.y*(anim === 'g_leap' ? .4 : 1); G.cy = G.cy === undefined ? cy : G.cy+(cy-G.cy)*ease(.25);
  cam.position.set(Math.sin(a)*Math.cos(p)*z, Math.max(4, G.cy+Math.sin(p)*z), -Math.cos(a)*Math.cos(p)*z); cam.lookAt(0, G.cy, anim === 'g_howl' ? -20 : 0); ren.render(scene, cam);
}
function ground_(g) { rocks.position.set(G.x, 0, 0); rocks.children.forEach(r => { r.userData.z ??= r.position.z; r.position.z = ((r.userData.z+g+450) % 900+900) % 900-450; r.visible = true; }); }

const api = { sleep: false, paused: matchMedia('(prefers-reduced-motion:reduce)').matches, open, armor, play, gear(o) { opt = o; gear(); }, anims: () => Object.keys(beast.data.anim).filter(k => !(beast.data.meta[k] || {}).hidden), has: p => Object.keys(beast.bones).some(b => b.startsWith(p)),
  host(el) { if (el === stage) return; ro.unobserve(stage); stage = el; el.prepend(cv); ro.observe(el); size(); }, hide(v) { cv.style.visibility = v ? 'hidden' : ''; }, sound(v) { if (v !== undefined) sfx.set(v); return !!sfx.live; }, tapSound() { return sfx.toggle(); }, wake() { sfx.unlock(); }, onsound(f) { sfx.change = r => { if (r) sfx.ready.then(() => { talk = 0; }); f(r); }; },
  wear(k, kit) { cv.style.visibility = ''; if (cur !== k) { open(k, kit); play('idle'); yaw = 42; } else armor(kit); }, frame(dt) { frame(dt); }, set yaw(v) { yaw = v; }, stop: false };
let prev = performance.now(), slow = 1; (function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (n-prev)/1000)); prev = n; if (api.sleep || api.stop || !beast) return; frame(api.paused ? 0 : dt); })(prev);
return api;
}
