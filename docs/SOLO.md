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

Una dificultad inicial, aún por ajustar con partidas humanas. `data/ai.js` define
un intervalo habitual de 0.22–0.32 s para Kevin y 0.198–0.288 s para Felipe, bloqueo del 45%, salto
del 6% al acercarse desde lejos y uso de super del 55% por decisión elegible.
Hay vacilaciones ofensivas del 15%. Estas probabilidades dependen de la situación.

js/ai.js observa estados visibles, distancia y energía propia para generar las
mismas acciones que el teclado; no modifica combatientes ni consulta entradas
del humano. Solo decide en combate activo, usando pasos fijos. Se acerca,
puede saltar, alterna ataques dentro de alcance, bloquea ante ataques observados
y solicita super con su medidor independiente lleno (200). El especial y el
rechazo se pagan con energía normal. Al iniciar guardia pulsa y sostiene bloqueo,
así que puede conseguir un bloqueo perfecto con la misma ventana que P1.
El luchador valida estados, coste, preparación y recuperación. La CPU no tiene
invulnerabilidad ni bonos. El especial terrestre respeta la altura del rival.

Al observar tres preparaciones consecutivas del mismo ataque, con menos de
1.5 s entre ellas, la CPU acelera sus siguientes decisiones a 0.10–0.15 s
para Kevin y 0.09–0.135 s para Felipe. El [ajuste de balance](BALANCE-KEVIN-FELIPE.md)
también se aplica a la espera inicial de Felipe.
Intenta bloquear el 80% de las amenazas cercanas y usar rechazo el 85% de las
oportunidades si llega y tiene fondos. Aprovecha el alcance de sus ataques
para responder sin seguir acercándose. Puede lanzar un especial rápido durante
la recuperación del rival. Un ataque distinto, una pausa o 1.5 s sin una
preparación nueva borran el patrón. Todos estos ajustes son provisionales.

Cada revancha sortea otra semilla local. En pruebas, pasar una semilla explícita
a `new ComputerPlayer(42)` permite reproducir la secuencia al reiniciar.
La memoria de la CPU se limita a la ronda, sin servicios externos.

Ampliación posterior de combos: la CPU puede intentar la siguiente transición
de su ruta en sus decisiones habituales (60% por oportunidad válida). Cuando
hay varias continuaciones válidas, elige entre ellas con igual probabilidad.
Así Kevin puede enlazar su primer puño con otro puño o con una patada. Respeta
la misma ventana y coste que el jugador; no tiene confirmación instantánea ni
garantía de completar rutas. Ante un defensor protegido deja de atacar y puede
retirarse. Ver COMBOS.md; no se añaden dificultades nuevas.

## Pruebas

```sh
node --test --test-reporter=dot tests/*.test.mjs
```

Ejecutar `node --test tests/ai.test.mjs` para comprobar la CPU y sus intervalos.

La regresión de presión simula P1 inmóvil con un puño cada 15 pasos de combate
(4 pulsaciones/s), con 40 semillas por personaje calculadas mediante
`Math.imul(i, 0x9e3779b9) >>> 0` para `i` de 1 a 40. Antes de la adaptación y el
cambio de medidor, P1 ganó las 40 rondas con cada personaje. Con ambos cambios, antes del ajuste de vida,
P1 ganó 17 de 40 con Kevin y 0 de 40 con Felipe. Estos resultados describen
una estrategia fija. La diferencia entre personajes merece pruebas humanas.

Las pruebas también cubren lo siguiente.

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
