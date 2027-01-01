/* Textos do idioma da pagina + dados do mod (js/mod.js, gerado do mesmo gerador do mod). */
(() => {
const $ = i => document.getElementById(i), L = JSON.parse($('i18n').textContent), U = L.ui, B = document.documentElement.dataset.base, H = document.documentElement.lang;
const f = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]), on = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) fn(b.dataset.k, b); }), press = (id, k) => $(id).querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
$('lang').onchange = e => { location.href = B + (e.target.value === 'en' ? '' : e.target.value + '/') + (B ? '' : '') + location.hash; };
// ---- dados e contas (as mesmas de BardingTraits)
const K = MOD.kinds, MAT = MOD.mats, BAR = Object.keys(MAT).filter(m => m !== 'wood'), P = ['head','body','legs','tail'], PT = { head: 1, body: 3, legs: 2, tail: 1 }, F = n => MOD.face[n], I = n => MOD.item[n], img = (u, a = '') => `<img src="${u}" alt="${a}">`;
const num = v => (Math.round(v*10)/10).toLocaleString(H), sv = (k, v) => { const t = MOD.stat[k][1]; if (t === 'n') return (v > 0 ? '+' : '') + num(v); const n = (t === 'm' ? -v : v)*100; return (n > 0 ? '+' : '') + num(n) + '%'; }, sl = (k, v) => `${L.stat[k]} ${sv(k, v)}`;
const chips = (e, pr) => `<div class="chips">${pr === undefined ? '' : `<span class="pr">${U.prot} ${pr}</span>`}${e.map(([k, v]) => `<span class="${v < 0 ? 'bad' : ''}">${sl(k, v)}</span>`).join('')}</div>`;
// ---- ficha da montaria
const BORN = { marsh_buffalo: ['a',10,'2–4'], terror_bird: ['a',10,'2–4'], war_ram: ['a',15,'2–4'], war_wolf: ['a',6,'2–4'], great_stag: ['a',8,'1–3'], giant_elk: ['a',5], sand_scorpion: ['a',15], bulwark_turtle: ['a',17], storm_eagle: ['a',13,'1–2'], nether_draken: ['m',13], giant_spider: ['m',8], night_scorpion: ['m',8], war_horse: ['h',10], dread_lion: ['a',8,'2–4'], war_boar: ['a',8], titan_bull: ['c',20], grizzly: ['a',5,'1–2'], silverback: ['a',7], rift_stalker: ['m',6], sporeback_toad: ['m',10,'1–2'], ember_steed: ['m',6,'1–3'], soul_steed: ['m',8,'1–3'] };
let hero = 'war_wolf', heroArm = 'iron', anim = 'idle'; const opt = { rider: true, saddle: true, lantern: true, ejector: true };
function card() {
  const b = BORN[hero]; $('cn').textContent = L.name[hero]; $('cd').textContent = L.desc[hero];
  $('cl').innerHTML = [[U.lives, L.where[hero]], [U.chance, b ? f(U['ch_'+b[0]], { n: b[1] }) + (b[2] ? (/^zh/.test(H) ? '，' : /^ja/.test(H) ? '、' : ', ') + f(U.herd, { n: b[2] }) : '') : U.ch_v], [U.tame, L.tame[hero]], [U.wears, L.theme[hero]]].map(([a, c]) => `<dt>${a}</dt><dd>${c}</dd>`).join('');
  const S = window.Stage; if (!S) return; $('gear').innerHTML = ['rider','saddle','lantern','ejector'].filter(k => k === 'rider' || S.has(k)).map(k => `<button data-k="${k}" aria-pressed="${opt[k]}">${U[k]}</button>`).join('');
  $('moves').innerHTML = S.anims().map(k => `<button data-k="${k}" aria-pressed="${k === anim}">${L.anim[k]}</button>`).join('') + `<i class="sep"></i><button data-k="!" aria-pressed="${S.paused}">${U.pause}</button><button data-k="~" aria-pressed="${S.sound()}">${U.sound}</button>`;
}
const all = m => ({ head: m, body: m, legs: m, tail: m });
function pick(n, m) { hero = n; if (m !== undefined) heroArm = m; press('hot', n); press('mats', heroArm); const S = window.Stage; if (S) { S.open(n, all(heroArm)); S.yaw = n === 'nether_draken' ? 82 : 42; const a = S.anims(); anim = a.includes('run') ? 'run' : a.includes('fly') ? 'fly' : a.includes('swim') ? 'swim' : 'idle'; S.play(anim); S.gear(opt); } card(); }
on('hot', (k, b) => { if (window.Stage) Stage.wake(); pick(k); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
on('mats', k => { heroArm = k; press('mats', k); if (window.Stage) Stage.armor(all(k)); });
on('moves', (k, b) => { const S = window.Stage; if (k === '~') { const v = S.tapSound(); if (!v) b.setAttribute('aria-pressed', false); try { localStorage.setItem('sfx', v ? '1' : '0'); } catch {} return; } S.wake(); if (k === '!') { S.paused = !S.paused; b.setAttribute('aria-pressed', S.paused); return; } anim = k; S.play(k); if (S.paused) { S.paused = false; } card(); });
on('gear', k => { opt[k] = !opt[k]; Stage.gear(opt); card(); });
document.querySelector('.gal').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick(b.dataset.k, b.dataset.m); document.querySelector(`#hot [data-k=${b.dataset.k}]`).scrollIntoView({ inline: 'center', block: 'nearest' }); $('hero').scrollIntoView(); };
// ---- icones pintados com a cor do material, como o jogo faz
const cache = {}, load = u => cache[u] || (cache[u] = new Promise(k => { const i = new Image(); i.onload = () => k(i); i.onerror = () => k(null); i.src = u; })), pic = {}, tinted = {};
function layer(shape, p, col) { const k = shape+p+col; if (tinted[k]) return tinted[k]; const c = document.createElement('canvas'), x = c.getContext('2d'), s = pic[`l_${shape}_${p}`]; c.width = c.height = 16; x.drawImage(s, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, 16, 16); x.globalCompositeOperation = 'destination-in'; x.drawImage(s, 0, 0); return tinted[k] = c; }
function armorIcon(kind, parts) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); const byR = {}; if (P.every(p => !(p in parts))) { for (const [q, g, c] of ms(kind)) if (parts[q] && !(byR[RG[g]] && c < 2)) byR[RG[g]] = parts[q]; byR.body ??= parts[MAIN(kind)]; } else Object.assign(byR, parts); for (const p of P) { const m = byR[p] || byR.body; x.drawImage(layer(K[kind].shape, p, m ? MAT[m][1] : '#2b2b2b'), 0, 0); } return c; }
// ---- mesa: a mesma tela e as mesmas contas do jogo (gerada do visualizador do projeto por port.py)
const RG = { h: 'head', b: 'body', l: 'legs', t: 'tail' }, ms = k => K[k || T.kind].mods, mo = p => ms().find(m => m[0] === p), MAIN = k => (ms(k).find(m => m[2] === 2) || ms(k)[0])[0], share = p => { const m = mo(p); return m[2]/ms().filter(q => q[1] === m[1]).reduce((a, q) => a+q[2], 0); }, pw = p => PT[RG[mo(p)[1]]]*share(p);
const cost = (p, m) => m === 'netherite' ? 1 : mo(p)[2], prot = (p, m) => m ? MAT[m][2][P.indexOf(RG[mo(p)[1]])]*share(p) : 0, G = Object.fromEntries(MOD.cats.map(c => [c[0], c[1]])), inG = g => MOD.cats.find(c => c[0] === g)[2].filter(k => K[k]);
MAT.wood = MOD.wood; const FR = MOD.frame, LI = MOD.lining, UP = MOD.upg, UK = Object.keys(UP), COMP = { frame: MOD.comp[0], lining: MOD.comp[1] }, CCOST = { frame: MOD.comp[2], lining: MOD.comp[3] }, ROM = ['', 'I', 'II', 'III'];
const slots = m => m ? MOD.slots_of[m] || MOD.slots[MAT[m][5]] : 0, upCost = (u, a, b) => { let n = 0; for (let i = a; i < b; i++) n += UP[u][4][i]; return n; }, uv = (u, l) => UP[u][2] === 'protection' ? '+' + l : sv(UP[u][2], UP[u][3]*l), un = u => UP[u][2] === 'protection' ? U.prot : L.stat[UP[u][2]];
function traits(parts) { const pts = {}, st = {}, sp = []; for (const p of kp()) if (parts[p]) pts[parts[p]] = (pts[parts[p]] || 0) + pw(p); for (const c in COMP) if (parts[c]) pts[parts[c]] = (pts[parts[c]] || 0) + COMP[c]; for (const m in pts) { for (const [k, v] of MAT[m][3]) st[k] = (st[k] || 0) + v*pts[m]; if (MAT[m][4] && pts[m] > 2.95) sp.push(MAT[m][4]); } for (const u in parts.up || {}) if (UP[u][2] !== 'protection') st[UP[u][2]] = (st[UP[u][2]] || 0) + UP[u][3]*parts.up[u]; if (st.speed > MOD.speed_cap) { st.speed = MOD.speed_cap; } return { st, sp }; }
let table = false; const awake = () => { if (!table) { table = true; if (window.Stage) Stage.hide(false); } };
const FONT = getComputedStyle(document.documentElement).getPropertyValue('--px').replace(/var\(--cjk[^)]*\)/, getComputedStyle(document.documentElement).getPropertyValue('--cjk') || '"Jersey 10"');
const S = 4, EXTRA = ['wood', 'redstone', 'slime', 'golden_apple'], T = { kind: 'war_wolf', put: {}, up: {}, mark: false, base: null, sel: 'chest', bag: [] };
const isC = p => p in COMP, bup = () => (T.base || {}).up || {}, room = () => slots(shown(MAIN())), used = () => UK.filter(u => T.up[u]).length;
const modPic = (k, p, m) => window.Stage ? Stage.pic(k, p, m) : null;
const kp = () => ms().map(m => m[0]);
function status(p) { const n = T.put[p]; if (!n) return 'empty'; const o = T.base && T.base[p]; if (o === n) return 'same'; if (isC(p)) return 'ready'; if (n === 'netherite' && o !== 'diamond') return 'diamond'; return 'ready'; }
const shown = p => status(p) === 'ready' ? T.put[p] : (T.base || {})[p] || null, look = () => { const o = Object.fromEntries(kp().map(p => [p, shown(p) || ''])); for (const c in COMP) o[c] = shown(c) || ''; o.up = used() ? Object.fromEntries(UK.filter(u => T.up[u]).map(u => [u, T.up[u]])) : ''; return o; };
// o que gasta e o que volta. Volta metade do total de cada material tirado; Netherita nao volta
function bill() {
  const need = {}, old = {}, gives = {}, add = (o, k, n) => { if (n > 0) o[k] = (o[k] || 0)+n; };
  for (const p of kp()) if (status(p) === 'ready') { add(need, T.put[p], cost(p, T.put[p])); const o = T.base && T.base[p]; if (o && o !== 'netherite' && T.put[p] !== 'netherite') add(old, o, mo(p)[2]); }
  for (const c in COMP) if (status(c) === 'ready') { add(need, T.put[c], CCOST[c]); if (T.base && T.base[c]) add(old, T.base[c], CCOST[c]); }
  for (const u of UK) { const a = bup()[u] || 0, b = T.up[u] || 0; add(need, u, upCost(u, a, b)); add(old, u, upCost(u, b, a)); }
  for (const k in old) add(gives, k, old[k] >> 1); return { need, gives, changed: Object.keys(need).length+Object.keys(old).length > 0 };
}
const spent = () => bill().changed ? 1 : 0, refund = () => 0;
const missing = () => kp().filter(p => status(p) !== 'ready').length + (T.mark ? 0 : 1), full = () => room() > 0 && used() > room(), done = () => full() ? false : T.base ? true : !!K[T.kind].mark && !missing();
// medidas da tela, as mesmas do jogo e da bancada de arcos do Steel Soul Archery: painel de 176 x 203, abas de 27 e 25, pergaminho de 99 x 207
const OX = 27, OY = 25, CW = 203, CH = 232, IW = 99, IH = 207, ART = [5, 22, 82, 92], RING = [[5,20],[25,20],[45,20],[65,20],[5,98],[25,98],[45,98],[65,98]], GRID = [[130,21],[150,21],[130,41],[150,41]], RES = [93, 46, 26], INX = 7, INV = 120, HOT = 178;
const AT = p => ({ frame: [130, 79], lining: [150, 79], mark: [97, 93] })[p] || RING[K[T.kind].places.indexOf(p)];
const WORD = { upg: U.upg, base: U.base, full: U.t_full, swap: U.t_swap, ready: U.t_ready, chest: U.t_found, miss: n => f(U.t_miss, { n }), empty: U.t_empty, pieces: n => f(U.t_pieces, { n }), more: n => f(U.t_more, { n }), prot: U.prot, spends: U.t_cost, gives: U.t_back, spec: q => L.spec[q][0], mat: m => L.mat[m], up: u => L.upn[u], mod: p => L.modn[p], stat: k => L.stat[k], item: m => U['i_'+m] || L.mat[m] };
let ctx;
const fill = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(X*S, Y*S, w*S, h*S); }, im = (i, X, Y, w = 16, h = 16) => ctx.drawImage(i, X*S, Y*S, w*S, h*S), icon = m => pic['i_'+(m === 'wood' ? 'planks' : m)];
// encaixe por cima do bicho: deixa ele aparecer um pouco
function box(X, Y) { ctx.globalAlpha = .8; fill('#8b8b8b', X+1, Y+1, 16, 16); ctx.globalAlpha = 1; fill('#373737', X, Y, 17, 1); fill('#373737', X, Y, 1, 17); fill('#fff', X+1, Y+17, 17, 1); fill('#fff', X+17, Y+1, 1, 17); }
const ring = (c, X, Y, w = 18, h = w) => { fill(c, X, Y, w, 1); fill(c, X, Y+h-1, w, 1); fill(c, X, Y, 1, h); fill(c, X+w-1, Y, 1, h); };
const ghost = (i, X, Y) => { ctx.globalAlpha = .3; im(i, X, Y); ctx.globalAlpha = 1; };
// letra de pixel. room aperta para caber
function txt(x, t, X, Y, col, o = {}) { x.font = `400 ${(/^(zh|ja|hi)/.test(H) ? 8.4 : 10)*S}px ${FONT}`; x.textBaseline = 'alphabetic'; let w = x.measureText(t).width/S; const k = o.room ? Math.min(1, o.room/w) : 1; w *= k; const L = o.mid ? X-w/2 : o.end ? X-w : X; x.save(); x.translate(L*S, (Y+8)*S); x.scale(k, 1); if (o.shadow) { x.fillStyle = o.shadow; x.fillText(t, S/k, S); } x.fillStyle = col; x.fillText(t, 0, 0); x.restore(); return w; }
const pips = (l, X, Y) => { for (let k = 0; k < 3; k++) { fill('#000', X+k*5, Y+12, 6, 4); fill(k < l ? '#ffd84a' : '#555', X+1+k*5, Y+13, 4, 2); } };
// o que o espaco escolhido aceita: o resto do inventario fica apagado
const fits = m => T.sel === 'up' ? !!UP[m] : T.sel === 'frame' ? FR.includes(m) : T.sel === 'lining' ? LI.includes(m) : !!MAT[m] && m !== 'wood' && (m !== 'netherite' || (T.base || {})[T.sel] === 'diamond');
const guard = () => Math.round(kp().reduce((n, p) => n+prot(p, shown(p)), 0))+(T.up.diamond || 0), was = () => T.base ? Math.round(kp().reduce((n, p) => n+prot(p, T.base[p]), 0))+(bup().diamond || 0) : guard();
// nome pelo material, como no Tinkers
const title = () => L.name[T.kind];
function draw() {
  if (!pic.gui) return; const A = $('cPanel'), B = $('cPaper'); if (A.width !== CW*S) { A.width = CW*S; A.height = CH*S; B.width = IW*S; B.height = IH*S; }
  const x = ctx = A.getContext('2d'); x.imageSmoothingEnabled = false; const [wa, wb, ww, wh] = ART; x.save(); x.beginPath(); x.rect(0, 0, A.width, A.height); x.rect((OX+wa)*S, (OY+wb)*S, ww*S, wh*S); x.clip('evenodd'); x.clearRect(0, 0, A.width, A.height);
  const O = OX, Y0 = OY, g = K[T.kind].group, ks = inG(g), sp = (a, b, w, h, X, Y) => x.drawImage(pic.gui, a, b, w, h, X*S, Y*S, w*S, h*S);
  // abas: grupos na esquerda, montarias do grupo em cima
  Object.keys(G).forEach((k, i) => { const Y = Y0+4+i*27; sp(300, k === g ? 0 : 30, 30, 26, 0, Y); im(pic['f_'+inG(k)[0]], 7, Y+5); });
  ks.forEach((k, i) => { const on = k === T.kind, X = O+i*22; sp(on ? 380 : 404, 0, 22, 28, X, 0); im(pic['f_'+k], X+3, 6); if (T.base && !on) { x.globalAlpha = .6; fill('#999', X+3, 6, 16, 16); x.globalAlpha = 1; } });
  sp(0, 0, 176, 206, O, Y0); txt(x, title(), O+12, Y0+7, '#8a8a8a', { room: 150 });
  const mk = K[T.kind].mark;
  // grade da direita: upgrades, como os Selos do arco. Embaixo, a base
  { const n = room(), on = UK.filter(u => T.up[u]); GRID.forEach(([a, b], i) => { const X = O+a, Y = Y0+b, u = on[i]; if (u) { im(pic['i_'+u], X+1, Y); pips(T.up[u], X+1, Y+1); if (i >= n) ring('#e0301e', X, Y); } else x.drawImage(pic.gui, 340, i < n ? 20 : 0, 16, 16, (X+1)*S, (Y+1)*S, 16*S, 16*S); if (T.sel === 'up' && i === Math.min(on.length, Math.max(0, n-1))) ring('#ffe27a', X, Y); });
    txt(x, WORD.upg, O+150, Y0+61, '#404040', { mid: 1, room: 42 }); txt(x, WORD.base, O+150, Y0+99, '#404040', { mid: 1, room: 42 }); }
  const spot = (k, m, gh, n) => { const [a, b] = AT(k), X = O+a, Y = Y0+b; if (k === 'mark') box(X, Y); if (m) { im(icon(m), X+1, Y+1); if (n > 1) txt(x, n, X+18, Y+9, '#fff', { end: 1, shadow: '#3f3f3f' }); } else ghost(gh, X+1, Y+1); if (k === T.sel) ring('#ffe27a', X, Y); };
  spot('frame', shown('frame'), icon('wood'), status('frame') === 'ready' ? CCOST.frame : 0); spot('lining', shown('lining'), icon('leather'), status('lining') === 'ready' ? CCOST.lining : 0);
  if (mk && !T.base) spot('mark', T.mark ? mk[0] : '', pic['i_'+mk[0]]);
  { const [t, c] = state(); txt(x, t, O+106, Y0+75, c, { mid: 1, room: 36 }); if (done()) im(armorIcon(T.kind, look()), O+RES[0]+2, Y0+RES[1]+2, 22, 22); }
  // inventario
  const item = (m, X, Y) => { im(icon(m), X, Y); if (!fits(m)) { x.globalAlpha = .74; fill('#8b8b8b', X, Y, 16, 16); x.globalAlpha = 1; } };
  for (let i = 0; i < 36; i++) { const X = O+INX+i%9*18, Y = Y0+(i < 27 ? INV+(i/9|0)*18 : HOT); if (i < BAR.length) item(BAR[i], X+1, Y+1); else if (i === 26 && mk && !T.base) { im(pic['i_'+mk[0]], X+1, Y+1); if (!T.mark && kp().every(p => status(p) === 'ready')) ring('#ffe27a', X, Y); } else if (i > 26 && i < 31) item(EXTRA[i-27], X+1, Y+1); else if (i > 30) { const a = T.bag.slice(-5)[i-31]; if (a) im(armorIcon(a.kind, a.parts), X+1, Y+1); } }
  x.restore(); x.clearRect((O+wa)*S, (Y0+wb)*S, ww*S, wh*S); over(); paper(B); shortcuts(); say(); if (table && window.Stage) Stage.wear(T.kind, kit(), T.sel);
}
// os encaixes das pecas ficam por cima do bicho; quem desenha o 3D chama isto depois
function over() {
  const x = ctx = $('cPanel').getContext('2d'); x.imageSmoothingEnabled = false;
  for (const p of kp()) { const [a, b] = AT(p), X = OX+a, Y = OY+b, st = status(p), m = T.put[p] || shown(p), art = modPic(T.kind, p, ''); x.clearRect(X*S, Y*S, 18*S, 18*S); fill('#c6c6c6', X, Y, 18, 18); box(X, Y); if (m) im(icon(m), X+1, Y+1); else if (art) im(art, X+1, Y+1);
    if (st === 'ready') { const n = cost(p, m); if (n > 1) txt(x, n, X+18, Y+9, '#fff', { end: 1, shadow: '#3f3f3f' }); } if (st === 'diamond') ring('#e0301e', X, Y); else if (p === T.sel) ring('#ffe27a', X, Y); }
}
const state = () => full() ? [WORD.full, '#94281f'] : T.base ? [spent() ? WORD.swap : WORD.ready, '#2f6b33'] : !K[T.kind].mark ? [WORD.chest, '#94281f'] : missing() ? [WORD.miss(missing()), '#7a4a08'] : [WORD.ready, '#2f6b33'];
// ---- o card: pergaminho com o que cada material da, e os numeros embaixo
function paper(C) {
  const x = ctx = C.getContext('2d'), Z = 8, W = 78; x.imageSmoothingEnabled = false; x.clearRect(0, 0, C.width, C.height); x.drawImage(pic.gui, 176, 0, IW, IH, 0, 0, IW*S, IH*S); txt(x, L.name[T.kind], 47, 10, '#3a2212', { mid: 1, room: W });
  const good = '#2f6b33', bad = '#94281f', faded = '#8a6a40', ink = '#4b2f18', tone = (v, same) => v > 1e-4 ? good : v < -1e-4 ? bad : same, l = look(), now = traits(l), n = {}, pts = {}, miss = [], E = [];
  for (const p of kp()) { const m = l[p]; if (!m) miss.push(p); else { n[m] = (n[m] || 0)+1; pts[m] = (pts[m] || 0)+pw(p); } } for (const c in COMP) if (l[c]) { n[l[c]] = (n[l[c]] || 0)+1; pts[l[c]] = (pts[l[c]] || 0)+COMP[c]; }
  for (const m in n) { const q = MAT[m][4], e = []; if (q && now.sp.includes(q)) e.push([WORD.spec(q), '#6b3a8c']); for (const [k, v] of MAT[m][3]) e.push([sl(k, v*pts[m]), tone(v, faded)]); E.push({ i: icon(m), n: n[m], t: WORD.mat(m), e }); }
  for (const u of UK) if (T.up[u]) E.push({ i: pic['i_'+u], t: `${WORD.up(u)} ${ROM[T.up[u]]}`, e: [[`${un(u)} ${uv(u, T.up[u])}`, good]] });
  const lone = p => ({ i: modPic(T.kind, p, ''), t: WORD.mod(p), e: [[WORD.empty, faded]] }); if (!E.length || miss.length === 1) miss.forEach(p => E.push(lone(p))); else if (miss.length) E.push({ i: modPic(T.kind, miss[0], ''), t: WORD.pieces(miss.length), e: [] });
  const h = e => Math.max(16, 7+9*e.e.length), sum = () => E.reduce((a, e) => a+h(e), 0), all = E.length; if (all > 6) E.forEach(e => e.e.length = Math.min(1, e.e.length)); while (sum() > 114) { const b = E.reduce((a, e) => e.e.length > a.e.length ? e : a); if (b.e.length < 2) break; b.e.pop(); }
  const cutIt = sum() > 114; while (sum() > (cutIt ? 105 : 114)) E.pop(); let y = 29;
  for (const e of E) { if (e.i) im(e.i, Z-1, y); if (e.n > 1) txt(x, e.n, Z+17, y+8, '#fff', { end: 1, shadow: '#3f3f3f' }); txt(x, e.t, Z+18, y-1, '#3a2212', { room: W-18 }); e.e.forEach(([t, c], i) => txt(x, t, Z+18, y+7+i*9, c, { room: W-18 })); y += h(e); } if (cutIt) txt(x, WORD.more(all-E.length), Z+18, y-1, faded, { room: W-18 });
  const old = T.base ? traits(T.base) : null, num = (t, v, c) => { const w = txt(x, v, Z+W, y, c, { end: 1 }); txt(x, t, Z, y, ink, { room: W-4-w }); y += 10; }; y = 149; num(WORD.prot, guard() || '-', !guard() ? faded : old ? tone(guard()-was(), ink) : ink);
  const keys = Object.keys({ ...now.st, ...(old ? old.st : {}) }).slice(0, 3); for (const k of keys) num(WORD.stat(k), now.st[k] ? sv(k, now.st[k]) : '-', old ? tone((now.st[k] || 0)-(old.st[k] || 0), ink) : tone(now.st[k], faded)); if (keys.length < 3) num(WORD.upg, E.length && all !== miss.length ? `${used()}/${room()}` : '-', keys.length ? ink : faded);
}
// a conta, embaixo do card
const costs = () => { const { need, gives } = bill(), l = o => Object.entries(o).map(([m, n]) => `${n} ${WORD.item(m)}`).join(', '); return [Object.keys(need).length ? `${WORD.spends}: ${l(need)}` : '', Object.keys(gives).length ? `${WORD.gives}: ${l(gives)}` : ''].filter(Boolean); };
const tip = e => e === 'up' ? U.upg : e === 'frame' ? U.frame : e === 'lining' ? U.lining : L.modn[e];
function say(t) {
  const mk = K[T.kind].mark, e = T.sel, m = shown(e); let a = tip(e), b = '', c = '', lines = [];
  if (t) a = t; else if (e === 'up') { b = room() ? f(U.s_up, { a: used(), b: room() }) : f(U.s_nomain, { n: L.modn[MAIN()] }); UK.filter(u => T.up[u]).forEach(u => lines.push([`${L.upn[u]} ${ROM[T.up[u]]}: ${un(u)} ${uv(u, T.up[u])}`, T.up[u] < 3 ? f(U.s_next, { n: UP[u][4][T.up[u]] }) : U.s_max])); }
  else if (m) { const n = isC(e) ? COMP[e] : pw(e); a += ': ' + L.mat[m]; if (!isC(e)) b = `${U.prot} +${num(prot(e, m))}`; MAT[m][3].forEach(([k, v]) => lines.push([sl(k, v*n), ''])); if (e === MAIN()) lines.push([f(U.s_opens, { n: slots(m) }), '']); const q = MAT[m][4]; if (q) lines.push([`${L.spec[q][0]}: ${L.spec[q][1]}`, traits(look()).sp.includes(q) ? U.s_pon : U.s_poff]); }
  else b = e === 'frame' ? U.s_frame : e === 'lining' ? U.s_lining : (e === MAIN() ? U.s_main + ' ' : '') + f(U.s_costs, { n: mo(e)[2] });
  if (!t) c = full() ? f(U.s_over, { n: room() }) : kp().some(p => status(p) === 'diamond') ? U.s_dia : T.base ? spent() ? U.s_swap : '' : !mk ? f(U.s_rare, { n: L.name[T.kind] }) : !missing() ? U.s_done : !T.mark && kp().every(p => status(p) === 'ready') ? f(U.s_mark, { n: L.mark[mk[0]] }) : '';
  $('say').innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}${lines.map(([l, d]) => `<span class="st">${l}${d ? ` <i>${d}</i>` : ''}</span>`).join('')}${c ? `<em>${c}</em>` : ''}${t ? '' : costs().map(l => `<span>${l}</span>`).join('')}`;
}
const kit = () => { const { frame, lining, up, ...mods } = look(); return { mods, frame, lining, up }; };
function kind(k) { if (T.base) return say(U.s_first); T.kind = k; for (const p in T.put) if (!isC(p) && !kp().includes(p)) delete T.put[p]; T.mark = false; if (!kp().includes(T.sel) && !isC(T.sel) && T.sel !== 'up') T.sel = MAIN(); draw(); }
function raise(u) { if (!room()) return say(f(U.s_nomain, { n: L.modn[MAIN()] })); const l = T.up[u] || 0; if (l >= 3) return say(`${L.upn[u]} III. ${U.s_max}`); if (!l && used() >= room()) return say(U.s_room); T.up[u] = l+1; T.sel = 'up'; draw(); }
function lower(u) { const l = T.up[u]; if (l > 1) T.up[u] = l-1; else delete T.up[u]; T.sel = 'up'; draw(); }
function use(m) {
  if (UP[m] && (T.sel === 'up' || !MAT[m])) return raise(m); if (T.sel === 'up') return say(U.s_not);
  if (m === 'wood') T.sel = 'frame'; if (isC(T.sel)) { const c = T.sel; if (m && !(c === 'frame' ? FR : LI).includes(m)) return say(U.s_not); if (m) T.put[c] = m; else delete T.put[c]; return draw(); }
 if (m) T.put[T.sel] = m; else delete T.put[T.sel]; const i = kp().indexOf(T.sel), n = kp().slice(i+1).concat(kp()).find(p => !shown(p)); draw(); if (n && m && status(T.sel) === 'ready') { T.sel = n; draw(); } }
function take() { if (!done()) return; T.bag.push({ kind: T.kind, parts: look() }); T.base = null; T.put = {}; T.up = {}; T.mark = false; draw(); say(U.s_bag); }
let drag = null; const cp = $('cPanel'), pos = e => { const r = cp.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*CW-OX, (e.clientY-r.top)/r.height*CH-OY]; };
cp.onpointerdown = e => { awake(); const [x, y] = pos(e), [a, b, w, h] = ART; drag = x >= a && y >= b && x < a+w && y < b+h ? { x: e.clientX, y: e.clientY, go: 0 } : null; if (drag) cp.setPointerCapture(e.pointerId); };
cp.onpointermove = e => { if (!drag) return; const a = e.clientX-drag.x, b = e.clientY-drag.y; drag.go += Math.abs(a)+Math.abs(b); drag.x = e.clientX; drag.y = e.clientY; if (window.Stage) Stage.spin(a, b); }; cp.onpointerup = cp.onpointercancel = () => { drag = null; };
cp.onclick = e => { awake();
  const [x, y] = pos(e), at = (a, b, w = 20, h = w) => x >= a && y >= b && x < a+w && y < b+h, ks = inG(K[T.kind].group);
  if (y < 0 && x >= 0) { const k = ks[Math.floor(x/22)]; if (k) kind(k); return; }
  if (x < 0) { const g = Object.keys(G)[Math.floor((y-4)/27)]; if (g && g !== K[T.kind].group) kind(inG(g)[0]); return; }
  for (const p of kp().concat(Object.keys(COMP))) if (at(...AT(p), 18)) { if (T.sel === p && T.put[p]) delete T.put[p]; T.sel = p; return draw(); }
  const mk = K[T.kind].mark && !T.base; if (mk && at(...AT('mark'), 18)) { T.mark = !T.mark; return draw(); } if (at(RES[0]-4, RES[1], 34, 40)) return done() ? take() : say(full() ? f(U.s_over, { n: room() }) : U.s_miss);
  { const i = GRID.findIndex(([a, b]) => at(a, b, 18)); if (i >= 0) { const u = UK.filter(q => T.up[q])[i]; if (u && T.sel === 'up') return lower(u); T.sel = 'up'; return draw(); } }
  const c = Math.floor((x-INX)/18); if (c < 0 || c > 8) return;
  if (y >= INV && y < INV+54) { const i = Math.floor((y-INV)/18)*9+c; if (i < BAR.length) use(BAR[i]); else if (mk) { T.mark = !T.mark; draw(); } }
  else if (y >= HOT && y < HOT+18) { if (c < 4) return use(EXTRA[c]); const i = Math.max(0, T.bag.length-5)+c-4, a = T.bag[i]; if (!a) return; if (T.base) return say(U.s_first); T.bag.splice(i, 1); T.kind = a.kind; T.base = Object.fromEntries(Object.entries(a.parts).filter(q => q[1])); T.put = {}; T.up = { ...T.base.up }; T.sel = MAIN(); draw(); }
};
function shortcuts() {
  $('part').innerHTML = kp().map(p => { const m = shown(p); return `<button data-k="${p}" aria-pressed="${p === T.sel}"><i style="background:${m ? MAT[m][1] : '#8b8b8b'}"></i>${L.modn[p]}</button>`; }).join('') + Object.keys(COMP).map(c => { const m = shown(c); return `<button data-k="${c}" aria-pressed="${c === T.sel}"><i style="background:${m ? MAT[m][1] : '#8b8b8b'}"></i>${U[c]}</button>`; }).join('') + `<button data-k="up" aria-pressed="${T.sel === 'up'}">${U.upg} ${used()}/${room()}</button>`; const v = T.put[T.sel];
  const list = T.sel === 'up' ? UK : T.sel === 'frame' ? FR : T.sel === 'lining' ? LI : BAR; $('arm').innerHTML = list.map(m => `<button data-k="${m}" aria-pressed="${T.sel === 'up' ? !!T.up[m] : m === v}">${img(I(m === 'wood' ? 'planks' : m))}${T.sel === 'up' ? L.upn[m] + ' ' + ROM[T.up[m] || 0] : L.mat[m]}</button>`).join('');
}
$('part').onclick = e => { const b = e.target.closest('button'); if (b) { awake(); T.sel = b.dataset.k; draw(); } }; $('arm').onclick = e => { const b = e.target.closest('button'); if (b) { awake(); use(b.dataset.k); } };
$('mix').onclick = () => { awake(); const l = BAR.filter(m => m !== 'netherite'); for (const p of kp()) T.put[p] = l[Math.random()*l.length|0]; if (K[T.kind].mark && !T.base) T.mark = true; const any = l => l[Math.random()*l.length|0]; T.put.frame = any(FR); T.put.lining = any(LI); T.up = {}; for (const u of UK.slice().sort(() => Math.random()-.5).slice(0, room())) T.up[u] = 1+(Math.random()*3|0); draw(); };
$('clear').onclick = () => { if (T.base) T.bag.push({ kind: T.kind, parts: { ...Object.fromEntries(kp().map(p => [p, T.base[p] || ''])), frame: T.base.frame || '', lining: T.base.lining || '', up: T.base.up || '' } }); T.base = null; T.put = {}; T.up = {}; T.mark = false; draw(); };

$('ulist').innerHTML = UK.map(u => `<div class="mt"><span class="slot">${img(I(u))}</span><div><h4>${L.upn[u]}</h4><div class="chips"><span>${un(u)} ${uv(u, 1)}</span></div><p>${U.per} · I: ${UP[u][4][0]} · II: ${UP[u][4][1]} · III: ${UP[u][4][2]}</p></div></div>`).join('');
// ---- materiais
let mp = 'full';
function materials() {
  $('mp').innerHTML = [['full', U.full]].concat(P.map(p => [p, L.part[p]])).map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === mp}">${l}</button>`).join('');
  const n = mp === 'full' ? 7 : PT[mp], pv = m => mp === 'full' ? MAT[m][2].reduce((a, b) => a+b) : MAT[m][2][P.indexOf(mp)];
  $('mlist').innerHTML = Object.keys(L.fam).map(a => `<h3 class="fam">${L.fam[a]}</h3><div class="mts">${BAR.filter(m => MAT[m][5] === a).map(m => { const q = MAT[m][4]; return `<div class="mt"><span class="slot">${img(I(m))}</span><div><h4>${L.mat[m]}</h4>${chips(MAT[m][3].map(([k, v]) => [k, v*n]), pv(m))}${q ? `<p class="${n < 3 ? 'off' : ''}"><b>${L.spec[q][0]}</b> · ${L.spec[q][1]}</p>` : ''}</div></div>`; }).join('')}</div>`).join('');
}
on('mp', k => { mp = k; materials(); });
// ---- crafts
let ck = 'war_horse', cm = 'iron'; const slot = n => `<span class="slot">${n ? img(I(n)) : ''}</span>`, own = Object.keys(K).filter(k => K[k].mark), g3 = a => `<div class="g3">${a.map(slot).join('')}</div>`;
function crafts() {
  $('cf').innerHTML = own.map(k => `<button data-k="${k}" aria-pressed="${k === ck}" aria-label="${L.name[k]}" title="${L.name[k]}">${img(F(k))}</button>`).join(''); $('cm').innerHTML = ['leather','iron'].map(k => `<button data-k="${k}" aria-pressed="${k === cm}">${L.mat[k]}</button>`).join('');
  $('cr').innerHTML = g3([cm, K[ck].mark[0], cm, cm, cm, cm, cm, '', cm]) + '<span class="arrow">➜</span><span class="slot out"></span>'; const c = armorIcon(ck, all(cm)); c.className = 'px'; c.title = L.name[ck]; $('cr').lastChild.append(c);
  $('ct').innerHTML = g3(['iron','paper','iron','leather','planks','leather','planks','planks','planks']) + `<span class="arrow">➜</span><span class="slot out"><img src="${B}img/bench.webp" alt="" style="image-rendering:auto;object-fit:contain"></span>`;
  $('cx').innerHTML = Object.keys(K).filter(k => !K[k].mark).map(k => `<img src="${F(k)}" alt="${L.name[k]}" title="${L.name[k]}">`).join('');
}
on('cf', k => { ck = k; crafts(); }); on('cm', k => { cm = k; crafts(); });
// ---- baus
let who = ''; const pc = v => (v*100).toLocaleString(H, { maximumFractionDigits: v < .1 ? 1 : 0 }) + '%';
function loot() {
  $('who').innerHTML = `<button class="all" data-k="" aria-pressed="${!who}">${U.all}</button>` + Object.keys(K).map(k => `<button data-k="${k}" aria-pressed="${who === k}" aria-label="${L.name[k]}" title="${L.name[k]}">${img(F(k))}</button>`).join('');
  $('zones').innerHTML = Object.entries(MOD.loot).map(([id, [ch, it, mt]]) => ({ id, it, mt, one: who ? ch*(it[who] || 0)/Object.values(it).reduce((a, b) => a+b, 0) : ch })).filter(r => r.one > 0).sort((a, b) => b.one-a.one).map(r => `<div class="lt"><b>${pc(r.one)}</b><div>${L.place[r.id]}${who ? `<small>${f(U.one, { n: Math.round(1/r.one) })}</small>` : ''}</div><div class="f">${(who ? Object.keys(r.mt).slice(0, 8).map(m => img(I(m), L.mat[m])) : Object.keys(r.it).map(k => img(F(k), L.name[k]))).join('')}</div></div>`).join('');
}
on('who', k => { who = k; loot(); });
// ---- palco: um so desenho em 3D, que muda de lugar entre o topo e a mesa
function place(inTable) { const S = window.Stage; if (!S) return; if (inTable) { S.host($('stage2')); awake(); draw(); if (table) S.wear(T.kind, kit(), T.sel); S.hide(!table); } else { S.host($('stage')); S.hide(false); S.open(hero, all(heroArm)); S.play(anim); S.gear(opt); } }
(async () => {
  materials(); card(); 
  const want = { gui: B+'img/gui.png' }; for (const k in K) want['f_'+k] = F(k); for (const k of BAR.concat(['planks'], UK, EXTRA.filter(e => e !== 'wood'), Object.values(K).filter(k => k.mark).map(k => k.mark[0]))) want['i_'+k] = I(k); for (const p of P) want['p_'+p] = MOD.part[p]; for (const k in MOD.layers) want['l_'+k] = MOD.layers[k];
  await Promise.all(Object.entries(want).map(async ([k, u]) => { pic[k] = await load(u); }));
  try { await Promise.race([document.fonts.load(`500 32px ${FONT}`, 'Aã龙アह'), new Promise(k => setTimeout(k, 2500))]); } catch (e) {}
  crafts(); loot(); draw();
})();
try { window.Stage = makeStage($('stage')); { let q = 0; Stage.onpic = () => { if (!q) q = requestAnimationFrame(() => { q = 0; draw(); }); }; } addEventListener('load', () => { const e = document.createElement('script'); e.src = document.querySelector('script[src*="viewer.js"]').getAttribute('src').replace('viewer.js', 'sounds.js'); document.head.append(e); }); Stage.onsound(r => { const b = document.querySelector('#moves [data-k="~"]'); if (b) b.setAttribute('aria-pressed', r); }); try { if (localStorage.getItem('sfx') === '0') Stage.sound(false); } catch {} $('hero').addEventListener('click', e => { if (!e.target.closest('#moves')) Stage.wake(); }); $('msg').hidden = true; pick('war_wolf', 'iron'); } catch (e) { console.warn(e); $('msg').textContent = U.nogl; }
const seen = {}; const io = new IntersectionObserver(es => { for (const e of es) seen[e.target.id] = e.intersectionRatio; const t = (seen.stage2 || 0) > .25; if (window.Stage) { if (t !== place.t) { place.t = t; place(t); } Stage.sleep = !((seen.stage || 0) > .02 || t); } }, { threshold: [0, .03, .26, .6] }); io.observe($('stage')); io.observe($('stage2')); place.t = false;
window.UI = { pick, kind, T, draw };
})();

// video: so fala com o YouTube depois do clique
{ const b = document.querySelector('#vplay'); b.onclick = () => { const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/'+b.dataset.v+'?autoplay=1&rel=0&hl='+document.documentElement.dataset.s; f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; b.replaceWith(f); f.focus(); }; }
/* videos curtos: so carregam e tocam quando aparecem; toque para pausar */
{ const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, go = v => { if (!v.src) v.src = v.dataset.clip; v.play().catch(() => { v.controls = true; }); };
  const o = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!calm && !v.dataset.off) go(v); } else v.pause(); }), { threshold: .35 });
  document.querySelectorAll('video[data-clip]').forEach(v => { o.observe(v); v.onclick = () => { if (v.paused) { delete v.dataset.off; go(v); } else { v.dataset.off = 1; v.pause(); } }; }); }
