# THEO KOMBAT — ROADMAP

## Ajuste posterior de combate

La solicitud `Pendientes_sistema_de_combate.md` amplía la demo local con empuje
universal, rebote en pared y ventanas de reacción. Los detalles provisionales y
la excepción reemplazada de Impacto sísmico se registran en
[docs/PRESION-COMBATE.md](docs/PRESION-COMBATE.md). No cambia la versión ni
constituye aprobación de balance final.

### Corrección de golpes a distancia — 9 de diciembre de 2026

- [x] Reproducir desajuste entre escala de sprites, posiciones y hitboxes al ensanchar pantalla.
- [x] Aplicar la misma cámara a personajes, distancias, cajas y efectos sin cambiar simulación.
- [x] Ajustar alcance provisional de patada y puño de Felipe a sus poses activas.
- [x] Verificar límites en ambos sentidos, fallos a distancia y respuesta de Kevin tras bloquear.
- [x] 81/81 pruebas Node; ocho casos visuales y regresión a 390/768/1280 px aprobados.

Evidencia: docs/ALCANCE.md. Pendiente aceptación jugable del usuario; sin cambios
de daño, estadísticas, tiempos, empuje o versión. Cambios locales, sin push.

**Versión del documento:** 0.1 · 6 de diciembre de 2026

### Sistema de energía compartida — 9 de diciembre de 2026

- [x] Sustituir recarga 5/s por 1/s activo y conservar barra 0–200, inicio en cero.
- [x] Recompensas fijas de básicos, guardia y daño sin depender del daño infligido.
- [x] Especial 25 y super barra completa, pago al inicio y sin reembolso por fallo.
- [x] Evitar recompensas repetidas; multigolpe defensivo se cuenta por primer contacto.
- [x] Actualizar HUD, instrucciones, CPU y fixtures de habilidades al nuevo coste.
- [x] 91 pruebas Node y pruebas de energía/habilidades/diseño en navegador aprobadas.
- [x] Medir 28 partidas a 30/60/144 FPS: 20/43 especiales y 0/4 supers Kevin/Felipe.
- [x] Integrar +10 por combo finalizado: el usuario aportó después
  Pendientes_sistema_de_combos.md; dos rutas provisionales implementadas y verificadas.
- [ ] Validar balance humano y luego ajustar brief/fichas originales si se aprueban valores.

Fuente original conservada en docs/Pendientes_sistema_de_energia.md. Reglas,
tratamiento multigolpe, medidas y límites en docs/ENERGIA.md y BALANCE-ENERGIA.json.
Las rutas no se derivan de los ejemplos numéricos de energía; proceden del
documento de combos aportado después para prototipo. Sin push ni publicación.

### Combos cerrados provisionales — 9 de diciembre de 2026

Documento aportado para resolver la dependencia de energía. Se prueban únicamente
sus dos rutas de ejemplo como prototipo, sin convertirlas en fichas definitivas.

- [x] Seguimiento de cadena, canCancelInto, ventana 0–0.18 s y cancelación solo al conectar.
- [x] Kevin puño→patada→especial; Felipe puño→puño→patada→especial, sin bucles de cancelación.
- [x] Empuje intermedio 1%, expulsión final 25% con retroceso inverso en ambas esquinas.
- [x] Caída 0.6 s, levantamiento 0.4 s y protección hasta devolver control más 0.20 s.
- [x] Bonus +10 una vez; especial paga 25 antes del bonus; fallo/guardia/interrupción no derriban.
- [x] HUD de siguiente tecla, cartel de combo, protección visible y compatibilidad de CPU.
- [x] 110 pruebas Node y navegador: cuatro rutas centro/esquina, energía y diseño aprobados.
- [ ] Validación humana de ventanas, rutas, daño y oportunidades defensivas; ajustes futuros pendientes.

Evidencia: docs/COMBOS.md. Sin supers como finalizadores, rutas adicionales, cambio
de estadísticas, versión nueva, push ni publicación.

Objetivo: entregar una primera demo web de peleas 2D entre Kevin y Felipe, con HTML, CSS, JavaScript puro y Canvas 2D. Este documento organiza el trabajo; GDD.md define el diseño y AGENTS.md las instrucciones técnicas. No modifica sus reglas ni autoriza automáticamente fases futuras.

