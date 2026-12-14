# THEO KOMBAT

[Balance actual de Kevin y Felipe · valores, decisiones y 600 duelos](docs/BALANCE-KEVIN-FELIPE.md)

[Cambios, decisiones y pruebas del combate · 14 de diciembre de 2026](docs/CAMBIOS-COMBATE-2026-12-14.md)

v0.1.0 — Primera demo jugable local, en HTML, CSS, JavaScript con módulos ES y Canvas 2D.
Kevin y Felipe pueden caminar, saltar, atacar, bloquear y usar especiales y supers.
El ajuste local de presión añade empuje por impacto y bloqueo, retroceso del
atacante ante la pared y tiempos de reacción por movimiento. [Reglas y límites](docs/PRESION-COMBATE.md).
v0.0.1–v0.0.5 cerradas por el usuario. Dos jugadores, HUD, temporizador, KO,
resultado, revancha, efectos visuales y sonido arcade original. No publicada.

## Ejecutar

Desde la raíz del repositorio, con Node.js 22 o posterior:

```sh
node tools/serve.mjs
```

Abrir <http://127.0.0.1:8000>. Detener con Ctrl+C. No se necesita instalar paquetes.
Alternativa con Python 3 disponible: `python -m http.server 8000 --bind 127.0.0.1`.
Usar HTTP, no `file://`. Node y Python son herramientas locales, no dependencias del juego.

## Diagnóstico y controles

Canvas lógico 1280 × 720 con presentación adaptada al ancho y alto disponibles.
La pantalla de pelea omite el título grande: vida, energía y reloj forman un HUD
compacto encima de la arena. La arena ocupa todo el ancho disponible y ajusta
su altura para caber junto al HUD; sprites y textos conservan sus proporciones.
En vista ampliada vertical, la arena se centra con bandas arriba y abajo para
mantener visibles ambos extremos. Al volver al menú se detiene el dibujo de la partida.
El botón ⛶ sobre el reloj amplía la pelea a toda la ventana y solicita pantalla
completa nativa. Si el navegador la rechaza, la vista ampliada sigue funcionando
con sus barras visibles. Esc o el mismo botón permiten salir; volver a modos
restaura la vista. HUD, arena y controles se distribuyen sin recortar la pelea.
Botones y opciones quedan debajo. El diagnóstico muestra FPS de renderizado,
pasos de simulación y carga de 27 imágenes (escenario y 26 hojas).
Los paneles muestran estado, vida, energía, «SUPER LISTO», último daño y coordenadas.
«Ver colisiones» muestra hitbox roja (solo activa), hurtbox verde y pushbox amarilla.
Personajes, distancias y colisiones comparten una cámara proporcional para evitar
golpes visualmente largos al ampliar la ventana. [Corrección de alcance](docs/ALCANCE.md).

| Acción | P1 | P2 |
|---|---|---|
| Izquierda / derecha | A / D | ← / → |
| Salto | W | ↑ |
| Puño / patada | F / G | J / K |
| Bloqueo | S | ↓ |
| Especial / super | R / T | U / I |
| Impulso / retirada | A,A o D,D | ←,← o →,→ |
| Bloqueo perfecto | S justo antes del golpe | ↓ justo antes del golpe |

Pulsa y suelta dos veces la misma dirección en 0.25 s para avanzar o retroceder
rápidamente. Sigues vulnerable. Al iniciar la guardia, mantén la tecla hasta el
impacto. Durante los primeros 0.10 s puedes anular un golpe y obtener +8 de energía.
Ambas técnicas tienen recargas independientes de 0.50 s.

A/D y ←/→ permiten caminar; W y ↑ saltan por pulsación. Kevin es más lento y
salta menos alto que Felipe. Acercarse para golpear. Puño y patada por pulsación;
bloqueo sostenido. No hay ataques aéreos. Solo se permite cancelar recuperación
dentro de las rutas de combo indicadas abajo y después de un impacto sin bloqueo.
La repetición automática no genera ataques o saltos nuevos.
El especial de Kevin es Impacto sísmico y su super Bebote imparable;
los de Felipe son Cabeza caliente y Huracán Quaker. Las teclas corresponden al
jugador, independientemente del personaje elegido.
La barra azul paga el especial (25) y el rechazo (15). La dorada es exclusiva
del super y se vacía al activarlo con 200, incluso si falla. Ambas ganan 1/s.
La dorada suma 6 por conectar, 2 contra guardia, 5 al recibir daño directo
y 4 al bloquear. En la azul, puño directo +3,
patada directa +5, básico contra guardia +1, bloquear +3 y recibir daño directo +2.
Especial y super no recargan la azul del atacante. Una recompensa por ejecución/objetivo,
incluso en supers multigolpe. El HUD indica cuándo hay energía para especial o super.
Completar un combo con finalizador conectado y derribo añade +10 una sola vez.
Solo la recarga pasiva tarda 200 s; hay que participar para cargar el super durante
una ronda de 99 s. [Reglas actuales y excepciones](docs/ENERGIA.md).
Saltar o salir de trayectoria permite esquivar; bloqueo reduce daño y evita
expulsión/aturdimiento del super, con empuje normal según el ajuste de presión.
No hay invulnerabilidad del super.

