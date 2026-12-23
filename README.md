# umh8720 · Análisis crítico de ensayos clínicos

Laboratorios interactivos de **Análisis crítico de ensayos clínicos** (UMH 8720, optativa, 3 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8720/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `potencia`, `abandonos`, `multi`, `beneficio`, `publicacion` o `riesgos`).

> *English summary.* Six interactive labs supporting the course Critical analysis of clinical trials (power and sample size; dropouts and analysis populations; multiple testing and false positives; benefit and risk reported honestly; publication bias; rare risks and the rule of three). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not write, outline or mark the written report of the course, does not analyse real trials and does not replace the readings or the tutorials.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Potencia | Saber cuántos participantes hacen falta | Tamaño de la muestra, potencia alcanzada y efecto mínimo detectable |
| Abandonos | Contar con las pérdidas de participantes | Reclutados necesarios, porcentaje de pérdidas y riesgo en el mejor y el peor caso |
| Multiplicidad | Entender por qué salen falsos positivos | Probabilidad de algún falso positivo, falsos positivos esperados y corrección de Bonferroni |
| Beneficio | Contar beneficios y daños con las mismas medidas | Reducción absoluta, número necesario a tratar y a dañar y balance neto por 1 000 |
| Publicación | Ver qué falta en lo publicado | Ensayos publicados y sin publicar y proporción aparente de positivos |
| Riesgos | Interpretar la ausencia de casos | Regla de tres, probabilidad de ver un caso y tasa de incidencia |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

La descripción y el resultado de aprendizaje de la ficha UMH (RA 2) y los tres resultados de aprendizaje, el objetivo y la evaluación del programa de la Université de Namur (MSBMM200, en inglés) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8720, validada el sin validar (ficha UMH «validada N»; programa UNamur MSBMM200 2025-26)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial la descripción de la ficha UMH (habilidades críticas sobre la planificación, la ejecución y el informe de ensayos clínicos, factores de fracaso y transparencia) y los tres resultados de aprendizaje del programa de Namur (factores de éxito o fracaso, malas prácticas de investigación y sobrecomunicación de beneficios e infracomunicación de riesgos), solo en su parte de razonamiento y cálculo de apoyo.
- **No cubre** la lectura crítica de ensayos reales ni de fraudes o fallos concretos, las lecturas indicadas por la docente, las cuatro tutorías, la normativa y los requisitos de transparencia vigentes ni el informe escrito. **La app no redacta, esquematiza ni corrige ese informe** y no responde por el estudiante a los objetivos de aprendizaje: lo escribe cada estudiante (el programa evalúa la preparación y participación en cuatro tutorías, 50 %, y un informe escrito, 50 %).
- **No contiene datos de ensayos reales.** Los datos son **modelos docentes** simulados; las fórmulas usan aproximaciones normales y los valores de referencia (α = 5 %, potencia del 80 %, 95 % de confianza) son convenciones.
- **Aviso sobre las fuentes:** el resultado de aprendizaje 2 de la ficha UMH (tejido cutáneo y sus disfunciones) no corresponde al contenido descrito de la asignatura y se muestra tal cual, y la ficha no contiene RA 1 ni RA 3, objetivos, unidades, horas ni evaluación, y figura como no validada. El contenido se ha alineado con el programa de Namur (3 ECTS, primer cuatrimestre, inglés).

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar, no analizan ni valoran ensayos reales.
- Las fórmulas son aproximaciones normales para dos grupos, una variable continua, contrastes independientes y prueba bilateral; los programas estadísticos con la distribución t, los diseños complejos y las correcciones más finas pueden dar cifras algo distintas. La regla de tres es una aproximación para cuando no se observa ningún caso.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (tamaño de la muestra y potencia, abandonos, multiplicidad, reducción absoluta y relativa, sesgo de publicación, regla de tres, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Altman y Bland (1995) doi:10.1136/bmj.311.7003.485 · Ioannidis (2005) doi:10.1371/journal.pmed.0020124 · Button et al. (2013) doi:10.1038/nrn3475 · Turner et al. (2008) doi:10.1056/NEJMsa065779 · Schulz et al. (2010) doi:10.1136/bmj.c332 · Schulz y Grimes (2002) doi:10.1016/s0140-6736(02)07882-0 · Bender y Lange (2001) doi:10.1016/s0895-4356(00)00314-0 · Hanley y Lippman-Hand (1983) doi:10.1001/jama.1983.03330370053031 · Gigerenzer et al. (2007) doi:10.1111/j.1539-6053.2008.00033.x · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Charlotte Beaudart ([0000-0002-0827-5303](https://orcid.org/0000-0002-0827-5303), responsable de la asignatura, Université de Namur). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. El ORCID de Charlotte Beaudart procede del registro de la asignatura con confianza alta (afiliación a la Université de Namur en ORCID); conviene que lo confirme junto con su conformidad para publicar bajo MIT. El programa de Namur indica una sola docente. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25575668.svg)](https://doi.org/10.5281/zenodo.25575668)

Borrás Rocher, F. y Beaudart, C. (2026). *umh8720: interactive labs for critical analysis of clinical trials (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25575668 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25575669. Los metadatos de cita están en `CITATION.cff`.