## 1. Preparación — prioridad inmediata

- [x] Elaborar GDD.md.
- [x] Elaborar AGENTS.md.
- [x] Elaborar ROADMAP.md.
- [x] Confirmar repositorio y abrirlo en Codex.
- [ ] Incorporar GDD.md, AGENTS.md, ROADMAP.md y fichas originales.
- [x] Incorporar los PNG de Kevin y Felipe (el usuario los agregó a assets/stages/; conservar esas rutas).
- [x] Auditar dimensiones, transparencia, fotogramas, orientación y anclajes para integrar las 26 hojas; preservar originales. Auditoría por versión en docs/.
- [x] Crear o actualizar README.md con instrucciones de ejecución cuando exista código.

Las fichas originales siguen en Drive, revisadas pero no copiadas a docs/. Los 26 PNG
ya están locales; 26 hojas están auditadas e integradas hasta v0.0.5.

## 2. Fases de implementación

### v0.0.1 — Base técnica (P0)

Dependencia: repositorio accesible y documentación disponible. No necesita sprites definitivos.

- [x] Crear estructura modular mínima, HTML y CSS.
- [x] Crear Canvas 2D de resolución interna propuesta 1280 × 720, con escalado proporcional.
- [x] Implementar requestAnimationFrame y simulación de paso fijo 1/60 s.
- [x] Implementar entradas independientes de ambos jugadores, pulsación y tecla mantenida.
- [x] Crear cargador de imágenes, escenario provisional e indicador FPS.
- [x] Gestionar pérdida de foco y reanudación sin entradas atascadas.
- [x] Documentar ejecución mediante servidor HTTP local.

Fase cerrada: el usuario confirmó las pruebas manuales de foco, reanudación y
redimensionamiento y autorizó v0.0.2. Evidencia: [docs/TESTS-v0.0.1.md](docs/TESTS-v0.0.1.md).

**Aceptación:** abre en navegador por HTTP, Canvas visible, escalado correcto, entrada y carga verificables, sin errores críticos de consola; la simulación no depende de FPS de renderizado. No implementar combate todavía.

### v0.0.2 — Personajes (P0)

Dependencia: v0.0.1 y auditoría de PNG.

- [x] Crear datos de Kevin y Felipe según sus fichas.
- [x] Registrar manifiestos de sprites con rectángulos fuente, anclajes, escala y duración.
- [x] Implementar luchador reutilizable, reposo, caminar y salto.
- [x] Programar gravedad, suelo, orientación, límites y separación física básica.
- [x] Integrar y comprobar ambos personajes con sus recursos reales.

Evidencia: docs/TESTS-v0.0.2.md y docs/SPRITES-v0.0.2.md. Preparados únicamente
reposo, caminar y salto en esa entrega; combate básico se añade en v0.0.3.
Fase v0.0.2 cerrada: el usuario confirmó su funcionamiento y autorizó v0.0.3.

**Aceptación:** ambos se renderizan, caminan, saltan y cambian orientación sin deformaciones, saltos visuales indebidos ni salida de límites. No afirmar que los sprites están listos si faltan recursos.

### v0.0.3 — Combate básico (P0)

Dependencia: v0.0.2.

- [x] Implementar estados de ataque, preparación, contacto y recuperación.
- [x] Implementar puñetazo, patada, bloqueo y reacción al daño.
- [x] Definir hitbox, hurtbox y pushbox; visualizar en depuración.
- [x] Aplicar fórmulas de defensa y bloqueo del GDD, con daño base provisional.
- [x] Registrar impactos para impedir daño repetido por frame.
- [x] Probar estados incompatibles, fallos y recuperación.

Evidencia: docs/TESTS-v0.0.3.md. Reglas temporales y recursos: docs/COMBAT-v0.0.3.md.

**Aceptación:** puño Kevin → Felipe: 66 de daño, 16.5 bloqueado; puño Felipe → Kevin: 33, 8.25 bloqueado. Los golpes fuera de alcance no dañan y no se repiten por FPS. Registrar valores provisionales de alcance, ventanas activas, hitstun e interrupciones.

### v0.0.4 — Combate avanzado (P0)

