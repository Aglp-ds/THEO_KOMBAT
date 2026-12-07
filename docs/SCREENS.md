# Pantallas locales — 6 de diciembre de 2026

Ampliación solicitada expresamente por el usuario sobre la demo local v0.1.0.
No se publica ni se cambia de versión.

Flujo: **Inicio → Jugar → Modos → Dos jugadores → Selección → Partida**.
Solo se muestra como «Próximamente», deshabilitado y sin IA.

Cada entrada a selección sortea con Math.random si el primer turno es P1 o P2.
Ambos pueden elegir Kevin o Felipe con sus PNG originales. Supuesto de esta
entrega: cada personaje puede elegirse una vez; la segunda elección inicia la
cuenta de la partida existente. El sorteo permite repeticiones entre selecciones;
no alterna obligatoriamente. No se modificaron estadísticas ni reglas de combate.

P1 mantiene A/D/W/F/G/S/R/T y P2 las flechas/J/K/U/I. HUD y audio siguen la
identidad elegida. La revancha conserva personajes; volver a modos limpia
reloj, entradas, combatientes, eventos y efectos. No avanza combate en menús.

Archivos: index.html, css/styles.css, js/screens.js, main.js, match.js, session.js,
ui.js, audio.js; tests/screens.test.mjs, demo-browser.js y match-browser.js;
README.md, GDD.md y ROADMAP.md.

## Pruebas ejecutadas

```sh
node --test --test-reporter=dot tests/base.test.mjs tests/characters.test.mjs tests/combat.test.mjs tests/advanced.test.mjs tests/match.test.mjs tests/demo.test.mjs tests/screens.test.mjs
```

Resultado: **57/57 aprobadas**. Las cinco nuevas pruebas cubren ambos resultados
del sorteo con generadores controlados, turnos, elecciones inválidas/duplicadas,
reinicio de selección, validación previa a mutar la partida, personajes
intercambiados, revancha, limpieza de sesión y daño/audio según identidad.

Brave, por HTTP local:

- Inicio y botón Jugar visibles; Solo deshabilitado; Dos jugadores abre selección.
- Observados sorteos empezando por P1 y por P2 en entradas distintas.
- P1 eligió Felipe; su tarjeta se deshabilitó y pasó el turno a P2.
- P2 eligió Kevin; empezó cuenta en 3 con HUD Felipe 1000/P1 y Kevin 1500/P2.
- Volver a modos y entrar de nuevo mostró ambas elecciones vacías y nuevo sorteo.
- Regreso completo hasta inicio verificado.
- tests/demo-browser.html: aprobado; 27 imágenes, efectos sin mutar simulación,
  inicio/modos/selección y partida sin desbordamiento horizontal a 390/768/1280 px;
  Canvas de partida 16:9 en los tres tamaños.
- tests/match-browser.html: aprobado; inicio, HUD, dos jugadores, pausa, KO,
  revancha limpia y victoria por porcentaje de vida.
- Sin errores ni advertencias de consola en la app y ambas páginas de pruebas.

Los controles físicos y sensaciones de juego del nuevo flujo quedan para revisión
del usuario. Las pruebas anteriores aceptadas no equivalen a aceptar estas pantallas.

## Ajuste de la pantalla de pelea

Solicitud posterior: quitar título y reducir las estadísticas para verlas durante
la pelea. Se eliminó el encabezado de la partida, se compactaron nombres,
barras de vida/energía y reloj, y se movieron botones/opciones debajo de la arena.
El bloque HUD + Canvas conserva 16:9 y limita su ancho según la altura disponible.
Al cambiar de pantalla se vuelve al inicio del panel para evitar scroll residual
procedente de la selección.

Verificado visualmente en Brave a 1360 × 549: HUD entre y=0 y 105; arena entre
y=106 y 509.875, ambos completos sin desplazarse. Consola sin errores/advertencias.
La página demo-browser comprueba además HUD y arena dentro de una ventana de
600 px de alto a 390/768/1280 px de ancho: aprobado. npm test: 57/57 aprobadas;
git diff --check sin errores. Solo interfaz; sin cambio de versión.

