# Jugar solo contra la computadora — 6 de diciembre de 2026

Ampliación autorizada expresamente por el usuario después de confirmar que la
pantalla completa funcionaba. No se publica ni se cambia el número de versión.

## Flujo y comportamiento

Jugar → Jugar solo → elegir Kevin o Felipe → cuenta 3/2/1 → partida existente.
El humano siempre es P1, con A/D/W/F/G/S/R/T; CPU usa al otro personaje.
Se identifican como «Tú · P1» y «CPU» en HUD y arena. Las teclas P2 se ignoran
para el rival en este modo. Dos jugadores conserva sus controles y sorteo.
Revancha conserva modo y personajes. Volver a modos detiene la CPU y limpia
sesión, energía, tiempo, entradas y efectos; pausa/reanudación limpian su plan.

Una dificultad inicial, aún por ajustar con partidas humanas. data/ai.js define
intervalo base 0.22 s, variación hasta 0.10 s, probabilidad de bloqueo 45%, salto
ocasional 6% al acercarse desde lejos y uso de super con barra completa 55% por
decisión elegible. Hay vacilaciones ofensivas del 15%. No son tasas garantizadas
por partida ni un tiempo mínimo de reacción ante cada ataque.

js/ai.js observa estados visibles, distancia y energía propia para generar las
mismas acciones que el teclado; no modifica combatientes ni consulta entradas
del humano. Solo decide en combate activo, usando pasos fijos. Se acerca,
puede saltar, alterna ataques dentro de alcance, bloquea ante ataques observados
y solicita super con 200 de energía. El Fighter existente valida estados,
coste, preparación y recuperación; la CPU no tiene invulnerabilidad ni bonos.
Especial terrestre respeta la altura del rival. No se añaden combos ni ataques.

Un generador con semilla permite repetir pruebas; cada Session recibe una semilla
aleatoria local y la revancha reinicia esa secuencia. No hay conexión externa,
aprendizaje, servicios de IA ni dependencias. Datos y reglas de fichas intactos.

Ampliación posterior de combos: la CPU puede intentar la siguiente transición
de su ruta en sus decisiones habituales (60% por oportunidad válida). Respeta
la misma ventana y coste que el jugador; no tiene confirmación instantánea ni
garantía de completar rutas. Ante un defensor protegido deja de atacar y puede
retirarse. Ver COMBOS.md; no se añaden dificultades nuevas.

## Pruebas

```sh
node --test --test-reporter=dot tests/*.test.mjs
```

70/70 aprobadas, incluidas siete nuevas en tests/ai.test.mjs:

- Cuenta y reacción inicial sin órdenes; decidir no modifica la partida.
- Entradas de puño, patada, especial, bloqueo, salto y super; pulsación única.
- Sin super antes de carga ni órdenes de ataque durante estados incompatibles.
- CPU Kevin y CPU Felipe persiguen, dañan y vencen a un humano inmóvil; resultado
  detiene la simulación. Esto no demuestra equilibrio contra jugadores humanos.
- P2 no controla a CPU; teclado P2 sí funciona en dos jugadores.
- Pausa y revancha limpian CPU; cambiar a versus elimina control automático.
- Simulación idéntica a 30/60/144 FPS con la misma semilla, durante 30 segundos.

Brave por HTTP local: Jugar solo disponible, elección de Felipe inicia directamente
con «Tú · P1 · Felipe» y «CPU · Kevin», cuenta y recursos visibles; consola limpia.
CPU Kevin terminó por KO contra Felipe inmóvil: humano 0/1000, CPU 1500/1500,
85 s restantes. Revancha restauró modo solo, personajes, vida, energía cero y
99 s. Vista ampliada y regreso a modos comprobados; consola sin errores ni
advertencias. Este caso contra un humano inmóvil no mide dificultad real.

tests/demo-browser.html aprobado a 390/768/1280 px: selección de Kevin y de
Felipe en solo, rival restante correcto, inicio con una elección, cambio posterior
a dos jugadores con sorteo y HUD P2 restaurados; ancho, HUD, arena y vista
ampliada sin desbordamiento. Estas pruebas reutilizan la página y su JS reales.

Archivos: data/ai.js, js/ai.js, session.js, screens.js, main.js, ui.js y renderer.js;
index.html, tests/ai.test.mjs y demo-browser.js; GDD, ROADMAP y README.

Pendiente revisión del usuario de dificultad y sensación de combate. No se
considera aceptación automática del modo solo ni se autoriza otra expansión.
