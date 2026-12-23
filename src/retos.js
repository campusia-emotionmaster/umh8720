/* ══ Retos de los 6 laboratorios de umh8720: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {potencia: ['n', 'pot', 'dmin', 'total'], abandonos: ['nreclu', 'pctp', 'peor', 'mejor'], multi: ['pfp', 'bonf', 'esp', 'kmin'],
  beneficio: ['arr', 'nnt', 'nnh', 'neto'], publicacion: ['pubs', 'faltan', 'aparente', 'sesgo'], riesgos: ['tres', 'nmin', 'prob', 'tasa']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {potencia: _tm('A1', PLANTILLAS.potencia), abandonos: _tm('A2', PLANTILLAS.abandonos), multi: _tm('A3', PLANTILLAS.multi), beneficio: _tm('B1', PLANTILLAS.beneficio), publicacion: _tm('B2', PLANTILLAS.publicacion), riesgos: _tm('B3', PLANTILLAS.riesgos)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const pctFx = x => pcn(x);
const R6 = x => Math.round(x * 1e6) / 1e6;
const GEN = {
  /* ── 1 · potencia y tamaño de la muestra ── */
  potencia: (() => {
    const O = LABS.potencia.op;
    return {
      pre: r => { const [d1, d2] = elige(r, [[0.8, 0.4], [0.6, 0.3], [0.5, 0.25]]), n1 = nPorGrupo(d1, 80, 5), n2 = nPorGrupo(d2, 80, 5);
        return {tipo: 'om', ...om(r, O.cuatro, [O.doble, O.mitad, O.igual]), a: [num2(d1), num2(d2)], solA: [num2(d1), num2(d2), n1, n2, nfr(n2 / n1, 1)], clave: [O.cuatro], numeros: [n1, n2], data: {d1, d2}}; },
      n: r => { const d = elige(r, [0.3, 0.4, 0.5, 0.6, 0.8]), pw = elige(r, [80, 90]), x = nPorGrupo(d, pw, 5);
        return {tipo: 'num', ok: x, tolAbs: 2, unidad: '', a: [num2(d), pw], solA: [num2(d), pw, x], numeros: [x], data: {d, pw}}; },
      pot: r => { const [d, n] = elige(r, [[0.5, 30], [0.5, 64], [0.5, 100], [0.4, 50], [0.3, 100], [0.8, 25]]), x = potenciaDe(d, n, 5);
        return {tipo: 'num', ok: x, tolAbs: 1.5, unidad: '%', a: [num2(d), n], solA: [num2(d), n, nfr(x, 0)], numeros: [x], data: {d, n}}; },
      dmin: r => { const n = elige(r, [20, 50, 100, 200]), x = dMin(n, 80, 5);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: '', a: [n], solA: [n, nfr(x, 2)], numeros: [x], data: {n}}; },
      total: r => { const d = elige(r, [0.4, 0.5, 0.6, 0.8]), x = nTotal(d, 80, 5);
        return {tipo: 'num', ok: x, tolAbs: 4, unidad: '', a: [num2(d)], solA: [num2(d), x / 2, x], numeros: [x], data: {d}}; }
    };
  })(),

  /* ── 2 · abandonos ── */
  abandonos: (() => {
    const O = LABS.abandonos.op;
    return {
      pre: r => { const c = elige(r, [100, 200, 400]), p1 = elige(r, [10, 20]), p2 = 2 * p1, n1 = nRecluta(c, p1), n2 = nRecluta(c, p2);
        return {tipo: 'om', ...om(r, O.menos, [O.doble, O.igual, O.mas]), a: [c, p1, p2], solA: [c, p1, p2, n1, n2], clave: [O.menos], numeros: [n1, n2], data: {c, p1, p2}}; },
      nreclu: r => { const c = elige(r, [100, 200, 400]), p = elige(r, [10, 20, 25]), x = nRecluta(c, p);
        return {tipo: 'num', ok: x, tolAbs: 1, unidad: '', a: [c, p], solA: [c, p, x], numeros: [x], data: {c, p}}; },
      pctp: r => { const n = elige(r, [100, 200, 400]), p = elige(r, [5, 10, 15, 20]), l = n * p / 100;
        return {tipo: 'num', ok: p, tolAbs: 0.1, unidad: '%', a: [n, l], solA: [n, l, nfr(p, 1)], numeros: [p], data: {n, l, p}}; },
      peor: r => { const n = elige(r, [100, 200, 400]), p = elige(r, [10, 15, 20]), l = n * p / 100, ev = elige(r, [20, 30, 40]), x = riesgoPeor(ev, l, n);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '%', a: [n, l, ev], solA: [n, l, ev, ev + l, nfr(x, 1)], numeros: [x], data: {n, l, ev}}; },
      mejor: r => { const n = elige(r, [100, 200, 400]), p = elige(r, [10, 15, 20]), l = n * p / 100, ev = elige(r, [20, 30, 40]), x = riesgoMejor(ev, n);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '%', a: [n, l, ev], solA: [n, l, ev, nfr(x, 1)], numeros: [x], data: {n, l, ev}}; }
    };
  })(),

  /* ── 3 · multiplicidad ── */
  multi: (() => ({
    pre: r => { const k = elige(r, [5, 10, 20]), p = pAlgunFP(k, 5), nul = 100 - p, ing = k * 5;
      return {tipo: 'om', ...om(r, pctFx(p), [pctFx(5), pctFx(ing), pctFx(nul)]), a: [k], solA: [k, nfr(p, 1)], clave: [pctFx(p)], numeros: [p], data: {k, p, ing, nul}}; },
    pfp: r => { const k = elige(r, [5, 10, 20]), al = elige(r, [5, 1]), x = pAlgunFP(k, al);
      return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [k, al], solA: [k, al, nfr(x, 1)], numeros: [x], data: {k, al}}; },
    bonf: r => { const k = elige(r, [4, 5, 10, 20, 25]), x = alfaBonf(k, 5);
      return {tipo: 'num', ok: x, tolAbs: 0.005, unidad: '%', a: [k], solA: [k, nfr(x, 2)], numeros: [x], data: {k}}; },
    esp: r => { const k = elige(r, [20, 40, 50, 100]), al = elige(r, [5, 10]), x = fpEsperados(k, al);
      return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [k, al], solA: [k, al, nfr(x, 1)], numeros: [x], data: {k, al}}; },
    kmin: r => { const al = elige(r, [5, 10, 1]), x = kMin50(al);
      return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [al], solA: [al, x], numeros: [x], data: {al}}; }
  }))(),

  /* ── 4 · beneficio y riesgo ── */
  beneficio: (() => {
    const O = LABS.beneficio.op;
    return {
      pre: r => { const rrr = elige(r, [25, 30, 40, 50]), r1 = elige(r, [20, 40]), r2 = r1 / 2, n1 = nntDe(arrDe(r1, rrr)), n2 = nntDe(arrDe(r2, rrr));
        return {tipo: 'om', ...om(r, O.dobla, [O.mitad, O.igual, O.menos]), a: [rrr, r1, r2], solA: [rrr, r1, r2, nfr(n1, 1), nfr(n2, 1)], clave: [O.dobla], numeros: [n1, n2], data: {rrr, r1, r2}}; },
      arr: r => { const r0 = elige(r, [10, 20, 40]), f = elige(r, [25, 50]), x = arrDe(r0, f);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: 'puntos', a: [f, r0], solA: [f, r0, nfr(x, 1)], numeros: [x], data: {r0, f}}; },
      nnt: r => { const r0 = elige(r, [10, 20, 40]), f = elige(r, [25, 50]), a = arrDe(r0, f), x = nntDe(a);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [f, r0], solA: [f, r0, nfr(a, 1), x], numeros: [x], data: {r0, f}}; },
      nnh: r => { const ari = elige(r, [2, 4, 5, 10]), x = nnhDe(ari);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [ari], solA: [ari, x], numeros: [x], data: {ari}}; },
      neto: r => { const r0 = elige(r, [20, 40]), f = elige(r, [25, 50]), ari = elige(r, [2, 4]), a = arrDe(r0, f), x = netoMil(a, ari);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '', a: [f, r0, ari], solA: [f, r0, ari, nfr(a, 1), nfr(x, 0)], numeros: [x], data: {r0, f, ari}}; }
    };
  })(),

  /* ── 5 · transparencia: sesgo de publicación ── */
  publicacion: (() => {
    const O = LABS.publicacion.op;
    const par = r => ({n: elige(r, [100, 200, 400]), q: elige(r, [30, 40, 50]), pp: elige(r, [90, 100]), pn: elige(r, [20, 30, 50])});
    return {
      pre: r => { const d = par(r), ap = aparente(d.q, d.pp, d.pn);
        return {tipo: 'om', ...om(r, O.mas, [O.menos, O.igual, O.depende]), a: [d.n, d.q, d.pp, d.pn], solA: [d.n, d.q, d.pp, d.pn, nfr(ap, 1)], clave: [O.mas], numeros: [ap], data: d}; },
      pubs: r => { const d = par(r), x = publicados(d.n, d.q, d.pp, d.pn);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '', a: [d.n, d.q, d.pp, d.pn], solA: [d.n, d.q, d.pp, d.pn, R6(d.n * d.q / 100 * d.pp / 100), R6(d.n * (1 - d.q / 100) * d.pn / 100), R6(x)], numeros: [x], data: d}; },
      faltan: r => { const d = par(r), x = faltan(d.n, d.q, d.pp, d.pn);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '', a: [d.n, d.q, d.pp, d.pn], solA: [d.n, d.q, d.pp, d.pn, R6(publicados(d.n, d.q, d.pp, d.pn)), R6(x)], numeros: [x], data: d}; },
      aparente: r => { const d = par(r), x = aparente(d.q, d.pp, d.pn);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '%', a: [d.n, d.q, d.pp, d.pn], solA: [d.n, d.q, d.pp, d.pn, R6(d.n * d.q / 100 * d.pp / 100), R6(d.n * (1 - d.q / 100) * d.pn / 100), nfr(x, 1)], numeros: [x], data: d}; },
      sesgo: r => { const d = par(r), x = sesgoPts(d.q, d.pp, d.pn);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: 'puntos', a: [d.n, d.q, d.pp, d.pn], solA: [d.n, d.q, d.pp, d.pn, nfr(aparente(d.q, d.pp, d.pn), 1), nfr(x, 1)], numeros: [x], data: d}; }
    };
  })(),

  /* ── 6 · riesgos poco frecuentes ── */
  riesgos: (() => {
    const O = LABS.riesgos.op;
    return {
      pre: r => { const n = elige(r, [100, 150, 200, 300]), n2 = 2 * n, b1 = reglaTres(n), b2 = reglaTres(n2);
        return {tipo: 'om', ...om(r, O.mitad, [O.cero, O.igual, O.dobla]), a: [n, n2], solA: [n, n2, nfr(b1, 1), nfr(b2, 2)], clave: [O.mitad], numeros: [b1, b2], data: {n, n2}}; },
      tres: r => { const n = elige(r, [100, 200, 300, 600]), x = reglaTres(n);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '%', a: [n], solA: [n, nfr(x, 1)], numeros: [x], data: {n}}; },
      nmin: r => { const p = elige(r, [0.5, 1, 1.5, 2, 3]), x = nMinTres(p);
        return {tipo: 'num', ok: x, tolAbs: 1, unidad: '', a: [num2(p)], solA: [num2(p), x], numeros: [x], data: {p}}; },
      prob: r => { const p = elige(r, [0.5, 1, 2]), n = elige(r, [100, 200, 300]), x = probVer(p, n);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [num2(p), n], solA: [num2(p), n, nfr(x, 1)], numeros: [x], data: {p, n}}; },
      tasa: r => { const e = elige(r, [6, 12, 15, 30]), y = elige(r, [200, 300, 500, 600]), x = tasaInc(e, y);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [e, y], solA: [e, y, nfr(x, 1)], numeros: [x], data: {e, y}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8720-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8720-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8720)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (potencia, abandonos, multi, beneficio, publicacion, riesgos)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