Dependencia: v0.0.3.

- [x] Implementar Impacto sísmico y Bebote imparable de Kevin.
- [x] Implementar Cabeza caliente y Huracán Quaker de Felipe.
- [x] Implementar energía, recarga, consumo y disponibilidad del super.
- [x] Implementar empuje, caída, levantamiento y aturdimiento.
- [x] Sincronizar animaciones y eventos de impacto.

Evidencia: docs/TESTS-v0.0.4.md y tests/advanced-browser.html. Parámetros
provisionales y auditoría: docs/ADVANCED-v0.0.4.md. Sin sistemas de partida v0.0.5.

**Aceptación:** especial sin consumo de energía; super disponible a los 40 s activos con tasa provisional de 5/s y capacidad 200, consume la barra incluso si falla. Impacto sísmico se esquiva saltando y no empuja si se bloquea. Bebote imparable respeta distancia, detención, expulsión y aturdimiento de 1.5 s posterior al levantamiento; bloqueado no expulsa ni aturde. Huracán Quaker aplica como máximo cuatro impactos de 75 de daño base separados por 0.20 s, según su ficha. Verificar también Cabeza caliente, límites y recuperación.

### v0.0.5 — Partida completa (P0)

Dependencia: v0.0.4.

- [x] Integrar combate local de dos jugadores y HUD con vida y energía.
- [x] Implementar inicio, temporizador, KO, empate, victoria y derrota.
- [x] Implementar reinicio de partida sin estados residuales.
- [x] Probar controles simultáneos y pérdida de foco (listeners compartidos, eventos sintéticos; comprobar también cambio físico de ventana al jugar).

Evidencia: docs/TESTS-v0.0.5.md, tests/match.test.mjs y tests/match-browser.html.
Reglas de una ronda/99 s/porcentaje usadas provisionalmente según GDD, no fijadas
como diseño definitivo. Ver docs/MATCH-v0.0.5.md.

**Aceptación:** se puede completar y reiniciar una partida. Probar las reglas propuestas de una ronda de 99 s, energía inicial cero y victoria por porcentaje de vida al agotarse el tiempo; empate por igualdad o KO simultáneo. Confirmar estas propuestas antes de considerarlas definitivas.

### v0.1.0 — Primera demo jugable (P0/P1)

Dependencia: v0.0.5.

- [x] Pulir animaciones y efectos básicos, con movimiento reducido y presentación separada de simulación.
- [x] Integrar sonidos disponibles y autorizados: síntesis arcade original. No hay voces locales disponibles; requieren archivos y permisos antes de integrarlas.
- [x] Probar equilibrio mediante secuencias de teclado fuera del juego, sin alterar estadísticas. Balance humano sigue pendiente.
- [x] Medir duración, victorias, bloqueo y supers: 28 secuencias únicas, repetidas a tres tasas. Ver docs/BALANCE-v0.1.0.md.
- [x] Probar render 30/60/144 FPS y diseño real a 390/768/1280 px.
- [x] Ejecutar regresión, pruebas de estabilidad y documentar limitaciones: sin errores críticos encontrados en los casos ejecutados.
- [ ] Verificar permisos de imágenes, voces y recursos antes de cualquier publicación.

Demo local verificada: docs/DEMO-v0.1.0.md y TESTS-v0.1.0.md. Recursos/permisos en
docs/ASSET-RIGHTS.md; no se deducen autorizaciones ausentes. Sin voces, música,
publicación ni avance de versión. El riesgo de balance se informa, no se corrige
cambiando estadísticas sin autorización.

**Aceptación:** demo estable, reproducible, con dos luchadores y un escenario; pruebas documentadas, sin errores críticos conocidos. La publicación requiere autorización independiente.

## 3. Fuera del alcance de la demo

Excepción autorizada expresamente en este chat: menú inicial, pantalla de modos
y selección local sencilla con sorteo de primer turno. Implementación y pruebas
en [docs/SCREENS.md](docs/SCREENS.md); sin cambio de versión ni IA.

P2 — después de v0.1.0 y previa aprobación: menú completo, selección avanzada, IA, mandos y controles táctiles, nuevos personajes y escenarios, multijugador en línea, cuentas, ranking y campaña. No introducir agarres, finishers, combos exclusivos ni acciones no aprobadas.

