/* Leitor de geo.json + animation.json (Bedrock/GeckoLib) em three.js r128. Os mesmos dados vao para o mod. */
const R = Math.PI / 180;
function boxGeo(c, piv, TW, TH) {
  const [w, h, d] = c.size, per = !Array.isArray(c.uv), [u, v] = per ? [0, 0] : c.uv, i = c.inflate || 0;
  const x0 = -(c.origin[0] + w) - i, x1 = -c.origin[0] + i, y0 = c.origin[1] - i, y1 = c.origin[1] + h + i, z0 = c.origin[2] - i, z1 = c.origin[2] + d + i;
  const F = [
    [[x1,y1,z1],[x1,y1,z0],[x1,y0,z0],[x1,y0,z1], u, v+d, d, h, [1,0,0]],
    [[x1,y1,z0],[x0,y1,z0],[x0,y0,z0],[x1,y0,z0], u+d, v+d, w, h, [0,0,-1]],
    [[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[x0,y0,z0], u+d+w, v+d, d, h, [-1,0,0]],
    [[x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1], u+2*d+w, v+d, w, h, [0,0,1]],
    [[x1,y1,z1],[x0,y1,z1],[x0,y1,z0],[x1,y1,z0], u+d, v, w, d, [0,1,0]],
    [[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0], u+d+w, v, w, d, [0,-1,0]]];
  if (per) ['east','north','west','south','up','down'].forEach((k, n) => { const q = c.uv[k], [a, b] = q.uv, [s, t] = q.uv_size; F[n].splice(4, 4, Math.min(a, a+s), Math.min(b, b+t), Math.abs(s), Math.abs(t)); });
  const P = [], N = [], U = [], I = [], e = .02;
  F.forEach(([a, b, c2, d2, fu, fv, fw, fh, n], k) => {
    [a, b, c2, d2].forEach(p => { P.push(p[0]-piv[0], p[1]-piv[1], p[2]-piv[2]); N.push(...n); });
    const l = (fu+e)/TW, r = (fu+fw-e)/TW, t = 1-(fv+e)/TH, bt = 1-(fv+fh-e)/TH;
    U.push(l,t, r,t, r,bt, l,bt); const q = k*4; I.push(q,q+3,q+2, q,q+2,q+1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function tex(uri, onload) { const t = new THREE.TextureLoader().load(uri, onload); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
const PARTS = { head: 'head horn fang jaw palp', legs: 'leg thigh shin meta foot arm hand claw pinch tent', tail: 'tail sting wing fin flip fluke' };
const partOf = b => { for (const p in PARTS) if (PARTS[p].split(' ').some(q => b.startsWith(q))) return p; return 'body'; };
class Beast {
  constructor(name, onload) {
    const D = this.data = MOUNTS[name], G = D.geo; this.name = name; this.bones = {}; this.group = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ map: tex(D.tex, onload), side: THREE.FrontSide });
    if (D.glow) { mat.emissive = new THREE.Color(0x8a8a8a); mat.emissiveMap = tex(D.glow, onload); }
    this.mat = mat; const TW = G.description.texture_width, TH = G.description.texture_height;
    for (const b of G.bones) {
      const p = [-b.pivot[0], b.pivot[1], b.pivot[2]], g = new THREE.Group(), par = this.bones[b.parent], pp = par ? par.piv : [0,0,0];
      g.rotation.order = 'ZYX'; const r = b.rotation || [0,0,0];
      this.bones[b.name] = { g, piv: p, base: [p[0]-pp[0], p[1]-pp[1], p[2]-pp[2]], rot: r }; (par ? par.g : this.group).add(g);
      for (const c of b.cubes || []) {
        let q = p, holder = g;
        if (c.rotation) { q = [-c.pivot[0], c.pivot[1], c.pivot[2]]; holder = new THREE.Group(); holder.rotation.order = 'ZYX'; holder.rotation.set(-c.rotation[0]*R, -c.rotation[1]*R, c.rotation[2]*R); holder.position.set(q[0]-p[0], q[1]-p[1], q[2]-p[2]); g.add(holder); }
        holder.add(new THREE.Mesh(boxGeo(c, q, TW, TH), mat));
      }
    }
    this.arm = []; this.pose({});
  }
  // armadura: outro geo com os mesmos ossos, entao segue a mesma animacao.
  // sel = { head, body, legs, tail }: um material por parte, como na mesa de armaduras
  parts() { return ['head','body','legs','tail'].filter(p => this.data.armor.geo.bones.some(b => b.cubes && partOf(b.name) === p)); }
  armor(sel, onload) {
    if (!sel || typeof sel === 'string') sel = { head: sel, body: sel, legs: sel, tail: sel };
    this.arm.forEach(m => { m.parent.remove(m); m.geometry.dispose(); }); this.arm = []; for (const k in this.am || {}) this.am[k].dispose(); this.am = {};
    for (const h of ['chamfron','helm','collar']) if (this.bones[h]) this.bones[h].g.visible = !(h === 'collar' ? sel.body : sel.head);
    const A = this.data.armor, D = A.geo.description, mat = k => this.am[k] || (this.am[k] = new THREE.MeshLambertMaterial({ map: tex(A.tex[k], onload), emissive: 0x6a6a6a, emissiveMap: tex(A.glow[k], onload), alphaTest: .5, side: THREE.DoubleSide }));
    for (const b of A.geo.bones) { const B = this.bones[b.name], kind = sel[partOf(b.name)]; if (!kind) continue; for (const c of b.cubes || []) { let q = B.piv; const m = new THREE.Mesh(boxGeo(c, c.rotation ? [-c.pivot[0], c.pivot[1], c.pivot[2]] : q, D.texture_width, D.texture_height), mat(kind));
      if (c.rotation) { m.rotation.order = 'ZYX'; m.rotation.set(-c.rotation[0]*R, -c.rotation[1]*R, c.rotation[2]*R); m.position.set(-c.pivot[0]-q[0], c.pivot[1]-q[1], c.pivot[2]-q[2]); } B.g.add(m); this.arm.push(m); } }
  }
  sample(anim, t) {
    const A = this.data.anim[anim], out = {}, L = A.animation_length; t = A.loop ? ((t % L) + L) % L : Math.min(t, L);
    for (const b in A.bones) { out[b] = {}; for (const k in A.bones[b]) {
      const tr = A.bones[b][k], ks = tr.__k || (Object.defineProperty(tr, '__k', { value: Object.keys(tr).map(Number).sort((a, b) => a - b).map(n => [n, tr[n]]) }), tr.__k);
      let i = 0; while (i < ks.length - 2 && t > ks[i+1][0]) i++;
      const a = ks[i], z = ks[i+1] || a, f = z[0] > a[0] ? Math.max(0, Math.min(1, (t-a[0])/(z[0]-a[0]))) : 0;
      out[b][k] = a[1].map((v, j) => v + (z[1][j]-v)*f);
    } } return out;
  }
  pose(P) { for (const n in this.bones) { const b = this.bones[n], q = P[n] || {}, r = q.rotation || [0,0,0], p = q.position || [0,0,0];
    b.g.rotation.set(-(b.rot[0]+r[0])*R, -(b.rot[1]+r[1])*R, (b.rot[2]+r[2])*R); b.g.position.set(b.base[0]-p[0], b.base[1]+p[1], b.base[2]+p[2]); } }
  show(o) { for (const n in this.bones) { const g = this.bones[n].g; if (n === 'saddle' || n === 'bay' || n === 'bridle') g.visible = o.saddle; if (n === 'lantern') g.visible = o.saddle && o.lantern; if (n.startsWith('ejector')) g.visible = o.saddle && o.ejector; } }
  dispose() { this.group.traverse(o => o.geometry && o.geometry.dispose()); this.mat.dispose(); }
}
// redea: tiras do freio ate a mao; o braco mira no ponto de pega (grip_r / grip_l), que cede um pouco com a cabeca
class Reins {
  constructor(scene) { const m = new THREE.MeshLambertMaterial({ color: 0x4d2f1c }), g = new THREE.BoxGeometry(.7, 1.3, 1); this.s = [0,1,2,3,4,5].map(() => { const e = new THREE.Mesh(g, m); scene.add(e); return e; }); this.rest = {}; }
  reset() { this.rest = {}; }
  strip(e, a, b) { e.visible = true; e.position.copy(a).add(b).multiplyScalar(.5); e.scale.set(1, 1, a.distanceTo(b)+.5); e.up.set(0, 1, 0); e.lookAt(b); }
  update(beast, rider, on, held) {
    this.s.forEach(e => e.visible = false); if (!beast.bones.seat) return; beast.group.updateWorldMatrix(true, true); const W = n => beast.bones[n] && beast.bones[n].g.getWorldPosition(new THREE.Vector3()), seat = beast.bones.seat.g;
    ['r','l'].forEach((q, i) => {
      const mouth = W('rein_mouth_'+q), mid = W('rein_mid_'+q); let hand;
      if (held) {
        const T = rider.bones.r_torso.g, arm = rider.bones['r_arm_'+q].g, inv = seat.worldToLocal(mouth.clone()); this.rest[q] = this.rest[q] || inv.clone();
        const give = inv.sub(this.rest[q]).multiplyScalar(.12).clampLength(0, 1.4), tgt = T.worldToLocal(seat.localToWorld(seat.worldToLocal(W('grip_'+q)).add(give)));
        const d = tgt.sub(arm.position).normalize(); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); arm.updateWorldMatrix(true, false); hand = arm.localToWorld(new THREE.Vector3(0, -8.6, 0));
      } else hand = seat.localToWorld(new THREE.Vector3(q === 'r' ? 1.5 : -1.5, 3.3, -4));
      if (!on) return; const line = [mouth, mid, W('rein_mid2_'+q), hand].filter(Boolean); for (let k = 0; k+1 < line.length; k++) this.strip(this.s[i*3+k], line[k], line[k+1]);
    });
  }
}
const mix = (A, B, f) => { const o = {}; for (const b of new Set([...Object.keys(A), ...Object.keys(B)])) { o[b] = {}; for (const k of ['rotation','position']) { const x = (A[b]||{})[k] || [0,0,0], y = (B[b]||{})[k] || [0,0,0]; o[b][k] = x.map((v, i) => v + (y[i]-v)*f); } } return o; };
// presos na galhada: hold_r e hold_l sao os pontos onde a ponta passa por baixo dos bracos
class Captives {
  constructor(onload) { this.c = [0,1].map(() => { const b = new Beast('captive', onload); b.group.visible = false; return b; }); }
  add(parent) { this.c.forEach(b => parent.add(b.group)); }
  update(beast, parent, m, u, L, clock) {
    const on = !!(m.cap && beast.bones.hold_r); this.landed = false; this.c.forEach((b, i) => {
      b.group.visible = on; if (!on) return; const s = i ? 1 : -1, bn = beast.bones[i ? 'hold_l' : 'hold_r'], q = i ? 'l' : 'r', T = clock + i*.37, sn = f => Math.sin(T*f*6.283);
      beast.group.updateWorldMatrix(true, true); parent.updateWorldMatrix(true, false);
      const P = parent.worldToLocal(bn.g.getWorldPosition(new THREE.Vector3())), pull = beast.bones.head.g.getWorldQuaternion(new THREE.Quaternion()), e = new THREE.Euler().setFromQuaternion(pull, 'YXZ'), at = m.at || 0, tau = (u-at)*L;
      // o braco passa por cima da ponta: ombro 9 abaixo do gancho fica o tronco
      const hang = () => { const o = new THREE.Vector3(0, -20.5, 0), r = new THREE.Euler(-e.x*.55, Math.PI, 0, 'YXZ'); return [P.clone().add(o.applyEuler(new THREE.Euler(e.x*.5, 0, 0))), r]; };
      const kick = k => ({ c_leg_r: { rotation: [k*(18+26*sn(2.1)), 0, 0] }, c_leg_l: { rotation: [k*(18-26*sn(2.1)), 0, 0] }, c_arm_r: { rotation: [-k*(78+12*sn(2.6)), 0, k*-10] }, c_arm_l: { rotation: [-k*(78-12*sn(2.3)), 0, k*10] }, c_head: { rotation: [k*(8+8*sn(1.4)), k*14*sn(.9), 0] } });
      const G = b.group; let pose;
      if (m.cap === 'grab' && tau < 0) { G.position.set((i ? 1 : -1)*14.1, 0, -60); G.rotation.set(0, Math.PI, 0); pose = { c_arm_r: { rotation: [-86+3*sn(.8), 0, 0] }, c_arm_l: { rotation: [-86-3*sn(.8), 0, 0] }, c_leg_r: { rotation: [14*sn(1), 0, 0] }, c_leg_l: { rotation: [-14*sn(1), 0, 0] } }; }
      else if (m.cap === 'toss' && tau >= 0) {
        // solto no alto: arco para a frente, gira e cai
        const p0 = b.p0 || (b.p0 = hang()[0]), vz = -92-i*16, vy = 112+i*14, g = 330, x = p0.x*(1+tau*.9); let y = p0.y+10+vy*tau-g*tau*tau/2; const tl = (vy+Math.sqrt(vy*vy+2*g*(p0.y+8)))/g, k = Math.min(tau, tl); y = Math.max(2, p0.y+10+vy*k-g*k*k/2); b.down = tau >= tl; if (b.down && !b.was) this.landed = G.position.clone(); b.was = b.down;
        G.position.set(x*1, y, p0.z+vz*k); const a = Math.min(1, k/tl); G.rotation.set(-Math.PI/2*a-6.283*a, Math.PI, 0, 'YXZ'); pose = b.down ? { c_arm_r: { rotation: [-150, 0, -20] }, c_arm_l: { rotation: [-160, 0, 24] } } : kick(1.3);
      } else { b.p0 = null; b.was = false; const [p, r] = hang(); G.position.copy(p); G.rotation.copy(r); const f = m.cap === 'grab' ? Math.min(1, tau/.12) : 1; pose = kick(f < 1 ? .4+.6*f : 1); }
      b.pose(pose);
    });
  }
}
// risco de ar na ponta das asas: a ponta deixa pontos que ficam para tras; a linha afina ate sumir
class Trails {
  constructor(scene) { this.life = .42; this.p = [[], []]; const g = new THREE.BoxGeometry(1, 1, 1); this.m = [.9, .62, .34].map(o => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false }));
    this.s = [0,1].map(() => Array.from({ length: 34 }, () => { const e = new THREE.Mesh(g, this.m[0]); e.visible = false; scene.add(e); return e; })); }
  update(beast, t, u, speed, dt) {
    const on = t && u >= t.frm && u <= t.to && beast.bones.wing3_r, V = new THREE.Vector3(), th = beast.bones.body ? Math.max(0, -beast.bones.body.g.rotation.x) : 0;
    ['r','l'].forEach((q, i) => { const P = this.p[i], back = speed*1.15*dt;
      for (const o of P) { o.age += dt; o.v.z += back*Math.cos(th*.8); o.v.y += back*Math.sin(th*.8); }
      while (P.length && P[P.length-1].age > this.life) P.pop();
      if (dt > 0) for (let a = 1; a+1 < P.length; a++) P[a].v.lerp(V.copy(P[a-1].v).add(P[a+1].v).multiplyScalar(.5), .35);
      if (on) { const w = beast.bones['wing3_'+q].g; w.updateWorldMatrix(true, false); if (dt > 0 || !P.length) P.unshift({ v: w.localToWorld(new THREE.Vector3((i ? -1 : 1)*t.at[0], t.at[1], t.at[2])), age: 0 }); }
      // no maximo um ponto por trecho: em tela rapida os pontos sobram
      const n = this.s[i].length, step = Math.max(1, Math.ceil((P.length-1)/n)); let k = 0;
      for (let a = 0; a+1 < P.length && k < n; a += step, k++) { const A = P[a], B = P[Math.min(a+step, P.length-1)], e = this.s[i][k], f = A.age/this.life, L = A.v.distanceTo(B.v); e.visible = L > .01; if (!e.visible) continue;
        e.position.copy(A.v).add(B.v).multiplyScalar(.5); const w = Math.max(.25, 1.05*(1-f)); e.scale.set(w, w, L+.3); e.up.set(0, 1, 0); e.lookAt(V.copy(B.v)); e.material = this.m[f < .4 ? 0 : f < .72 ? 1 : 2]; }
      for (; k < n; k++) this.s[i][k].visible = false; });
  }
}
// ---- som: tudo gerado por codigo, nenhum arquivo e nada do Minecraft.
// camada: o = onda ou n = ruido; t atraso, d duracao, f caminho da altura, g volume, a subida, r descida, lp/hp/bp caminho do filtro, q, am [ritmo, forca], fm [ritmo, Hz]
const SOUND = {
  paw: [{n:1,lp:[900,300],d:.09,g:1.5},{o:'sine',f:[150,70],d:.08,g:.9}], hoof: [{o:'triangle',f:[260,85],d:.1,g:1.2},{n:1,bp:[900],q:1.2,d:.055,g:1.5}], claw: [{n:1,bp:[1500],q:1.4,d:.05,g:1.8},{o:'triangle',f:[230,95],d:.08,g:1}],
  tick: [{n:1,bp:[2800],q:3,d:.028,g:2.6}], drag: [{n:1,lp:[700,240],d:.2,g:1.4,a:.04},{o:'sine',f:[92,45],d:.16,g:.6}], lava: [{o:'sine',f:[150,300],d:.12,g:.8},{n:1,lp:[700],d:.13,g:.9}],
  heavy: [{o:'sine',f:[88,32],d:.38,g:1.5},{o:'triangle',f:[190,58],d:.24,g:1.1},{n:1,lp:[620,110],d:.34,g:2},{n:1,bp:[520],d:.07,g:1.1}],
  growl: [{o:'sawtooth',f:[70,62,76,60],d:.9,g:.55,am:[28,.7],lp:[600],a:.08,r:.3},{n:1,bp:[420],d:.9,g:.3,am:[28,.6],a:.08,r:.3}], snarl: [{o:'sawtooth',f:[120,175,105],d:.38,g:.7,am:[34,.6],lp:[1500],a:.03,r:.14},{n:1,bp:[1100],d:.36,g:.4,am:[34,.5]}],
  howl: [{o:'triangle',f:[270,460,520,505,470,330],d:2.3,g:.5,fm:[5.5,6],a:.22,r:.7},{o:'sawtooth',f:[270,460,520,505,470,330],d:2.3,g:.09,lp:[1500],a:.25,r:.7}],
  bleat: [{o:'sawtooth',f:[330,365,300],d:.75,g:.6,am:[11,.6],bp:[1150],q:1.4,a:.04,r:.2},{o:'sawtooth',f:[330,365,300],d:.75,g:.25,am:[11,.6],lp:[700],a:.04,r:.2}],
  moo: [{o:'sawtooth',f:[82,104,98,70],d:1.5,g:.7,lp:[380,760,360],a:.16,r:.45},{o:'sawtooth',f:[164,208,196,140],d:1.5,g:.2,bp:[620],q:1.2,a:.2,r:.45}], grunt: [{o:'sawtooth',f:[100,82],d:.32,g:.7,lp:[520],am:[24,.5],a:.03,r:.15},{n:1,lp:[500],d:.3,g:.3}],
  squawk: [{o:'sawtooth',f:[430,640,370],d:.34,g:.8,am:[45,.6],bp:[1500],q:1.6,a:.02,r:.12},{n:1,bp:[2300],d:.3,g:.3}], drum: [{o:'sine',f:[104,82],d:.55,g:.8,am:[13,.7],a:.05,r:.2},{o:'triangle',f:[208,164],d:.55,g:.15,am:[13,.7]}],
  bellow: [{o:'sawtooth',f:[128,172,150,108],d:1.5,g:.65,lp:[500,1000,500],am:[24,.45],a:.12,r:.45}], bugle: [{o:'triangle',f:[230,420,880,905,860,400],d:1.95,g:.38,fm:[6,9],a:.18,r:.5},{o:'sawtooth',f:[105,140,122,90],d:1.95,g:.3,lp:[520],am:[22,.5],a:.15,r:.5}],
  neigh: [{o:'sawtooth',f:[680,1060,900,620,420],d:1.2,g:.6,am:[15,.55],bp:[1700],q:.9,a:.05,r:.35},{n:1,bp:[2400],d:1,g:.1,am:[15,.55],a:.1,r:.4}], snort: [{n:1,bp:[760,340],q:.8,d:.34,g:.9,am:[30,.5],a:.03,r:.18}],
  heehaw: [0,.95].flatMap(t => [{o:'sawtooth',t,f:[520,700],d:.36,g:.45,bp:[1500],q:1,a:.05,r:.1},{o:'sawtooth',t:t+.42,f:[260,175],d:.46,g:.6,lp:[1000],am:[20,.4],a:.03,r:.15}]),
  hiss: [{n:1,hp:[2600],d:.85,g:.5,a:.12,r:.45}], chitter: [{n:1,bp:[2500],q:5,d:.55,g:1,am:[23,1],a:.03,r:.15}], clack: [{n:1,bp:[1800],q:4,d:.045,g:3.2},{o:'square',f:[900,480],d:.03,g:.14}],
  roar: [{o:'sawtooth',f:[60,90,82,50],d:1.45,g:.8,lp:[480,1300,520],am:[31,.5],a:.09,r:.5},{o:'sawtooth',f:[91,134,121,76],d:1.45,g:.35,lp:[900],a:.09,r:.5},{n:1,bp:[300,950,300],d:1.45,g:.5,a:.1,r:.5}],
  screech: [{o:'sawtooth',f:[2050,2600,1700],d:.55,g:.42,bp:[2500],q:1.6,am:[38,.3],a:.03,r:.25},{o:'sawtooth',t:.62,f:[2200,1650],d:.3,g:.28,bp:[2300],q:1.6,a:.02,r:.15}], wail: [{o:'triangle',f:[880,1320,500],d:.95,g:.4,fm:[17,55],a:.08,r:.4},{n:1,bp:[1500,2200,800],d:.95,g:.22,a:.1,r:.4}],
  low: [{o:'sawtooth',f:[98,76],d:.65,g:.6,lp:[620],a:.08,r:.3}], whistle: [{o:'sine',f:[1500,2900,2150],d:.36,g:.3,a:.03,r:.1},{n:1,t:.42,bp:[4200],q:6,d:.45,g:.9,am:[31,1]}], groan: [{o:'sawtooth',f:[92,130,84],d:1.2,g:.75,lp:[420,800,400],am:[18,.5],a:.12,r:.4}],
  oink: [0,.22].map(t => ({o:'sawtooth',t,f:[185,265,150],d:.17,g:.8,bp:[900],q:1,am:[38,.5],a:.02,r:.06})), squeal: [{o:'sawtooth',f:[600,1150,880],d:.5,g:.5,bp:[2100],q:1,am:[27,.3],a:.03,r:.18}], bear: [{o:'sawtooth',f:[56,82,74,46],d:1.6,g:.85,lp:[380,820,380],am:[26,.6],a:.12,r:.5},{n:1,bp:[360],d:1.6,g:.4,am:[26,.5],a:.12,r:.5}],
  warble: [{o:'triangle',f:[250,430,290,390],d:.62,g:.5,fm:[9,28],a:.04,r:.2}], coo: [{o:'sine',f:[610,910,760],d:.75,g:.36,fm:[6,18],a:.1,r:.3},{o:'triangle',f:[305,455,380],d:.75,g:.14,a:.1,r:.3}], blub: [0,.13,.3].map((t, i) => ({o:'sine',t,f:[220+i*60,520+i*90],d:.11,g:.5,a:.02,r:.05})),
  whoosh: [{n:1,bp:[450,1800,500],d:.3,g:.8,a:.1,r:.16}], hit: [{o:'sine',f:[165,48],d:.16,g:1},{n:1,lp:[1500,400],d:.08,g:.8}], slam: [{o:'sine',f:[70,25],d:.8,g:1.5},{o:'triangle',f:[210,48],d:.4,g:1},{n:1,lp:[1100,90],d:.75,g:2}], land: [{o:'sine',f:[95,38],d:.22,g:.9},{n:1,lp:[480,150],d:.17,g:.8}],
  flap: [{n:1,lp:[240,760,200],d:.28,g:.9,a:.1,r:.14}], splash: [{n:1,bp:[850,2300,650],d:.75,g:.9,a:.03,r:.5},{n:1,lp:[520],d:.42,g:.6,r:.3}], swish: [{n:1,lp:[300,900,260],d:.45,g:.45,a:.16,r:.22}], launch: [{n:1,lp:[2000,260],d:.32,g:.8,r:.24},{o:'sine',f:[230,68],d:.22,g:.7}],
  drop: [{o:'square',f:[1100],d:.014,g:.2},{n:1,hp:[1800],d:.02,g:.5},{n:1,t:.05,hp:[3200],d:.5,g:.12,a:.1,r:.3}], boom: [{o:'sine',f:[85,24],d:1,g:1.3},{o:'triangle',f:[240,45],d:.4,g:.7},{n:1,lp:[2400,130],d:1.3,g:1.9,r:1.1}], shut: [{n:1,bp:[700],q:2.5,d:.09,g:1},{o:'sine',f:[260,120],d:.09,g:.7}], spit: [{n:1,bp:[850,2700],d:.17,g:.9,a:.02,r:.09}], squirt: [{n:1,bp:[2700,850],d:.32,g:.6,r:.2}], thrum: [{n:1,bp:[1300,2600],q:2,d:.4,g:.6,a:.03,r:.2},{o:'triangle',f:[520,180],d:.18,g:.3}]
};
// sons que duram enquanto a cena pede
const LOOP = { wind: ['bandpass',620,.7,.9], fire: ['lowpass',900,.6,1.1,13], sand: ['bandpass',1500,.5,.7,19], water: ['lowpass',520,.7,.8,2], web: ['highpass',2400,.7,.35] };
// passo, voz e golpe de cada bicho. O numero do passo e o peso: volume e altura
const VOICE = { war_wolf: ['paw',.55,'growl','snarl'], war_ram: ['hoof',.7,'bleat','grunt'], war_buffalo: ['heavy',1,'moo','grunt'], terror_bird: ['claw',.75,'drum','squawk'], great_stag: ['hoof',.65,'bellow','grunt'], giant_elk: ['hoof',.95,'bellow','grunt'], war_horse: ['hoof',.9,'neigh','neigh'], giant_spider: ['tick',.5,'hiss','chitter'], sand_scorpion: ['tick',.6,'chitter','clack'], night_scorpion: ['tick',.6,'chitter','clack'], nether_draken: ['heavy',.6,'growl','roar'], war_eagle: ['claw',.3,'screech','screech'], phantom: ['tick',0,'wail','wail'], war_turtle: ['drag',.7,'low','grunt'], dolphin: ['tick',0,'whistle','whistle'], horse: ['hoof',.7,'neigh','neigh'], donkey: ['hoof',.55,'heehaw','snort'], camel: ['paw',.9,'groan','groan'], pig: ['hoof',.3,'oink','squeal'], polar_bear: ['paw',1,'growl','bear'], strider: ['lava',.6,'warble','warble'], happy_ghast: ['tick',0,'coo','coo'], nautilus: ['tick',0,'blub','blub'] };
const V_ = 'voice', E_ = 'effort';
const CUES = { attack: [[.1,E_],[.42,'whoosh'],[.57,'hit']], howl: [[.1,'howl']], bellow: [[.12,'bellow']], stomp: [[.12,E_],[.59,'slam']], leap: [[.12,E_],[.24,'whoosh'],[.8,'land']], web_shot: [[.1,'chitter'],[.34,'thrum']], fire_breath: [[.1,'roar']], fly: [[.2,'flap']], fly_fast: [[.2,'flap']], takeoff: [[.05,V_],[.18,'flap'],[.45,'flap'],[.72,'flap']], dive: [[.06,V_],[.74,'flap']], swoop: [[.08,V_],[.72,'flap']], swim: [[.3,'swish'],[.8,'swish']], sprint: [[.3,'swish'],[.8,'swish']], jump: [[.12,'splash'],[.36,V_],[.85,'splash']], dash: [[.08,E_],[.2,'whoosh']], hide: [[.16,'shut'],[.8,'shut']], climb: [0,.12,.25,.37,.5,.62,.75,.87].map(k => [k+.02,'tick']), gore: [[.08,E_],[.46,'hit'],[.6,V_]], toss: [[.1,E_],[.4,'whoosh']], burrow: [[.05,E_]], shiver: [[.1,V_]] };
const OWNCUE = { horse: { attack: [[.1,V_],[.82,'land']] }, war_horse: { attack: [[.1,V_],[.82,'land']] }, donkey: { attack: [[.1,E_],[.82,'land']] }, camel: { attack: [[.12,E_],[.42,'spit']] }, polar_bear: { bellow: [[.1,'bear']] }, giant_elk: { bellow: [[.1,'bugle']] }, sand_scorpion: { attack: [[.12,E_],[.44,'whoosh'],[.56,'squirt']] }, night_scorpion: { attack: [[.12,E_],[.44,'whoosh'],[.56,'squirt']] } };
class Sfx {
  constructor() { this.on = true; this.loops = {}; this.at = {}; this.wait = 1; }
  // o navegador so deixa tocar depois de um toque
  unlock(ctx) { if (!this.on && !ctx) return; if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!ctx && !A) return; const c = this.c = ctx || new A(), m = this.out = c.createGain(), k = c.createDynamicsCompressor(); m.gain.value = .42; m.connect(k); k.connect(c.destination); const b = this.nz = c.createBuffer(1, c.sampleRate*2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; } if (!ctx && this.c.state === 'suspended') this.c.resume(); }
  set(on) { this.on = on; if (on) this.unlock(); else if (this.c && this.c.suspend) this.c.suspend(); }
  get live() { return this.on && this.c && this.c.state === 'running'; }
  path(p, f, t, d, k = 1) { p.setValueAtTime(f[0]*k, t); for (let i = 1; i < f.length; i++) p.exponentialRampToValueAtTime(f[i]*k, t+d*i/(f.length-1)); if (f.length < 2) p.setValueAtTime(f[0]*k, t); }
  play(name, v = 1, p = 1, gap = .03) { if (!this.live || v <= 0) return; const now = this.c.currentTime; if (now-(this.at[name] ?? -9) < gap) return; this.at[name] = now; this.ring(SOUND[name], now+.005, v, p*(.96+Math.random()*.08)); }
  ring(L, now, v, p) {
    const c = this.c; for (const l of L) { const t = now+(l.t || 0), d = l.d, end = t+d, a = Math.min(l.a ?? .004, d*.5), r = Math.min(l.r ?? d*.85, d-a), g = c.createGain(), src = l.n ? c.createBufferSource() : c.createOscillator(); let last = src;
      if (l.n) { src.buffer = this.nz; src.loop = true; src.loopStart = 0; } else { src.type = l.o; this.path(src.frequency, l.f, t, d, p); if (l.fm) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = l.fm[0]; og.gain.value = l.fm[1]; o.connect(og).connect(src.frequency); o.start(t); o.stop(end); } }
      const fl = l.lp ? ['lowpass',l.lp] : l.hp ? ['highpass',l.hp] : l.bp ? ['bandpass',l.bp] : null; if (fl) { const q = c.createBiquadFilter(); q.type = fl[0]; q.Q.value = l.q ?? .7; this.path(q.frequency, fl[1], t, d, l.n ? Math.sqrt(p) : p); last.connect(q); last = q; }
      if (l.am) { const m = c.createGain(), o = c.createOscillator(), og = c.createGain(); m.gain.value = 1-l.am[1]/2; o.frequency.value = l.am[0]; og.gain.value = l.am[1]/2; o.connect(og).connect(m.gain); o.start(t); o.stop(end); last.connect(m); last = m; }
      const pk = l.g*v; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t+a); g.gain.setValueAtTime(pk, Math.max(t+a, end-r)); g.gain.exponentialRampToValueAtTime(.0006, end); last.connect(g).connect(this.out); if (l.n) src.start(t, Math.random()*1.5); else src.start(t); src.stop(end+.02); }
  }
  // chamado a cada quadro; se ninguem chama, some sozinho
  loop(name, v) { if (!this.live) return; let o = this.loops[name]; const c = this.c, now = c.currentTime; if (!o) { const [type, f, q, g, am] = LOOP[name], s = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(); s.buffer = this.nz; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = 0; s.connect(b); let l = b; if (am) { const m = c.createGain(), a = c.createOscillator(), ag = c.createGain(); m.gain.value = .7; a.frequency.value = am; ag.gain.value = .3; a.connect(ag).connect(m.gain); a.start(); b.connect(m); l = m; } l.connect(k).connect(this.out); s.start(); o = this.loops[name] = { k, g, b, f }; }
    o.k.gain.cancelScheduledValues(now); o.k.gain.setTargetAtTime(v*o.g, now, .07); o.k.gain.setTargetAtTime(0, now+.2, .09); }
}
// em que momento da animacao cada pata bate no chao, medido no proprio modelo
const FOOT = /^(leg|shin|meta|foot)/;
function footfalls(beast, anim) {
  const A = beast.data.anim[anim], m = beast.data.meta[anim] || {}, key = '__f'; if (A[key]) return A[key]; const out = []; Object.defineProperty(A, key, { value: out }); if (!m.speed || m.alt || m.water || m.wall) return out;
  const B = beast.data.geo.bones, kids = n => B.some(b => b.parent === n && FOOT.test(b.name)), feet = B.filter(b => FOOT.test(b.name) && !kids(b.name)).map(b => b.name), N = 48, inv = new THREE.Matrix4(), v = new THREE.Vector3(), keep = beast.lastPose || {};
  const pts = feet.map(n => { const o = []; beast.bones[n].g.traverse(e => { if (e.isMesh && e.material === beast.mat) { const p = e.geometry.attributes.position; for (let i = 0; i < p.count; i++) o.push([e, new THREE.Vector3().fromBufferAttribute(p, i)]); } }); return o; }), Y = feet.map(() => []);
  for (let i = 0; i < N; i++) { beast.pose(beast.sample(anim, i/N*A.animation_length)); beast.group.updateMatrixWorld(true); inv.copy(beast.group.matrixWorld).invert(); pts.forEach((P, k) => { let y = 99; for (const [e, q] of P) y = Math.min(y, v.copy(q).applyMatrix4(e.matrixWorld).applyMatrix4(inv).y); Y[k].push(y); }); }
  beast.pose(keep);
  feet.forEach((n, k) => { const y = Y[k], lo = Math.min(...y), hi = Math.max(...y), th = lo+(hi-lo)*.14; if (hi-lo < .7) return; let i = y.indexOf(hi), g = 0; while (y[i] > th && g++ < N) i = (i+1)%N; out.push([i/N, n]); });
  return out;
}
