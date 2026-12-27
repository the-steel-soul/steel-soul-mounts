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
// "folha.webp#x,y,w,h" e um pedaco de uma folha: uma imagem so para todos os materiais de uma armadura
const sheets = {}; function cut(uri, onload) {
  const [u, r] = uri.split('#'), [x, y, w, h] = r.split(',').map(Number), c = document.createElement('canvas'), t = new THREE.Texture(c); c.width = w; c.height = h; c.complete = false; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  const i = sheets[u] || (sheets[u] = new Promise((ok, no) => { const e = new Image(); e.onload = () => ok(e); e.onerror = no; e.src = u; })); i.then(e => { c.getContext('2d').drawImage(e, x, y, w, h, 0, 0, w, h); c.complete = true; t.needsUpdate = true; if (onload) onload(t); }).catch(() => { delete sheets[u]; }); return t; }
function tex(uri, onload) { if (/#[\d,]+$/.test(uri)) return cut(uri, onload); const t = new THREE.TextureLoader().load(uri, onload); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
// componentes na armadura: a folha de zonas diz o que e tira, pano, borda, cravo, ponta e gema; aqui cada uma recebe a cor do que foi colocado
const pixels = {}, pix = uri => pixels[uri] || (pixels[uri] = new Promise((ok, no) => { const [u, r] = uri.startsWith('data:') ? [uri] : uri.split('#'), i = new Image(); i.onload = () => { const [x, y, w, h] = r ? r.split(',').map(Number) : [0, 0, i.width, i.height], c = document.createElement('canvas'), X = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; X.drawImage(i, x, y, w, h, 0, 0, w, h); ok(X.getImageData(0, 0, w, h)); }; i.onerror = no; i.src = u; }));
const rgb = h => [1, 3, 5].map(i => parseInt((h[0] === '#' ? h : '#'+h).slice(i, i+2), 16)), GEMS = { diamond: ['#1f8584','#6bdacd','#e4fffb'], quartz: ['#b3a69c','#ece6df','#ffffff'], redstone: ['#7a0a08','#dc2a1c','#ff8a6a'], slime: ['#4c8a40','#6fb85c','#c8f5b4'], golden_apple: ['#b27a1f','#f4d054','#fff2b0'] };
function dress(map, zones, sel, glow) {
  const c = document.createElement('canvas'), t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; const up = sel.up || {}, R = MOD.ramp;
  Promise.all([pix(map), pix(zones)]).then(([a, z]) => { c.width = a.width; c.height = a.height; const o = new ImageData(new Uint8ClampedArray(a.data), a.width, a.height), d = o.data, Z = z.data, f = R[sel.frame], l = R[sel.lining];
    for (let i = 0; i < d.length; i += 4) { if (!Z[i+3]) continue; const k = Math.round(Z[i]/20), q = Math.round(Z[i+1]/50), n = Math.round(Z[i+2]/60); let h = null, lit = false;
      if (k === 4 && up.diamond >= n) { h = GEMS.diamond[q > 1 ? 2 : 1]; lit = q > 1; } else if (k === 5 && up.quartz >= n) h = GEMS.quartz[Math.min(2, q+1)]; else if (k === 6 && up.redstone) { h = GEMS.redstone[Math.min(2, q-1+(up.redstone > 2))]; lit = true; } else if (k === 7 && up.slime) h = GEMS.slime[Math.min(2, q)]; else if (k === 8 && up.golden_apple) h = GEMS.golden_apple[1+(i/4 % 3 === 0)];
      else if (f && (k === 1 || k === 4 || k === 5 || k === 7 || k === 8)) h = f[Math.min(4, q+1)]; else if (l && k === 2) h = l[Math.min(4, q+(sel.lining === 'string' ? 1 : 0))]; else if (l && k === 3) h = l[q+1];
      if (glow) { if (lit) { [d[i], d[i+1], d[i+2]] = rgb(h); d[i+3] = 255; } } else if (h) [d[i], d[i+1], d[i+2]] = rgb(h); }
    c.getContext('2d').putImageData(o, 0, 0); t.needsUpdate = true; });
  return t;
}
// modulo que falta: sombra cinza no lugar dele, e dourada quando escolhido
const HOLO = new THREE.MeshBasicMaterial({ color: 0x6a6a6a, transparent: true, opacity: .42, depthWrite: false }), HOLO_ON = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .8, depthWrite: false });
const PARTS = { head: 'head horn fang jaw palp', legs: 'leg thigh shin meta foot arm hand claw pinch tent', tail: 'tail sting wing fin flip fluke' };
const partOf = b => { for (const p in PARTS) if (PARTS[p].split(' ').some(q => b.startsWith(q))) return p; return 'body'; };
class Beast {
  constructor(name, onload) {
    const D = this.data = MOUNTS[name], G = D.geo; this.name = name; this.bones = {}; this.group = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ map: tex(D.tex, onload), side: /skeleton_horse/.test(D.identifier || D.name || '') || name === 'skeleton_horse' ? THREE.DoubleSide : THREE.FrontSide, alphaTest: .5 });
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
    for (const h of ['chamfron','helm','collar']) if (this.bones[h]) this.bones[h].g.visible = !(sel.mods ? Object.values(sel.mods).some(Boolean) : h === 'collar' ? sel.body : sel.head);
    const A = this.data.armor, D = A.geo.description, plus = A.zones && (sel.frame || sel.lining || sel.up), get = (u, g) => plus ? dress(u, A.zones, sel, g) : tex(u, onload), mat = k => this.am[k] || (this.am[k] = new THREE.MeshLambertMaterial({ map: get(A.tex[k]), emissive: 0x6a6a6a, emissiveMap: get(A.glow[k], true), alphaTest: .5, side: THREE.DoubleSide }));
    for (const b of A.geo.bones) { const B = this.bones[b.name], part = sel[partOf(b.name)]; if (!part && !sel.mods) continue; let ci = -1; for (const c of b.cubes || []) { const mod = ((A.mods || {})[b.name] || [])[++ci], kind = sel.mods ? sel.mods[mod] : part; let q = B.piv; const m = new THREE.Mesh(boxGeo(c, c.rotation ? [-c.pivot[0], c.pivot[1], c.pivot[2]] : q, D.texture_width, D.texture_height), kind ? mat(kind) : HOLO); m.userData.mod = mod; if (!kind) { m.visible = false; m.userData.holo = true; }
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
    b.g.rotation.set(-(b.rot[0]+r[0])*R, -(b.rot[1]+r[1])*R, (b.rot[2]+r[2])*R); b.g.position.set(b.base[0]-p[0], b.base[1]+p[1], b.base[2]+p[2]); const z = q.scale || [1,1,1]; b.g.scale.set(z[0] || 1e-4, z[1] || 1e-4, z[2] || 1e-4); } }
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
const mix = (A, B, f) => { const o = {}; for (const b of new Set([...Object.keys(A), ...Object.keys(B)])) { o[b] = {}; for (const k of ['rotation','position']) { const x = (A[b]||{})[k] || [0,0,0], y = (B[b]||{})[k] || [0,0,0]; o[b][k] = x.map((v, i) => v + (y[i]-v)*f); } const u = (A[b]||{}).scale, w = (B[b]||{}).scale; if (u || w) o[b].scale = (u || [1,1,1]).map((v, i) => v + ((w || [1,1,1])[i]-v)*f); } return o; };
// presos na galhada: hold_r e hold_l sao os pontos onde a ponta passa por baixo dos bracos
class Captives {
  constructor(onload) { this.c = [0,1].map(() => { const b = new Beast('captive', onload); b.group.visible = false; return b; }); }
  add(parent) { this.c.forEach(b => parent.add(b.group)); }
  // escorpiao: um so, preso entre as pincas ate levar o ferrao
  pinch(beast, parent, u, clock) {
    this.landed = false; this.c[1].group.visible = false; const b = this.c[0], G = b.group; G.visible = true; const w = n => parent.worldToLocal(beast.bones[n].g.localToWorld(new THREE.Vector3(0, 0, -9))), sn = f => Math.sin(clock*f*6.283);
    beast.group.updateWorldMatrix(true, true); parent.updateWorldMatrix(true, false); const held = u > .2 && u < .85, z = Math.min(-29, (w('pinch_r').z+w('pinch_l').z)/2-1), up = held ? Math.min(1, (u-.2)/.12)*3.5 : 0, hit = Math.max(0, 1-Math.abs(u-.6)/.06);
    G.position.set(0, up, z-hit*1.5); G.rotation.set(-.16*hit, Math.PI, held && u < .56 ? .05*sn(3) : 0, 'YXZ');
    const k = held && u < .6 ? 1 : 0, limp = u >= .6 ? 1 : 0; b.pose({ c_arm_r: { rotation: [-86*(1-limp)+k*20*sn(3), 0, 0] }, c_arm_l: { rotation: [-86*(1-limp)-k*20*sn(2.7), 0, 0] }, c_leg_r: { rotation: [k*24*sn(2.4), 0, 0] }, c_leg_l: { rotation: [-k*24*sn(2.4), 0, 0] }, c_head: { rotation: [limp*22, k*16*sn(1.6), 0] } });
  }
  update(beast, parent, m, u, L, clock) {
    if (m.cap === 'pinch') return this.pinch(beast, parent, u, clock); const on = !!(m.cap && beast.bones.hold_r); this.landed = false; this.c.forEach((b, i) => {
      b.group.visible = on; if (!on) return; const s = i ? 1 : -1, bn = beast.bones[i ? 'hold_l' : 'hold_r'], q = i ? 'l' : 'r', T = clock + i*.37, sn = f => Math.sin(T*f*6.283);
      beast.group.updateWorldMatrix(true, true); parent.updateWorldMatrix(true, false);
      const P = parent.worldToLocal(bn.g.getWorldPosition(new THREE.Vector3())), pull = beast.bones.head.g.getWorldQuaternion(new THREE.Quaternion()), e = new THREE.Euler().setFromQuaternion(pull, 'YXZ'), at = Array.isArray(m.at) ? m.at[i] : m.at || 0, tau = (u-at)*L;
      // o braco passa por cima da ponta: ombro 9 abaixo do gancho fica o tronco
      const hang = () => { const o = new THREE.Vector3(0, -20.5, 0), r = new THREE.Euler(-e.x*.55, Math.PI, 0, 'YXZ'); return [P.clone().add(o.applyEuler(new THREE.Euler(e.x*.5, 0, 0))), r]; };
      const kick = k => ({ c_leg_r: { rotation: [k*(18+26*sn(2.1)), 0, 0] }, c_leg_l: { rotation: [k*(18-26*sn(2.1)), 0, 0] }, c_arm_r: { rotation: [-k*(78+12*sn(2.6)), 0, k*-10] }, c_arm_l: { rotation: [-k*(78-12*sn(2.3)), 0, k*10] }, c_head: { rotation: [k*(8+8*sn(1.4)), k*14*sn(.9), 0] } });
      const G = b.group; let pose;
      if (m.cap === 'grab' && tau < 0) { G.position.set((i ? -1 : 1)*14.1, 0, -60); G.rotation.set(0, Math.PI, 0); pose = { c_arm_r: { rotation: [-86+3*sn(.8), 0, 0] }, c_arm_l: { rotation: [-86-3*sn(.8), 0, 0] }, c_leg_r: { rotation: [14*sn(1), 0, 0] }, c_leg_l: { rotation: [-14*sn(1), 0, 0] } }; }
      else if (m.cap === 'toss' && tau >= 0) {
        // solto na chicotada: cada um voa para o seu lado, gira e cai
        const p0 = b.p0 || (b.p0 = hang()), O = p0[0], vx = -s*(132+i*10), vy = 92+i*10, vz = -34, g = 330, tl = (vy+Math.sqrt(vy*vy+2*g*Math.max(1, O.y+4)))/g, k = Math.min(tau, tl); b.down = tau >= tl; if (b.down && !b.was) this.landed = G.position.clone(); b.was = b.down;
        G.position.set(O.x+vx*k, Math.max(2, O.y+vy*k-g*k*k/2), O.z+vz*k); const a = Math.min(1, k/tl); G.rotation.set(p0[1].x*(1-a)-Math.PI/2*a-6.283*a, Math.PI-s*1.15*a, 0, 'YXZ'); pose = b.down ? { c_arm_r: { rotation: [-150, 0, -20] }, c_arm_l: { rotation: [-160, 0, 24] } } : kick(1.3);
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
// ---- som: gravacoes CC0 em sounds.js (nada do Minecraft). No jogo o mod usa os sons do proprio Minecraft.
const LOOPV = { wind: .5, fire: .9, sand: .7, water: .35, web: .5 };
// passo, voz e golpe de cada bicho. O numero do passo e o peso: volume e altura
const VOICE = { war_wolf: ['paw',.5,'growl','snarl'], dread_lion: ['paw',.75,'lionlow','lionsnarl'], war_boar: ['hoof',.75,'boargrunt','boarsqueal'], titan_bull: ['heavy',.95,'bulllow','bullsnort'], grizzly: ['paw',1,'grizlow','grizgrunt'], rift_stalker: ['paw',.7,'komhiss','komgrunt'], sporeback_toad: ['toadstep',.8,'toadlow','toadgrunt'], skeleton_horse: ['bonehoof',.55,'ghostsnort','ghostneigh'], ember_steed: ['bonehoof',.8,'ghostsnort','ghostneigh'], soul_steed: ['bonehoof',.8,'ghostsnort','ghostneigh'], hoglin: ['heavy',.75,'hogle','hogang'], ravager: ['heavy',1,'ravlow','ravgrunt'], silverback: ['heavy',.8,'apelow','aperoar'], panda: ['paw',.6,'pandabaa','pandabaa'], war_ram: ['hoof',.6,'bleat','ramgrunt'], marsh_buffalo: ['heavy',1,'moo','grunt'], terror_bird: ['claw',.75,'bird','squawk'], great_stag: ['hoof',.55,'bellow','grunt'], giant_elk: ['hoof',.95,'elkcall','grunt'], war_horse: ['warhoof',1,'warneigh','warsnort'], giant_spider: ['tick',.5,'hiss','chitter'], sand_scorpion: ['tick',.6,'chitter','clack'], night_scorpion: ['tick',.6,'chitter','clack'], nether_draken: ['heavy',.6,'drakegrowl','drakebite'], storm_eagle: ['claw',.3,'screech','screech'], phantom: ['tick',0,'wail','wail'], bulwark_turtle: ['drag',.7,'low','turtlebite'], dolphin: ['tick',0,'whistle','whistle'], horse: ['hoof',.7,'neigh','snort'], donkey: ['hoof',.5,'heehaw','snort'], camel: ['paw',.9,'groan','groan'], pig: ['hoof',.3,'oink','squeal'], polar_bear: ['paw',1,'bearlow','bear'], strider: ['lava',.6,'warble','warble'], happy_ghast: ['tick',0,'coo','ghasthit'], nautilus: ['tick',0,'blub','blub'] };
const V_ = 'voice', E_ = 'effort';
const CUES = { attack: [[.1,E_],[.42,'whoosh'],[.57,'hit']], howl: [[.1,'howl']], bellow: [[.12,'bellow']], stomp: [[.12,E_],[.617,'slam']], leap: [[.12,E_],[.24,'whoosh']], web_shot: [[.1,'chitter'],[.34,'thrum']], claw: [[.12,E_],[.46,'whoosh'],[.58,'hit']], grab: [[.05,V_],[.21,'pinch'],[.5,'whoosh'],[.56,'squirt'],[.58,'hit'],[.86,'pinch']], fire_breath: [[.06,'drakegrowl'],[.29,'launch']], fly: [[.2,'flap']], fly_fast: [[.2,'flap']], takeoff: [[.05,V_],[.18,'flap'],[.45,'flap'],[.72,'flap']], dive: [[.06,V_],[.74,'bigflap']], swoop: [[.08,V_],[.72,'bigflap']], swim: [[.3,'swish'],[.8,'swish']], sprint: [[.3,'swish'],[.8,'swish']], jump: [[.12,'splash'],[.36,V_],[.85,'splash']], dash: [[.08,E_],[.2,'whoosh']], hide: [[.16,'shut'],[.8,'shut']], gore: [[.08,E_],[.46,'hit'],[.6,V_]], toss: [[.1,E_],[.27,'whoosh'],[.62,'whoosh']], burrow: [[.05,E_]], shiver: [[.1,V_]] };
const OWNCUE = { rift_stalker: { attack: [[.06,'komhiss'],[.42,'whoosh'],[.5,'bite'],[.62,E_]], tail_whip: [[.08,'komhiss'],[.38,'whoosh'],[.5,'clawhit'],[.56,E_]], rift: [[.04,'komhiss'],[.32,'riftout'],[.44,'riftin']] }, sporeback_toad: { leap: [[.12,E_],[.2,'whoosh'],[.765,'slam']], attack: [[.1,V_],[.31,'tongue'],[.37,'splat'],[.63,'splat'],[.68,'bite'],[.76,E_]], croak: [.08,.28,.48,.68].map(t => [t,'toadcroak']) }, ember_steed: { bellow: [[.1,'ghostneigh']], attack: [[.08,E_],[.34,'whoosh'],[.44,'whoosh'],[.688,'slam'],[.69,'flamep']] }, soul_steed: { bellow: [[.1,'ghostneigh']], attack: [[.08,E_],[.34,'whoosh'],[.44,'whoosh'],[.688,'slam'],[.69,'flamep']] }, ravager: { bellow: [[.12,'ravroar']], attack: [[.08,E_],[.44,'whoosh'],[.52,'clawhit']] }, titan_bull: { bellow: [[.14,'bullroar']], scrape: [.12,.36,.60].flatMap(t => [[t+.088,'scrape'],[t+.12,E_]]), attack: [[.08,E_],[.4,'whoosh'],[.5,'hit'],[.6,'whoosh']] }, grizzly: { bellow: [[.14,'grizroar']], sniff: Array.from({ length: 8 }, (_, i) => [.1+i*.1, 'sniff']), attack: [[.03,'huff'],[.17,'grizlow'],[.375,'whoosh'],[.415,'clawhit'],[.45,E_],[.595,'whoosh'],[.635,'clawhit'],[.83,'slam']] }, dread_lion: { bellow: [[.13,'lionroar']], attack: [[.1,E_],[.4,'whoosh'],[.52,'hit'],[.62,'bite']] }, war_boar: { attack: [[.1,V_],[.42,'whoosh'],[.54,'hit'],[.58,E_]], dig: [[.12,V_],[.2,'paw'],[.45,'paw'],[.6,V_],[.7,'paw']] }, silverback: { attack: [[.12,E_],[.5,'whoosh'],[.58,'slam']], chest: [[.08,E_],...Array.from({ length: 11 }, (_, i) => [.15+i/15, 'chestbeat'])] }, panda: { sneeze: [[.06,'sniff'],[.26,'sniff'],[.46,'sniff'],[.6,'achoo']], eat: [...Array.from({ length: 7 }, (_, i) => [.18+i*.11, 'crunch'])], attack: [[.1,V_],[.44,'whoosh'],[.55,'hit']] }, horse: { attack: [[.08,E_],[.4,'whoosh'],[.52,'bite']] }, war_horse: { attack: [[.05,V_],[.33,'whoosh'],[.37,'hit'],[.43,'whoosh'],[.47,'hit'],[.688,'stampf']] }, nether_draken: { bellow: [[.25,'roar']], devour: [[.05,'warble'],[.4,V_],[.5,'whoosh'],[.545,'hit'],[.56,'warble'],[.64,E_],[.72,E_],[.79,'snort'],[.9,'bite']] }, happy_ghast: { fly: [], fly_fast: [] }, donkey: { attack: [[.08,E_],[.4,'whoosh'],[.52,'bite']] }, camel: { attack: [[.12,E_],[.42,'camelspit'],[.44,'spit']] }, polar_bear: { bellow: [[.1,'bear']] }, giant_elk: { bellow: [[.08,'elkroar']] }, sand_scorpion: { attack: [[.12,E_],[.44,'whoosh'],[.56,'squirt']] }, night_scorpion: { attack: [[.12,E_],[.44,'whoosh'],[.56,'squirt']] } };
class Sfx {
  constructor() { this.on = true; this.buf = {}; this.loops = {}; this.at = {}; this.turn = {}; }
  // o navegador so deixa tocar depois de um toque
  unlock() {
    if (!this.on) return; const A = window.AudioContext || window.webkitAudioContext; if (!A || !window.SND) return;
    if (!this.c) { const c = this.c = new A(), m = this.out = c.createGain(), k = c.createDynamicsCompressor(); m.gain.value = .85; k.threshold.value = -12; k.ratio.value = 6; k.release.value = .15; m.connect(k); k.connect(c.destination); this.load(); }
    if (this.c.state === 'running') return;
    // iPhone: toca mesmo com a chave de silencioso, e o toque precisa disparar um som na hora
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const c = this.c, z = c.createBufferSource(); z.buffer = c.createBuffer(1, 1, 22050); z.connect(c.destination); z.start(0); const p = c.resume(); if (p && p.catch) p.catch(() => {});
  }
  load() { const jobs = []; for (const n in SND) { this.buf[n] = []; SND[n].forEach((b, i) => jobs.push(new Promise(ok => { const s = atob(b), a = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) a[k] = s.charCodeAt(k); this.c.decodeAudioData(a.buffer, B => { const d = B.getChannelData(0); let q = 0; while (q < d.length && Math.abs(d[q]) < .004) q++; B.skip = n[0] === '~' ? 0 : q/B.sampleRate; { let m = 0; for (let k = 0; k < d.length; k++) m = Math.max(m, Math.abs(d[k])); let h = q; while (h < d.length && Math.abs(d[h]) < m*.5) h++; B.hard = h/B.sampleRate; } this.buf[n][i] = B; ok(); }, () => { console.warn('som', n); ok(); }); }))); } this.ready = Promise.all(jobs); }
  set(on) { this.on = on; if (on) this.unlock(); else if (this.c) this.c.suspend(); }
  // o botao so acende quando o som esta mesmo tocando; o primeiro toque liga, nunca desliga
  toggle() { this.set(!this.live); return this.on; }
  get live() { return !!(this.on && this.c && this.c.state === 'running'); }
  // avisa o botao quando muda de verdade
  poll() { const r = this.live; if (r !== this.was) { this.was = r; if (this.change) this.change(r); } }
  play(name, v = 1, p = 1, gap = .03, len = 0) {
    if (!this.live || v <= 0) return; const L = this.buf[name], now = this.c.currentTime; if (!L || now-(this.at[name] ?? -9) < gap) return; const i = this.turn[name] = ((this.turn[name] ?? -1)+1)%L.length, B = L[i]; if (!B) return; this.at[name] = now;
    const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = B; s.playbackRate.value = p*(.96+Math.random()*.08); g.gain.value = v; s.connect(g).connect(this.out); s.start(now, len ? Math.max(B.skip, (B.hard || 0)-.012) : B.skip); if (len) { g.gain.setValueAtTime(v, now+len*.55); g.gain.linearRampToValueAtTime(0, now+len); s.stop(now+len+.02); }
    return s;
  }
  // chamado a cada quadro; se ninguem chama, some sozinho
  loop(name, v) {
    if (!this.live) return; const B = (this.buf['~'+name] || [])[0], now = this.c.currentTime; if (!B) return; let o = this.loops[name];
    if (!o) { const s = this.c.createBufferSource(), k = this.c.createGain(); s.buffer = B; s.loop = true; s.loopStart = .06; s.loopEnd = B.duration-.08; k.gain.value = 0; s.connect(k).connect(this.out); s.start(); o = this.loops[name] = { k }; }
    o.k.gain.cancelScheduledValues(now); o.k.gain.setTargetAtTime(v*LOOPV[name], now, .07); o.k.gain.setTargetAtTime(0, now+.2, .09);
  }
}
// sensor das patas: a cada quadro mede a altura real de cada pata sobre o chao (ou o tronco, a parede). So ha som quando uma pata que estava no ar encosta
const FOOT = /^(leg|shin|meta|foot)/;
class Paws {
  constructor(beast) {
    const B = beast.data.geo.bones, kids = n => B.some(b => b.parent === n && FOOT.test(b.name)); this.beast = beast; this.inv = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.now = 0; this.clear = 0;
    this.feet = B.filter(b => FOOT.test(b.name) && !kids(b.name)).map(b => { const pts = []; beast.bones[b.name].g.traverse(e => { if (e.isMesh && e.material === beast.mat) { const p = e.geometry.attributes.position, seen = new Set(); for (let i = 0; i < p.count; i++) { const q = new THREE.Vector3().fromBufferAttribute(p, i), k = q.x+','+q.y+','+q.z; if (!seen.has(k)) { seen.add(k); pts.push([e, q]); } } } }); return { n: b.name, pts, up: false, y: 0, fall: 0, last: -9, at: new THREE.Vector3() }; }).filter(f => f.pts.length);
  }
  reset() { for (const f of this.feet) { f.up = false; f.fwd = 0; f.z = undefined; f.y = 0; f.fall = 0; f.last = -9; } this.clear = 0; }
  low(f) { let y = 99, z = 0; for (const [e, q] of f.pts) { this.v.copy(q).applyMatrix4(e.matrixWorld).applyMatrix4(this.inv); z += this.v.z; if (this.v.y < y) y = this.v.y; } return [y, z/f.pts.length]; }
  // quanto cada pata sobe e desce nesse movimento: disso saem as alturas de "no ar" e "encostou". Pata que mal se mexe ou que nunca chega ao chao nao faz som
  learn(anim) {
    const M = this.beast.data.meta[anim] || {}, A = this.beast.data.anim[anim], key = '__f'; if (!A) return; let R = A[key];
    if (!R) { const N = 40, b = this.beast, keep = b.lastPose || {}, Y = this.feet.map(() => []); for (let i = 0; i <= N; i++) { b.pose(b.sample(anim, i/N*A.animation_length)); b.group.updateMatrixWorld(true); this.inv.copy(b.group.matrixWorld).invert(); this.feet.forEach((f, k) => Y[k].push(this.low(f))); } b.pose(keep); b.group.updateMatrixWorld(true);
      R = Y.map(q => { const y = q.map(e => e[0]), z = q.map(e => e[1]), lo = Math.min(...y), d = Math.max(...y)-lo; if (d < .6) return null;
        // andando: a pata assenta quando para de ir para a frente e desce ate a altura em que ela empurra o chao
        if (M.speed && A.loop) { const st = y.filter((_, i) => i && z[i] > z[i-1]), s = Math.min(...st); return st.length < 3 || s > 4.5 ? null : [s+Math.min(.5*(Math.max(...st)-s), 1.1), 99, (Math.max(...z)-Math.min(...z))*.2]; }
        // golpe, pulo, rugido: a pata precisa sair do chao de verdade e voltar
        return y[0] > 2.6 || Math.max(...y) < y[0]+1.6 ? null : [y[0]+.6, y[0]+1.6]; }); Object.defineProperty(A, key, { value: R }); }
    this.feet.forEach((f, k) => f.band = R[k]); this.of = anim;
  }
  // floor(p): altura do chao embaixo daquele ponto, no espaco do bicho. Devolve as patas que tocaram agora
  update(dt, anim, floor) {
    if (dt <= 0) return []; if (this.of !== anim) this.learn(anim); this.now += dt; const out = []; this.inv.copy(this.beast.group.matrixWorld).invert(); let any = false;
    for (const f of this.feet) { let y = 99, z = 0; const w = new THREE.Vector3(); for (const [e, q] of f.pts) { this.v.copy(q).applyMatrix4(e.matrixWorld); w.copy(this.v); this.v.applyMatrix4(this.inv); z += this.v.z; if (this.v.y < y) { y = this.v.y; f.at.copy(w); } }
      y -= floor ? floor(f.at) : 0; z /= f.pts.length; const back = z-(f.z ?? z); f.z = z; f.fall = Math.max((f.y-y)/dt, f.fall*Math.exp(-dt*14)); f.y = y;
      if (y < (f.band ? f.band[0]+.8 : 1.5)) any = true; if (!f.band) continue; const go = f.band[2];
      if (back < 0) f.fwd = (f.fwd || 0)-back; else if (!f.up) f.fwd = 0;
      if (go ? f.fwd > go : y > f.band[1]) f.up = true; if (f.up && y < f.band[0] && (!go || back > 0)) { f.up = false; f.fwd = 0; out.push({ n: f.n, at: f.at, force: Math.min(1, f.fall/170), since: this.now-f.last, flight: this.clear }); f.last = this.now; f.fall = 0; } }
    this.clear = any ? 0 : this.clear+dt; return out;
  }
}