## 4. Decisiones pendientes y dependencias

| Decisión | Resolver antes de / durante |
|---|---|
| Formato real y anclaje de sprites | v0.0.2 |
| Conversión de velocidad y altura a unidades lógicas | v0.0.2 |
| Alcance, ventanas activas, hitstun, interrupciones y cruce | v0.0.3 |
| Fórmulas generales de daño y velocidad de ataque | Pruebas de combate; usar daño base y tiempos de fichas provisionalmente |
| Recarga y energía inicial definitivas | v0.0.4–v0.0.5 |
| Rondas, temporizador, desempate y controles definitivos | v0.0.5 |
| Arte, audio, permisos y balance | v0.1.0 |

## 5. Seguimiento y cierre de fases

Prioridades: P0 imprescindible; P1 pulido para demo; P2 expansión posterior. Las prioridades y el orden interno de tareas son propuestas de planificación, no cambios del diseño.

Codex debe leer GDD.md y AGENTS.md, implementar solamente la fase solicitada, registrar archivos modificados, pruebas realmente ejecutadas, resultados, supuestos y bloqueos. Marcar una tarea como completada únicamente después de verificar su criterio de aceptación. No avanzar de fase sin autorización.

| Versión | Estado | Evidencia |
|---|---|---|
| v0.0.1 | Cerrada y aceptada | 5/5 pruebas; navegador; pruebas manuales confirmadas por el usuario en este chat. |
| v0.0.2 | Cerrada y aceptada | 11/11 pruebas y confirmación del usuario en este chat. |
| v0.0.3 | Cerrada y aceptada | 21/21 pruebas y confirmación del usuario en este chat. |
| v0.0.4 | Cerrada y aceptada | 34/34 pruebas y confirmación del usuario en este chat. |
| v0.0.5 | Cerrada y aceptada | 44/44 pruebas y confirmación del usuario en este chat. |
| v0.1.0 | Demo local implementada y verificada; revisión del usuario pendiente | 52/52 pruebas, 84 partidas guionizadas, navegador/audio/diseño aprobados; docs/TESTS-v0.1.0.md. Permisos de publicación y voces pendientes. |

### Registro de entrega (duplicar por fase)

- Versión y fecha:
- Tareas completadas:
- Archivos modificados:
- Pruebas y resultados:
- Decisiones provisionales / bloqueos:
- Aceptación del usuario:
- Próxima tarea autorizada:

## 6. Próxima acción

Revisión local del usuario de las nuevas pantallas y de v0.1.0, especialmente
audio, ritmo visual y balance.
No publicar ni avanzar de versión sin nueva autorización. Los permisos pendientes
no se consideran resueltos por esta entrega.

### Ampliación autorizada — Pantallas locales (6 de diciembre de 2026)

- [x] Inicio con título THEO KOMBAT y botón Jugar.
- [x] Modos: Solo pendiente/deshabilitado y Dos jugadores disponible.
- [x] Selección de Kevin/Felipe por turnos, sorteando primero P1 o P2.
- [x] Integración de personajes intercambiados, HUD, audio y revancha.
- [x] Volver a modos limpia la sesión; entrar de nuevo reinicia elecciones y sorteo.
- [x] Verificar 57 pruebas Node, flujo en Brave y diseño a 390/768/1280 px.
- [x] Ajuste de pelea solicitado: quitar encabezado, compactar HUD y mostrar
  arena completa junto con vida/energía; verificación visual y a 390/768/1280 px.
- [x] Ampliar después la arena aprovechando más altura y ancho, con HUD de
  unos 78 px; arena y barras verificadas juntas sin desplazamiento. Ver docs/SCREENS.md.
- [x] Ajuste posterior a todo el ancho: altura adaptable, sprites proporcionales
  y HUD visible; comprobado en navegador y a 390/768/1280 px.
- [x] Pantalla completa confirmada por el usuario en este chat antes de autorizar
  el modo solo. La prueba automatizada de rechazo/fallback se conserva como evidencia independiente.
- [x] Corregir el botón para ampliar toda la ventana incluso si se rechaza el
  modo nativo; HUD y pelea visibles, salida por botón/Esc/modos. 63 pruebas Node.

