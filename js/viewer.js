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
