# Primera demo jugable local v0.1.0

Dos personajes, un escenario provisional, partida local completa. Se mantienen
las estadísticas y propuestas de ronda de las fichas/GDD. No hay IA, red, cuentas,
selección de personaje, mandos, controles táctiles, publicación ni nuevas versiones.

## Pulido realizado

- Eventos de presentación emitidos una vez por acción, contacto, carga completa,
  inicio y resultado. Los contactos siguen dependiendo solo de simulación.
- Chispas y rótulos de daño/bloqueo, polvo al aterrizar, onda de especial y estelas
  de super. Color y texto distinguen bloqueo de daño. Cola visual limitada a 24.
- Estrellas de aturdimiento y secuencia de victoria/derrota que recorre los frames
  ya auditados y sostiene la pose final. El reloj visual es separado: al terminar
  la ronda no avanzan vida, energía, física, combate ni métricas.
- «Reducir movimiento» respeta inicialmente la preferencia del sistema, elimina
  estelas/partículas móviles y muestra directamente la pose final. Mantiene mensajes
  de información y no cambia los controles ni la simulación.
- Web Audio genera sonidos originales: golpes graves para Kevin, más agudos para
  Felipe, guardia, anticipación, cuenta, inicio, super disponible y resultado.
  Se activa con gesto de inicio/reanudación, permite silencio y detiene nodos al
  pausar o reiniciar. Si falla la API se informa y se puede jugar sin sonido.
- Diagnóstico técnico plegado de inicio; controles, HUD y preferencias visibles.
  Ajustes de espacio y tamaño para pantallas pequeñas; no promete juego táctil.

## Arquitectura y límites

Match registra eventos y métricas locales por paso fijo; Session entrega una cola
consumible una sola vez y la limpia en pausa/revancha. Effects y GameAudio no
pueden aplicar daño ni modificar luchadores. La cola de sesión está limitada a 96
eventos y el audio procesa como máximo ocho cues por frame. La presentación se
actualiza desde el único requestAnimationFrame existente.

Las métricas viven en memoria y no salen del equipo. No hay telemetría de red ni
almacenamiento persistente. Las secuencias de balance están únicamente en tools/.
Reiniciar reconstruye también métricas, eventos y efectos, sin acumular nodos de audio.

No había sonidos grabados, voces ni música disponibles en el repositorio. Solo se
incorporó síntesis original, sin recursos externos; las voces siguen pendientes.
Permisos y licencias no aportados se registran en ASSET-RIGHTS.md. No se publicará
el juego sin autorización y esas verificaciones.

Las mediciones guionizadas muestran riesgo de ventaja de Kevin. Ver BALANCE-v0.1.0.md.
No se alteró ninguna estadística ni se afirma balance humano definitivo. Arte de
escenario, calidad de algunas poses originales, voces, pruebas auditivas subjetivas,
ghosting de teclado y sesiones humanas de balance quedan para revisión.

## Ejecución y verificación

Desde la raíz: `node tools/serve.mjs`, abrir http://127.0.0.1:8000 e iniciar.
Pruebas Node: `node --test tests/*.test.mjs` (también `npm test`).
Balance: `node tools/balance.mjs`.
Navegador: tests/demo-browser.html, tests/match-browser.html y tests/advanced-browser.html.
Resultado detallado en TESTS-v0.1.0.md. La entrega está lista para revisión local
del usuario; no constituye aceptación final de diseño, derechos o publicación.