### Ampliación autorizada — Jugar solo contra la computadora

- [x] Activar Jugar solo y selección de personaje humano/P1; rival restante automático.
- [x] CPU con entradas normales, movimiento, bloqueo, salto, puño, patada, especial y super.
- [x] Dificultad única provisional; decisiones a intervalos de simulación, sin leer teclado.
- [x] Aislar controles P2 en solo; conservar dos jugadores, pausa y revancha.
- [x] Verificar CPU con ambos personajes, daño real, final de ronda y 30/60/144 FPS.
- [x] Regresión Node: 70/70 pruebas. Evidencia: docs/SOLO.md.
- [x] Navegador: KO real de CPU, revancha, vista ampliada y regreso a modos;
  selección con ambos personajes y cambio solo/versus a 390/768/1280 px.

Sin publicación ni cambio de versión. Ajuste de dificultad y aceptación del modo
solo por el usuario pendientes; no se alteran estadísticas ni daños.

Evidencia y supuestos: docs/SCREENS.md. Pendiente aceptación del usuario;
sin modo solo, nueva versión ni publicación.

### Entrega v0.0.1 — 6 de diciembre de 2026

- Archivos: index.html, css/styles.css, data/settings.js, js/{main,game,controls,assets,renderer}.js,
  assets/stages/technical-stage.svg, tools/serve.mjs, tests/base.test.mjs, package.json,
  README.md, docs/RESOURCES.md, docs/TESTS-v0.0.1.md y este ROADMAP.
- Resultados: 5 pruebas aprobadas; navegador Brave por HTTP sin errores/advertencias
  de consola; Canvas e imagen visibles, F/J registrados. git diff --check sin errores.
- Provisionales: escenario y marcadores técnicos, recuperación máxima 0.25 s,
  botón explícito de reanudación. Sin personajes, física ni combate.
- Fuentes: fichas, brief e inventario remoto revisados; PNG no descargados ni auditados.
- Pendientes: resueltos por las pruebas manuales confirmadas por el usuario.
- Aceptación del usuario: confirmada en este chat; v0.0.2 autorizada expresamente.

### Entrega v0.0.2 — 6 de diciembre de 2026

- Datos: data/characters.js y data/sprites.js. Lógica: js/fighter.js, physics.js,
  animations.js; integración en main.js y renderer.js. Interfaz: index.html.
- Verificación: tests/characters.test.mjs, tools/audit-sprites.ps1, informe
  docs/TESTS-v0.0.2.md y auditoría docs/SPRITES-v0.0.2.md.
- Resultados: 11/11 pruebas; imágenes 7/7, ambos saltos y desplazamientos,
  separación y orientación comprobados; consola sin errores/advertencias en Brave.
- Originales: 26 PNG aportados por el usuario en assets/stages/{kevin,felipe};
  no modificados ni movidos. 6 hojas auditadas visualmente e integradas.
- Provisionales: conversión de estadísticas, tiempos de animación, escala por hoja,
  pushboxes y cruce aéreo descritos en la auditoría; sin cambio de estadísticas.
- Aceptación del usuario de v0.0.2: confirmada en este chat; v0.0.3 autorizada.

### Entrega v0.0.3 — 6 de diciembre de 2026

- Estados de puño, patada y bloqueo por fases, reacción al daño, hitbox, hurtbox,
  pushbox, registro por ejecución/objetivo y diagnóstico de vida/último impacto.
- Datos: data/combat.js, sprites.js y margen visual en characters.js. Lógica:
  js/combat.js, fighter.js, physics.js, animations.js, renderer.js y main.js.
- Interfaz: index.html; versión en package.json; tests/combat.test.mjs y ajuste
  de referencia temporal en tests/characters.test.mjs. Auditoría: tools/audit-sprites.ps1.
- Documentación: README.md, docs/COMBAT-v0.0.3.md, TESTS-v0.0.3.md y este ROADMAP;
  cierre histórico añadido a TESTS-v0.0.2.md.
- Resultado: 21/21 pruebas aprobadas; consola sin errores/advertencias, 15/15 imágenes,
  daños 66, 33 y patada 90.75 y bloqueo activo observados en Brave.
