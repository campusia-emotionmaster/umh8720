/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, zDe, nPorGrupo, potenciaDe, dMin, nTotal,   nRecluta, pctPerd, riesgoComp, riesgoPeor, riesgoMejor,   pAlgunFP, alfaBonf, fpEsperados, kMin50,   arrDe, rrrDe, nntDe, nnhDe, netoMil, lhhDe,   publicados, aparente, faltan, sesgoPts,   reglaTres, nMinTres, probVer, tasaInc, };', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · potencia */
ok(bucle(150, sd => { const r = gen('potencia', 'pre', sd), d = r.data, c = X.nPorGrupo(d.d2, 80, 5) / X.nPorGrupo(d.d1, 80, 5); return r.opc[r.ok].en === 'It is multiplied by four' && c > 3.9 && c < 4.1 && cerca(d.d2, d.d1 / 2, 1e-9) && r.opc.length === 4; }), 'potencia: la mitad del efecto exige cuatro veces más participantes');
ok(bucle(200, sd => { const r = gen('potencia', 'n', sd), d = r.data; return r.ok === X.nPorGrupo(d.d, d.pw, 5) && Number.isInteger(r.ok); }) && bucle(200, sd => { const r = gen('potencia', 'pot', sd), d = r.data; return cerca(r.ok, X.potenciaDe(d.d, d.n, 5), 1e-9) && r.ok > 10 && r.ok < 100; }), 'potencia: tamaño de la muestra (entero) y potencia alcanzada');
ok(bucle(200, sd => { const r = gen('potencia', 'dmin', sd), d = r.data; return cerca(r.ok, 2.8016 * Math.sqrt(2 / d.n), 5e-3) && r.ok < 1; }) && bucle(200, sd => { const r = gen('potencia', 'total', sd), d = r.data; return r.ok === 2 * X.nPorGrupo(d.d, 80, 5); }), 'potencia: efecto mínimo detectable y total de participantes');
/* 2 · abandonos */
ok(bucle(150, sd => { const r = gen('abandonos', 'pre', sd), d = r.data, n1 = X.nRecluta(d.c, d.p1), n2 = X.nRecluta(d.c, d.p2); return r.opc[r.ok].en === 'It rises, but by less than double' && n2 > n1 && n2 < 2 * n1 && d.p2 === 2 * d.p1 && r.opc.length === 4; }), 'abandonos: duplicar la tasa de abandonos no duplica los reclutados');
ok(bucle(200, sd => { const r = gen('abandonos', 'nreclu', sd), d = r.data; return r.ok === Math.ceil(d.c / (1 - d.p / 100) - 1e-9) && Number.isInteger(r.ok) && r.ok > d.c; }) && bucle(200, sd => { const r = gen('abandonos', 'pctp', sd), d = r.data; return cerca(r.ok, d.l / d.n * 100, 1e-9) && Number.isInteger(d.l); }), 'abandonos: reclutados (enteros) y porcentaje de pérdidas');
ok(bucle(200, sd => { const r = gen('abandonos', 'peor', sd), d = r.data; return cerca(r.ok, (d.ev + d.l) / d.n * 100, 1e-9) && Number.isInteger(d.l) && r.ok < 100; }) && bucle(200, sd => { const r = gen('abandonos', 'mejor', sd), d = r.data; return cerca(r.ok, d.ev / d.n * 100, 1e-9) && X.riesgoMejor(d.ev, d.n) < X.riesgoPeor(d.ev, d.l, d.n); }), 'abandonos: el mejor caso es menor que el peor');
/* 3 · multiplicidad */
ok(bucle(150, sd => { const r = gen('multi', 'pre', sd), d = r.data, o = r.opc.map(x => x.en); return cerca(d.p, 100 * (1 - 0.95 ** d.k), 1e-9) && o[r.ok] === (Math.round(d.p * 10) / 10).toFixed(1).replace(/\.0$/, '') + ' %' && new Set(o).size === 4; }), 'multi: la probabilidad de algún falso positivo es 1 − 0,95^k y las cuatro opciones son distintas');
ok(bucle(200, sd => { const r = gen('multi', 'pfp', sd), d = r.data; return cerca(r.ok, 100 * (1 - (1 - d.al / 100) ** d.k), 1e-9) && r.ok > d.al; }) && bucle(200, sd => { const r = gen('multi', 'bonf', sd), d = r.data; return cerca(r.ok, 5 / d.k, 1e-9); }), 'multi: probabilidad con k contrastes y nivel de Bonferroni');
ok(bucle(200, sd => { const r = gen('multi', 'esp', sd), d = r.data; return cerca(r.ok, d.k * d.al / 100, 1e-9); }) && bucle(200, sd => { const r = gen('multi', 'kmin', sd), d = r.data; return X.pAlgunFP(r.ok, d.al) > 50 && X.pAlgunFP(r.ok - 1, d.al) <= 50 && Number.isInteger(r.ok); }), 'multi: falsos positivos esperados y mínimo de contrastes para superar el 50 %');
/* 4 · beneficio y riesgo */
ok(bucle(150, sd => { const r = gen('beneficio', 'pre', sd), d = r.data, a1 = X.nntDe(X.arrDe(d.r1, d.rrr)), a2 = X.nntDe(X.arrDe(d.r2, d.rrr)); return r.opc[r.ok].en === 'It doubles' && cerca(a2, 2 * a1, 1e-9) && d.r2 === d.r1 / 2 && r.opc.length === 4; }), 'beneficio: con la mitad del riesgo de partida el NNT se duplica');
ok(bucle(200, sd => { const r = gen('beneficio', 'arr', sd), d = r.data; return cerca(r.ok, d.r0 * d.f / 100, 1e-9); }) && bucle(200, sd => { const r = gen('beneficio', 'nnt', sd), d = r.data; return cerca(r.ok, 100 / (d.r0 * d.f / 100), 1e-9) && Number.isInteger(r.ok); }), 'beneficio: reducción absoluta y NNT (entero)');
ok(bucle(200, sd => { const r = gen('beneficio', 'nnh', sd), d = r.data; return cerca(r.ok, 100 / d.ari, 1e-9) && Number.isInteger(r.ok); }) && bucle(200, sd => { const r = gen('beneficio', 'neto', sd), d = r.data; return cerca(r.ok, (d.r0 * d.f / 100 - d.ari) * 10, 1e-9) && r.ok > 0; }), 'beneficio: NNH (entero) y balance neto positivo por cada 1 000');
/* 5 · publicación */
ok(bucle(150, sd => { const r = gen('publicacion', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It is larger than the real one' && X.aparente(d.q, d.pp, d.pn) > d.q && r.opc.length === 4; }), 'publicación: la proporción de positivos publicados es mayor que la real');
ok(bucle(200, sd => { const r = gen('publicacion', 'pubs', sd), d = r.data; return cerca(r.ok, X.publicados(d.n, d.q, d.pp, d.pn), 1e-9) && cerca(r.ok, Math.round(r.ok), 1e-6); }) && bucle(200, sd => { const r = gen('publicacion', 'faltan', sd), d = r.data; return cerca(r.ok, d.n - X.publicados(d.n, d.q, d.pp, d.pn), 1e-9) && r.ok > 0 && cerca(r.ok, Math.round(r.ok), 1e-6); }), 'publicación: publicados y no publicados (enteros)');
ok(bucle(200, sd => { const r = gen('publicacion', 'aparente', sd), d = r.data; return cerca(r.ok, X.aparente(d.q, d.pp, d.pn), 1e-9) && r.ok < 100; }) && bucle(200, sd => { const r = gen('publicacion', 'sesgo', sd), d = r.data; return cerca(r.ok, X.aparente(d.q, d.pp, d.pn) - d.q, 1e-9) && r.ok > 0; }), 'publicación: porcentaje aparente y sobrestimación en puntos');
/* 6 · riesgos poco frecuentes */
ok(bucle(150, sd => { const r = gen('riesgos', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It is halved' && cerca(X.reglaTres(d.n2), X.reglaTres(d.n) / 2, 1e-9) && d.n2 === 2 * d.n && r.opc.length === 4; }), 'riesgos: con el doble de pacientes el límite de la regla de tres se reduce a la mitad');
ok(bucle(200, sd => { const r = gen('riesgos', 'tres', sd), d = r.data; return cerca(r.ok, 300 / d.n, 1e-9); }) && bucle(200, sd => { const r = gen('riesgos', 'nmin', sd), d = r.data; return cerca(r.ok, 300 / d.p, 1e-9) && Number.isInteger(r.ok); }), 'riesgos: regla de tres y pacientes necesarios (enteros)');
ok(bucle(200, sd => { const r = gen('riesgos', 'prob', sd), d = r.data; return cerca(r.ok, 100 * (1 - (1 - d.p / 100) ** d.n), 1e-9) && r.ok < 100; }) && bucle(200, sd => { const r = gen('riesgos', 'tasa', sd), d = r.data; return cerca(r.ok, d.e / d.y * 100, 1e-9); }), 'riesgos: probabilidad de ver un caso y tasa de incidencia');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('potencia', {}, null, ahora); ok(e1.pl === 'n' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'potencia.n': {caja: 3, ts: ahora}, 'potencia.pot': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('potencia', caj, 'pot', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('potencia', {'potencia.n': {caja: 2, ts: ahora}, 'potencia.pot': {caja: 2, ts: ahora}, 'potencia.dmin': {caja: 2, ts: ahora}, 'potencia.total': {caja: 2, ts: ahora}, 'potencia.total': {caja: 1, ts: ahora - 3 * 864e5}}, 'n', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'potencia.pot', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({potencia: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, abandonos: {pre: {ok: true}, post: [{ok: true}]}, riesgos: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8720-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'potencia', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['n', 1], ['pot', 1], ['dmin', 0]]), reg('b', [['n', 1], ['pot', 0], ['dmin', 0]]), reg('c', [['n', 0], ['pot', 0], ['dmin', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['potencia.dmin'].p === 0 && ag.items['potencia.n'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'potencia.dmin') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.potencia.retos.n.enun.pt = ''; copia.abandonos.retos.nreclu.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('n.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