### Arena ampliada

Segundo ajuste solicitado: aprovechar más espacio manteniendo vida y energía
arriba. Se redujeron márgenes exteriores y el HUD pasó de unos 105 a 78 px,
con valores junto a cada barra. La arena utiliza la altura restante y puede
superar el anterior máximo de ancho del contenedor, conservando 16:9.

Brave a 1360 × 549: arena de 817.55 × 459.86 px (antes 718 × 403.88),
aproximadamente 30% más superficie. HUD en y=0–78 y arena en y=79–538.86:
ambos completos sin desplazamiento. Regresión de diseño aprobada a
390/768/1280 px, con comprobación de HUD y arena juntos dentro de 600 px de
alto; consola de pruebas sin errores/advertencias. Cambio exclusivo de CSS.

### Ancho completo y control de pantalla completa

Solicitud posterior con captura: quitar márgenes laterales y aprovechar todo el
ancho. Este ajuste sustituye el límite por altura de la entrega anterior:
contenedor al 100%, altura de arena limitada al espacio disponible y HUD sticky
arriba. La relación de presentación del escenario ahora depende de la ventana;
la simulación conserva 1280 × 720. ResizeObserver calcula la compensación de
dibujo para que sprites, sombras y textos conserven sus proporciones. Originales,
estadísticas, física y daño permanecen intactos.

Verificación Brave a 1360 × 549: arena visible de 1343 × 461 px, hasta y=540,
HUD y=0–78; sin recortar suelo ni personajes. Consola sin errores/advertencias.
demo-browser.html aprobado a 390/768/1280 px: ancho completo, HUD y arena dentro
de la ventana, sin desbordamiento horizontal. Las expectativas anteriores de
16:9 en CSS se reemplazaron por estas comprobaciones. 57/57 pruebas Node aprobadas.

Botón ⛶ junto al reloj con Fullscreen API nativa, estado accesible, salida por
botón/Esc y salida al volver a modos; deshabilitado si no hay soporte. En pantalla
completa se incluyen HUD, arena y controles de partida, ocultando diagnóstico,
preferencias y notas. Los rechazos se muestran sin interrumpir el juego.
La automatización de Brave rechazó la activación: se verificó el mensaje de
error y la continuidad de la sesión. Entrada/salida real por clic del usuario
pendiente de confirmar; no se registra como prueba aprobada de pantalla completa.

Archivos adicionales de este ajuste: js/main.js y renderer.js, index.html,
css/styles.css y tests/demo-browser.js. Sin publicación ni cambio de versión.

### Corrección del botón de pantalla completa

El rechazo nativo antes dejaba el botón sin efecto. Ahora js/fullscreen.js activa
primero una vista fija que ocupa toda la ventana y solicita pantalla completa
al documento con navigationUI:hide. Si el navegador rechaza (Brave de pruebas:
«not granted»), conserva la vista ampliada y explica que sus barras permanecen.
No se afirma que el modo nativo haya sido aceptado en esta prueba.

El HUD no se reduce ni se recorta al ampliar. CSS grid/flex distribuye la altura
real entre HUD, arena y acciones, sin reservar un número fijo de píxeles para
los controles. Salida por botón, Esc y volver a modos; fullscreenchange restaura
estado si el navegador sale del modo nativo. Solicitudes repetidas se bloquean
mientras hay otra pendiente. Sin soporte nativo, la vista ampliada sigue disponible.

Verificado en Brave: panel completo 1360 × 605, HUD y=0–78, arena y=79–557;
suelo y personajes completos, controles visibles. Entrada/salida por botón,
Esc y regreso a modos aprobados; consola sin errores/advertencias.
Pruebas Node: 63/63, incluidas seis nuevas de solicitud/salida nativa simulada,
rechazo con recuperación, ausencia de soporte, salida externa/regreso y doble clic.
Se comprueba también Esc mientras la solicitud está pendiente, para impedir
entradas o mensajes tardíos. Diseño ampliado y Esc aprobados a 390/768/1280 px.
La aceptación nativa real de ocultar barras sigue pendiente según permisos del navegador.