Combos provisionales (pulsa y suelta cada tecla; no basta mantenerla):

| Combo | P1 | P2 |
|---|---|---|
| Rápido, ambos | F → F → G | J → J → K |
| De alcance, ambos | G → F → G | K → J → K |
| Defensivo, ambos | bloquear con S → G | bloquear con ↓ → K |
| Kevin exclusivo | F → G → R | J → K → U |
| Felipe exclusivo | F → F → G → R | J → J → K → U |

La siguiente pulsación puede anticiparse tras conectar el golpe, durante su fase
activa; se ejecuta al comenzar la recuperación. También puede pulsarse durante
los primeros 0.25 s de recuperación. El HUD muestra «COMBO» y la tecla válida
desde el impacto confirmado. La patada defensiva se habilita durante 0.25 s
tras bloquear, cuesta 15 y muestra «RECHAZO»; no genera energía ni bonus.
En Felipe, F → F → G termina como rápido si no se pulsa R a tiempo; si se pulsa
R con 25 de energía, continúa el exclusivo y solo este finalizador derriba.
Especial requiere 25 antes de activarse, sin anticipar el bonus. Fallo, guardia, interrupción,
secuencia incorrecta o ventana expirada cortan la cadena. El finalizador expulsa
y derriba; hay protección hasta recuperar control y durante 0.20 s adicionales.
En esquina, el empuje sobrante retrocede al atacante. [Reglas y pruebas](docs/COMBOS.md).
Pérdida de foco o pestaña oculta: limpiar entrada y pausar; volver y pulsar
«Reanudar partida». El reloj descarta el tiempo de pausa.

«Sonido» permite silenciar los efectos sintetizados; se activan al iniciar o
reanudar mediante un gesto. «Reducir movimiento» desactiva estelas/partículas móviles
y muestra poses finales estáticas; respeta inicialmente la preferencia del sistema.
Sin voces ni música: no había archivos autorizados disponibles. Diagnóstico técnico
queda plegado, con colisiones y estados accesibles al desplegarlo.

El menú inicial muestra THEO KOMBAT y «Jugar». «Jugar solo» permite elegir tu
personaje como P1 y asigna al otro a la computadora. Usa A/D, W, F/G, S y R/T;
el teclado de P2 no controla a la CPU. Dificultad única inicial, con decisiones
cada 0.22–0.32 s para Kevin y 0.198–0.288 s para Felipe. Si detecta tres ataques repetidos, reacciona más rápido y
busca contraatacar desde su alcance. La revancha varía sus decisiones y conserva
el modo y los personajes. [Reglas y pruebas de CPU](docs/SOLO.md).

En «Dos jugadores» se sortea quién elige
primero (P1 o P2); después el otro jugador elige al luchador restante, sin duplicados.
Al terminar ambas elecciones empieza la cuenta 3/2/1, vida completa,
energía cero y 99 segundos de combate. KO termina la ronda; si se acaba el tiempo,
gana el mayor porcentaje de vida. Igualdad o KO simultáneo: empate. La simulación
se detiene al mostrar resultado. «Revancha» restaura todos los estados y reinicia
la cuenta sin recargar la página. Son reglas provisionales del GDD para esta versión.
«Cambiar personajes / volver» limpia el combate y regresa a modos. Cada nueva
selección vuelve a sortear el primer turno. [Detalle y pruebas](docs/SCREENS.md).

## Pruebas

```sh
node --test tests/*.test.mjs
node tools/duels.mjs
node tools/duels.mjs --balance
```

El segundo comando simula 100 rondas entre CPU. El tercero reproduce la muestra
de balance de 600 rondas. Ambos usan semillas fijas y los dos órdenes de selección.
Se cuentan supers, bloqueos perfectos y victorias sin pausas visuales.
También puedes usar `npm test` sin instalar paquetes. La suite cubre el intercambio
simultáneo del super de Kevin con el puño de Felipe en ambos órdenes de selección,
las entradas inválidas de combo, las rutas de CPU, los atajos del navegador y el
gasto del especial en el paso 1500 de recarga pasiva. El HUD muestra décimas
de energía disponibles sin adelantar la siguiente décima.

