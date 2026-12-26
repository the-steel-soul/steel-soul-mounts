/* Textos do idioma da pagina + dados do mod (js/mod.js, gerado do mesmo gerador do mod). */
(() => {
const $ = i => document.getElementById(i), L = JSON.parse($('i18n').textContent), U = L.ui, B = document.documentElement.dataset.base, H = document.documentElement.lang;
const f = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]), on = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) fn(b.dataset.k, b); }), press = (id, k) => $(id).querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
$('lang').onchange = e => { location.href = B + (e.target.value === 'en' ? '' : e.target.value + '/') + (B ? '' : '') + location.hash; };
// ---- dados e contas (as mesmas de BardingTraits)
const K = MOD.kinds, MAT = MOD.mats, BAR = Object.keys(MAT), P = ['head','body','legs','tail'], PT = { head: 1, body: 3, legs: 2, tail: 1 }, F = n => MOD.face[n], I = n => MOD.item[n], img = (u, a = '') => `<img src="${u}" alt="${a}">`;
const num = v => (Math.round(v*10)/10).toLocaleString(H), sv = (k, v) => { const t = MOD.stat[k][1]; if (t === 'n') return (v > 0 ? '+' : '') + num(v); const n = (t === 'm' ? -v : v)*100; return (n > 0 ? '+' : '') + num(n) + '%'; }, sl = (k, v) => `${L.stat[k]} ${sv(k, v)}`;
const chips = (e, pr) => `<div class="chips">${pr === undefined ? '' : `<span class="pr">${U.prot} ${pr}</span>`}${e.map(([k, v]) => `<span class="${v < 0 ? 'bad' : ''}">${sl(k, v)}</span>`).join('')}</div>`;
function traits(parts) { const pts = {}, st = {}, sp = []; for (const p of P) if (parts[p]) pts[parts[p]] = (pts[parts[p]] || 0) + PT[p]; for (const m in pts) { for (const [k, v] of MAT[m][3]) st[k] = (st[k] || 0) + v*pts[m]; if (MAT[m][4] && pts[m] >= 3) sp.push(MAT[m][4]); } return { st, sp }; }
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
function armorIcon(kind, parts) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); for (const p of P) { const m = parts[K[kind].parts.includes(p) ? p : 'body']; x.drawImage(layer(K[kind].shape, p, m ? MAT[m][1] : '#2b2b2b'), 0, 0); } return c; }
// ---- mesa: mesmas posicoes da tela do mod
const S = 4, SLOT = { head:[6,34], body:[38,48], legs:[28,80], tail:[68,34] }, T = { kind: 'war_wolf', put: {}, mark: false, base: null, sel: 'body', bag: [] }, G = ['HUNTERS','HERDS','RARE','NETHER','SKY_AND_SEA','VANILLA'], COST = PT;
const cost = (p, m) => m === 'netherite' ? 1 : COST[p], back = (p, m) => m === 'netherite' ? 0 : COST[p] >> 1, prot = (p, m) => m ? MAT[m][2][P.indexOf(p)] : 0, inG = g => Object.keys(K).filter(k => K[k].group === g), kp = () => K[T.kind].parts, nm = k => k === 'sand_scorpion' ? L.name[k] : L.name[k];
function status(p) { const n = T.put[p]; if (!n) return 'empty'; const o = T.base && T.base[p]; if (o === n) return 'same'; if (n === 'netherite' && o !== 'diamond') return 'diamond'; return 'ready'; }
const shown = p => status(p) === 'ready' ? T.put[p] : (T.base || {})[p] || null, look = () => Object.fromEntries(P.map(p => [p, kp().includes(p) ? shown(p) || '' : '']));
const spent = () => kp().reduce((a, p) => a + (status(p) === 'ready' ? cost(p, T.put[p]) : 0), 0), refund = () => kp().reduce((a, p) => a + (status(p) === 'ready' && T.base && T.base[p] && T.put[p] !== 'netherite' ? back(p, T.base[p]) : 0), 0);
const missing = () => kp().filter(p => status(p) !== 'ready').length + (T.mark ? 0 : 1), done = () => T.base ? true : !!K[T.kind].mark && !missing();
const FONT = getComputedStyle(document.documentElement).getPropertyValue('--px').replace(/var\(--cjk[^)]*\)/, getComputedStyle(document.documentElement).getPropertyValue('--cjk') || '"Jersey 10"');
function txt(x, s, X, Y, col, o = {}) { x.font = `400 ${(/^(zh|ja|hi)/.test(H) ? 8.6 : 10.4)*S}px ${FONT}`; x.textBaseline = 'alphabetic'; let w = x.measureText(s).width/S; const k = o.room ? Math.min(1, o.room/w) : 1; w *= k; const l = o.mid ? X-w/2 : o.end ? X-w : X; x.save(); x.translate(l*S, (Y+7)*S); x.scale(k, k < .7 ? k/.7 : 1); if (o.shadow) { x.fillStyle = o.shadow; x.fillText(s, S, S); } x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); }
function draw() {
  if (!pic.gui) return; const A = $('cPanel'), Q = $('cPaper'); if (A.width !== 204*S) { A.width = 204*S; A.height = 191*S; Q.width = 98*S; Q.height = 191*S; }
  const x = A.getContext('2d'); x.imageSmoothingEnabled = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, A.width, A.height); const O = 27, im = (i, X, Y, w = 16, h = 16) => x.drawImage(i, X*S, Y*S, w*S, h*S), fill = (c, X, Y, w, h) => { x.fillStyle = c; x.fillRect(X*S, Y*S, w*S, h*S); };
  const g = K[T.kind].group; G.forEach((k, i) => { x.drawImage(pic.gui, 300, k === g ? 0 : 30, 30, 26, 0, (4+i*27)*S, 30*S, 26*S); im(pic['f_'+inG(k)[0]], 7, 9+i*27); });
  x.drawImage(pic.gui, 0, 0, 177, 190, O*S, 0, 177*S, 190*S); txt(x, f(U.t_title, { n: nm(T.kind) }), O+12, 7, '#8a8a8a', { shadow: '#0008', room: 150 });
  for (const p of P) { const m = shown(kp().includes(p) ? p : 'body'); x.globalAlpha = m ? .85 : .75; im(layer(K[T.kind].shape, p, m ? MAT[m][1] : '#a0a0a0'), O+5, 20, 80, 80); x.globalAlpha = 1; }
  for (const p of kp()) { const [a, b] = SLOT[p], X = O+a, Y = b, st = status(p); fill('#8b8b8bcd', X+1, Y+1, 16, 16); fill('#373737', X, Y, 17, 1); fill('#373737', X, Y, 1, 17); fill('#fff', X+1, Y+17, 17, 1); fill('#fff', X+17, Y+1, 1, 17);
    if (T.put[p]) { im(pic['i_'+T.put[p]], X+1, Y+1); const c = cost(p, T.put[p]); if (c > 1) txt(x, c, X+18, Y+9, '#fff', { end: 1, shadow: '#3f3f3f' }); } else im(pic['p_'+p], X+1, Y+1);
    const c = st === 'diamond' ? '#94281f' : p === T.sel ? '#ffe27a' : null; if (c) { fill(c, X-1, Y-1, 20, 1); fill(c, X-1, Y+18, 20, 1); fill(c, X-1, Y-1, 1, 20); fill(c, X+18, Y-1, 1, 20); } }
  if (done()) im(armorIcon(T.kind, look()), O+98, 47);
  const mk = K[T.kind].mark; if (T.base || !mk) x.drawImage(pic.gui, 340, 0, 16, 16, (O+98)*S, 82*S, 16*S, 16*S); else { x.globalAlpha = T.mark ? 1 : .35; im(pic['i_'+mk[0]], O+98, 82); x.globalAlpha = 1; }
  const [s, c] = T.base ? [spent() ? U.t_swap : U.t_ready, '#2f6b33'] : !mk ? [U.t_found, '#94281f'] : missing() ? [f(U.t_miss, { n: missing() }), '#7a4a08'] : [U.t_ready, '#2f6b33']; txt(x, s, O+106, 71, c, { mid: 1, room: 38 });
  const ks = inG(g); for (let i = 0; i < 6; i++) { const X = O+132+i%2*20, Y = 23+(i>>1)*22; if (i >= ks.length) { fill('#c6c6c6', X-1, Y-1, 18, 18); continue; } if (ks[i] === T.kind) fill('#ffe27a', X, Y, 16, 16); im(pic['f_'+ks[i]], X, Y); if (T.base && ks[i] !== T.kind) fill('#8b8b8ba0', X, Y, 16, 16); }
  txt(x, L.group[g], O+150, 89, '#404040', { mid: 1, room: 42 });
  T.bag.slice(-9).forEach((a, i) => im(armorIcon(a.kind, a.parts), O+8+i*18, 163)); BAR.forEach((m, i) => im(pic['i_'+m], O+8+i%9*18, 105+(i/9|0)*18)); if (mk && !T.base) im(pic['i_'+mk[0]], O+8+8*18, 141);
  paper(Q); say(); if (table && window.Stage) { $('benchimg').hidden = true; Stage.wear(T.kind, look()); }
}
function paper(Q) {
  const x = Q.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, Q.width, Q.height); x.drawImage(pic.gui, 176, 0, 98, 190, 0, 0, 98*S, 190*S); const l = 8, R = 86; txt(x, nm(T.kind), 47, 11, '#3a2212', { mid: 1, room: 78 });
  const tr = traits(look()), told = {}; let y = 32, total = 0, old = 0, have = 0; for (const p of kp()) { const m = shown(p), o = T.base && T.base[p]; if (m) { x.drawImage(pic['i_'+m], (l-1)*S, y*S, 16*S, 16*S); txt(x, L.mat[m], l+18, y, '#3a2212', { room: 60 }); const q = MAT[m][4], hot = tr.sp.includes(q) && !told[q], [k, v] = MAT[m][3][0]; if (hot) told[q] = 1; txt(x, hot ? L.spec[q][0] : sl(k, v*PT[p]), l+18, y+9, hot ? '#7a3e9d' : o === m ? '#8a6a40' : '#2f6b33', { room: 60 }); total += prot(p, m); have++; }
    else { x.drawImage(pic['p_'+p], (l-1)*S, y*S, 16*S, 16*S); txt(x, L.part[p], l+18, y, '#3a2212', { room: 60 }); txt(x, U.t_missing, l+18, y+9, '#8a6a40', { room: 60 }); } old += prot(p, o); y += 23; }
  [[U.prot, total, T.base && total !== old ? total > old ? '#2f6b33' : '#94281f' : 0], [U.t_parts, have + '/' + kp().length], [U.t_cost, spent() || '-'], [U.t_back, refund() || '-', refund() ? '#2f6b33' : 0]].forEach(([a, b, c], i) => { txt(x, a, l, 134+i*10, '#4b2f18', { room: 56 }); txt(x, b, R, 134+i*10, c || '#4b2f18', { end: 1 }); });
}
function say(t) {
  const { st, sp } = traits(look()), e = Object.entries(st); $('sum').innerHTML = e.length ? chips(e) + sp.map(q => `<p><b>${L.spec[q][0]}</b> · ${L.spec[q][1]}</p>`).join('') : `<p>${U.s_empty}</p>`;
  const mk = K[T.kind].mark; $('say').textContent = t || (kp().some(p => status(p) === 'diamond') ? U.s_dia : T.base ? spent() ? f(U.s_take, { a: spent(), b: refund() }) : U.s_base : !mk ? f(U.s_rare, { n: nm(T.kind) }) : !missing() ? U.s_done : !T.mark && kp().every(p => status(p) === 'ready') ? f(U.s_mark, { n: L.mark[mk[0]] }) : f(U.s_part, { n: L.part[T.sel] }));
}
function kind(k) { if (T.base) return say(U.s_first); T.kind = k; for (const p of P) if (!kp().includes(p)) delete T.put[p]; T.mark = false; if (!kp().includes(T.sel)) T.sel = 'body'; draw(); }
function use(m) { T.put[T.sel] = m; const i = kp().indexOf(T.sel), n = kp().slice(i+1).concat(kp()).find(p => !shown(p)); if (n && status(T.sel) === 'ready') T.sel = n; draw(); }
function take() { if (!done()) return; T.bag.push({ kind: T.kind, parts: look() }); T.base = null; T.put = {}; T.mark = false; draw(); say(U.s_bag); }
$('cPanel').onclick = e => {
  const r = $('cPanel').getBoundingClientRect(), X = (e.clientX-r.left)/r.width*204, Y = (e.clientY-r.top)/r.height*191, O = 27, near = (a, b, w = 16, m = 2) => X >= a-m && Y >= b-m && X < a+w+m && Y < b+w+m; table = true;
  if (X < O) { const g = G[Math.floor((Y-4)/27)]; if (g && g !== K[T.kind].group) kind(inG(g)[0]); return; }
  for (const p of kp()) if (near(O+SLOT[p][0]+1, SLOT[p][1]+1)) { if (T.sel === p && T.put[p]) delete T.put[p]; T.sel = p; return draw(); }
  if (near(O+94, 43, 24)) return take(); if (near(O+98, 82) && K[T.kind].mark && !T.base) { T.mark = !T.mark; return draw(); }
  const ks = inG(K[T.kind].group); for (let i = 0; i < ks.length; i++) if (near(O+132+i%2*20, 23+(i>>1)*22)) return kind(ks[i]);
  const c = Math.floor((X-O-7)/18); if (c < 0 || c > 8) return;
  if (Y >= 104 && Y < 158) { const i = Math.floor((Y-104)/18)*9+c; if (i < BAR.length) use(BAR[i]); else if (K[T.kind].mark && !T.base) { T.mark = !T.mark; draw(); } }
  else if (Y >= 162 && Y < 181) { const i = Math.max(0, T.bag.length-9)+c, a = T.bag[i]; if (!a) return; if (T.base) return say(U.s_first); T.bag.splice(i, 1); T.kind = a.kind; T.base = Object.fromEntries(Object.entries(a.parts).filter(q => q[1])); T.put = {}; T.sel = 'body'; draw(); }
};
$('mix').onclick = () => { table = true; const l = BAR.filter(m => m !== 'netherite'); for (const p of kp()) T.put[p] = l[Math.random()*l.length|0]; if (K[T.kind].mark && !T.base) T.mark = true; draw(); };
$('clear').onclick = () => { if (T.base) T.bag.push({ kind: T.kind, parts: Object.fromEntries(P.map(p => [p, T.base[p] || ''])) }); T.base = null; T.put = {}; T.mark = false; draw(); };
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
let table = false;
function place(inTable) { const S = window.Stage; if (!S) return; if (inTable) { S.host($('stage2')); $('benchimg').hidden = table; if (table) S.wear(T.kind, look()); S.hide(!table); } else { S.host($('stage')); S.hide(false); S.open(hero, all(heroArm)); S.play(anim); S.gear(opt); } }
(async () => {
  materials(); card(); $('say').textContent = f(U.s_part, { n: L.part.body });
  const want = { gui: B+'img/gui.png' }; for (const k in K) want['f_'+k] = F(k); for (const k of BAR.concat(Object.values(K).filter(k => k.mark).map(k => k.mark[0]))) want['i_'+k] = I(k); for (const p of P) want['p_'+p] = MOD.part[p]; for (const k in MOD.layers) want['l_'+k] = MOD.layers[k];
  await Promise.all(Object.entries(want).map(async ([k, u]) => { pic[k] = await load(u); }));
  try { await Promise.race([document.fonts.load(`500 32px ${FONT}`, 'Aã龙アह'), new Promise(k => setTimeout(k, 2500))]); } catch (e) {}
  crafts(); loot(); draw();
})();
try { window.Stage = makeStage($('stage')); addEventListener('load', () => { const e = document.createElement('script'); e.src = document.querySelector('script[src*="viewer.js"]').getAttribute('src').replace('viewer.js', 'sounds.js'); document.head.append(e); }); Stage.onsound(r => { const b = document.querySelector('#moves [data-k="~"]'); if (b) b.setAttribute('aria-pressed', r); }); try { if (localStorage.getItem('sfx') === '0') Stage.sound(false); } catch {} $('hero').addEventListener('click', e => { if (!e.target.closest('#moves')) Stage.wake(); }); $('msg').hidden = true; pick('war_wolf', 'iron'); } catch (e) { console.warn(e); $('msg').textContent = U.nogl; }
const seen = {}; const io = new IntersectionObserver(es => { for (const e of es) seen[e.target.id] = e.intersectionRatio; const t = (seen.stage2 || 0) > .25; if (window.Stage) { if (t !== place.t) { place.t = t; place(t); } Stage.sleep = !((seen.stage || 0) > .02 || t); } }, { threshold: [0, .03, .26, .6] }); io.observe($('stage')); io.observe($('stage2')); place.t = false;
window.UI = { pick, kind, T, draw };
})();