- Alcances, ventanas activas, interrupciones, intercambio simultáneo y bloqueo no
  direccional siguen provisionales, documentados para revisión; originales intactos.
- Aceptación del usuario de v0.0.3: confirmada en este chat; v0.0.4 autorizada.

### Entrega v0.0.4 — 6 de diciembre de 2026

- Cuatro habilidades, energía 5/s (200 a 40 s), consumo al activar, movimiento
  limitado, empuje, caída, levantamiento y stun posterior de 1.5 s no acumulable.
- Actualizados data/combat.js, data/sprites.js, js/fighter.js, combat.js, physics.js,
  animations.js, renderer.js y main.js; index.html y package.json.
- Pruebas nuevas: tests/advanced.test.mjs, advanced-browser.html y advanced-browser.js;
  auditoría ampliada en tools/audit-sprites.ps1.
- Resultados: 34/34 pruebas Node; página reproducible en Brave «APROBADO» con 23
  imágenes y cuatro habilidades; capturas de onda, caída, stun y giro, consola limpia.
- Originales intactos; ocho hojas adicionales integradas, selección de poses de caída
  para evitar superposición/ruido de otras regiones. 22 hojas auditadas en total;
  victoria y derrota siguen pendientes.
- Parámetros provisionales y límites en docs/ADVANCED-v0.0.4.md; resultados en
  docs/TESTS-v0.0.4.md; README y cierre histórico de v0.0.3 actualizados.
- Aceptación del usuario de v0.0.4: confirmada en este chat; v0.0.5 autorizada.

### Entrega v0.0.5 — 6 de diciembre de 2026

- Cuenta 3/2/1, una ronda de 99 s, HUD vida/energía, aviso de super listo, KO,
  empate, resultado por porcentaje, poses de victoria/derrota y revancha limpia.
- Nuevos data/match.js, js/match.js, session.js y ui.js; main.js coordina carga y un
  solo RAF. Cambios en index.html, css/styles.css, animations.js, renderer.js,
  data/sprites.js, package.json y tools/audit-sprites.ps1.
- Verificación: tests/match.test.mjs, match-browser.html y match-browser.js;
  44/44 pruebas incluidas regresiones. Brave: 27/27 imágenes, inicio, HUD,
  controles, pausa, KO, resultado y revancha; consola limpia.
- Cuatro hojas finales auditadas sin modificar originales. Resultado usa última
  pose estática; no continúa la simulación después de terminar.
- Documentación: README.md, docs/MATCH-v0.0.5.md, TESTS-v0.0.5.md y cierre histórico
  de v0.0.4. Reglas de ronda y tiempos siguen provisionales para revisión creativa.
- Aceptación del usuario de v0.0.5: confirmada en este chat; v0.1.0 autorizada solo localmente.

### Entrega v0.1.0 — 6 de diciembre de 2026

- Presentación: chispas, bloqueo, daño, polvo, estelas, estrellas y secuencias de
  resultado sin avanzar combate. Silencio y movimiento reducido; diagnóstico plegable.
- Audio procedural propio, habilitado con gesto, sin voces ni recursos externos.
- Métricas locales por pasos y eventos consumidos una vez; colas limitadas y limpias
  en pausa/revancha. Sin envío de datos ni IA dentro de la partida.
- Nuevos js/audio.js, effects.js, tools/balance.mjs, tests/demo.test.mjs,
  demo-browser.html y demo-browser.js. Cambios en match.js, session.js, main.js,
  animations.js, renderer.js, index.html, css/styles.css y package.json.
- Resultados: 52/52 pruebas; 100 revanchas; 28 partidas guionizadas idénticas a
  30/60/144 FPS; audio nativo running; 390/768/1280 px sin desbordamiento.
- Balance observado: 24 victorias Kevin / 4 Felipe, duración media 31.098 s;
  prueba no humana. Estadísticas, daños y reglas de combate permanecen intactos.
- Documentación: docs/DEMO-v0.1.0.md, TESTS-v0.1.0.md, BALANCE-v0.1.0.md,
  ASSET-RIGHTS.md, README y cierre histórico de v0.0.5.
- Pendientes: revisión del usuario, voces no aportadas, balance humano y permisos
  de publicación. No se publicó ni inició una versión posterior.