Con el servidor iniciado, comprueba que cada página indique «APROBADO».
Verifica la recarga, los costes y el reinicio en
<http://127.0.0.1:8000/tests/energy-browser.html>. Inspección visual de alcance en
<http://127.0.0.1:8000/tests/reach-browser.html> (ocho casos con cajas visibles).
Combos, energía y protección: <http://127.0.0.1:8000/tests/combos-browser.html>.
Resultados históricos en [docs/TESTS-v0.1.0.md](docs/TESTS-v0.1.0.md). Con el servidor iniciado, abrir
<http://127.0.0.1:8000/tests/demo-browser.html> para efectos, audio y diseño real
a 390/768/1280 px. Para comprobar la cámara, abre una partida a 390 × 844,
pulsa ⛶ y verifica que ambos luchadores y el HUD se vean completos. Si el
navegador deniega la pantalla completa nativa, la vista ampliada sigue disponible.
Regresión de partida:
<http://127.0.0.1:8000/tests/match-browser.html> para comprobar HUD, inicio, pausa,
KO, resultado y revancha con la misma lógica y DOM de la partida.
Pruebas anteriores de habilidades:
<http://127.0.0.1:8000/tests/advanced-browser.html> para pruebas y capturas reproducibles
con la simulación acelerada solo en esa página, sin alterar el juego principal.
Balance reproducible: `node tools/balance.mjs`. Las 28 secuencias se repiten iguales
a 30/60/144 FPS. [Mediciones](docs/BALANCE-v0.1.0.md): Kevin gana 24/28 y Felipe 4/28;
son guiones fijos distintos de los duelos entre CPU. Falta validar el equilibrio con jugadores.
Historial de combate básico: [docs/TESTS-v0.0.3.md](docs/TESTS-v0.0.3.md). Personajes:
[docs/TESTS-v0.0.2.md](docs/TESTS-v0.0.2.md). Historial de la base técnica:
[docs/TESTS-v0.0.1.md](docs/TESTS-v0.0.1.md).

## Archivos

`js/main.js`: arranque y coordinación; `game.js`: reloj fijo; `controls.js`: entradas;
`screens.js`: pantallas y selección por turnos;
`assets.js`: carga y errores; `renderer.js`: dibujo; `data/settings.js`: configuración.
`fighter.js`, `physics.js` y `animations.js`: locomoción y poses; `data/characters.js`:
estadísticas de fichas y conversiones temporales; `data/sprites.js`: manifiestos medidos.
`js/combat.js`: colisiones y daño; `data/combat.js`: movimientos, tiempos y geometría.
`js/match.js`: ronda y resultado; `session.js`: entradas/reloj/ciclo de partida;
`ui.js`: HUD y botones; `data/match.js`: reglas provisionales de la ronda.
`effects.js` y `audio.js`: presentación independiente; `tools/balance.mjs` solo
se ejecuta fuera del juego. Las métricas son locales, en memoria, sin telemetría.
`assets/stages/technical-stage.svg` es un recurso técnico propio y provisional.
El reloj limita recuperación a 0.25 s (15 pasos); no intenta recuperar pausas largas.
La reanudación es explícita para evitar acciones involuntarias.

Se revisaron GDD, AGENTS, ROADMAP, ambos README, fichas y brief de Drive.
El [inventario de recursos](docs/RESOURCES.md) distingue lo remoto de lo local.
Los 26 PNG aportados por el usuario permanecen intactos en `assets/stages/kevin/`
y `assets/stages/felipe/`. Se integran las 26 hojas, incluidas victoria y derrota.
La [auditoría de sprites](docs/SPRITES-v0.0.2.md) documenta recortes, escala, anclajes,
tiempos y parámetros provisionales de movimiento, sin cambiar estadísticas de fichas.
Las [decisiones de combate y auditoría adicional](docs/COMBAT-v0.0.3.md) registran
alcances, ventanas activas, bloqueo, hitstun e interrupciones como reglas provisionales.
El [combate avanzado](docs/ADVANCED-v0.0.4.md) documenta energía, cuatro habilidades,
expulsión, caída/levantamiento/stun, recortes y tiempos provisionales.
La [partida completa](docs/MATCH-v0.0.5.md) documenta flujo, reinicio, HUD y poses finales.
La [demo local](docs/DEMO-v0.1.0.md) documenta pulido, sonido y límites;
[ASSET-RIGHTS.md](docs/ASSET-RIGHTS.md) registra voces y permisos pendientes.
No se cambian estadísticas ni daños de fichas. v0.1.0 lista para revisión local;
no se publicó el juego ni se avanzó a otra versión. Publicación requiere autorización
independiente y resolver los permisos faltantes.
