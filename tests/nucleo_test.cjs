/* Pruebas de la lógica pura de umh8720:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (tamaño de la muestra y potencia con aproximación normal, probabilidad de algún falso positivo, reducción absoluta y número necesario a tratar, regla de tres). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · potencia y tamaño de la muestra */
ok(cerca(N.zDe(5), 1.959964, 1e-5) && N.nPorGrupo(0.5, 80, 5) === 63 && N.nPorGrupo(0.25, 80, 5) === 252 && N.nTotal(0.5, 80, 5) === 126 && N.nPorGrupo(0.5, 90, 5) === 85, 'potencia: z crítico y tamaño de la muestra por grupo');
ok(cerca(N.potenciaDe(0.5, 63, 5), 80.0, 0.5) && cerca(N.potenciaDe(0.5, 30, 5), 49.0, 1) && cerca(N.dMin(63, 80, 5), 0.4991, 1e-3), 'potencia: potencia alcanzada y efecto mínimo detectable');
/* 2 · abandonos */
ok(N.nRecluta(100, 20) === 125 && N.nRecluta(100, 10) === 112 && cerca(N.pctPerd(20, 200), 10, 1e-9) && cerca(N.riesgoComp(20, 180), 11.1111, 1e-3), 'abandonos: reclutados, pérdidas y riesgo entre quienes completan');
ok(cerca(N.riesgoPeor(20, 20, 200), 20, 1e-9) && cerca(N.riesgoMejor(20, 200), 10, 1e-9), 'abandonos: peor y mejor caso');
/* 3 · multiplicidad */
ok(cerca(N.pAlgunFP(1, 5), 5, 1e-9) && cerca(N.pAlgunFP(10, 5), 40.1263, 1e-3) && cerca(N.alfaBonf(10, 5), 0.5, 1e-9) && cerca(N.fpEsperados(20, 5), 1, 1e-9) && N.kMin50(5) === 14 && N.kMin50(10) === 7 && N.kMin50(1) === 69, 'multiplicidad: probabilidad de algún falso positivo, Bonferroni y mínimo de contrastes');
/* 4 · beneficio y riesgo */
ok(cerca(N.arrDe(20, 25), 5, 1e-9) && cerca(N.rrrDe(20, 15), 25, 1e-9) && N.nntDe(5) === 20 && N.nnhDe(2) === 50 && cerca(N.netoMil(5, 2), 30, 1e-9) && cerca(N.lhhDe(5, 2), 2.5, 1e-9), 'beneficio: reducción absoluta, NNT, NNH, balance neto y razón');
/* 5 · sesgo de publicación */
ok(cerca(N.publicados(100, 50, 100, 20), 60, 1e-9) && cerca(N.faltan(100, 50, 100, 20), 40, 1e-9) && cerca(N.aparente(50, 100, 20), 83.3333, 1e-3) && cerca(N.sesgoPts(50, 100, 20), 33.3333, 1e-3), 'publicación: ensayos publicados, faltantes y proporción aparente de positivos');
/* 6 · riesgos poco frecuentes */
ok(cerca(N.reglaTres(300), 1, 1e-9) && cerca(N.nMinTres(1), 300, 1e-9) && cerca(N.probVer(1, 100), 63.3968, 1e-3) && cerca(N.tasaInc(6, 200), 3, 1e-9), 'riesgos: regla de tres, probabilidad de ver un caso y tasa de incidencia');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
