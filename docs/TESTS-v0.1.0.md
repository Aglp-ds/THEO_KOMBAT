# Verificación v0.1.0 — 6 de diciembre de 2026

## Automatizadas

Windows y Node.js 22.18.0:

```sh
node --test tests/base.test.mjs tests/characters.test.mjs tests/combat.test.mjs tests/advanced.test.mjs tests/match.test.mjs tests/demo.test.mjs
node tools/balance.mjs
```

Resultado: **52 aprobadas, 0 fallos**. Las 44 regresiones conservan resultados
de daño, bloqueo, supers, estados, pausa, tiempo, KO y reinicio. Ocho pruebas nuevas:

1. Una ejecución y un contacto generan exactamente sus eventos y métricas.
2. Eventos consumidos una vez; pausa y revancha descartan residuos.
3. Efectos limitados, expiración y limpieza sin modificar la simulación.
4. Animación de resultado solo en presentación, con pose final estable.
5. Cues originales diferenciados y eventos no sonoros ignorados.
6. Audio sin API falla de forma controlada; mute/stop limpian nodos (dobles de API).
7. 28 partidas por cada render 30/60/144 FPS: todos los resultados, vida final y
   métricas coinciden. Estadísticas intactas antes/después: 84 partidas verificadas.
8. 100 revanchas sin arrastre de vida, energía, entrada, resultado, métricas o eventos.

La primera muestra de balance no activaba supers. Se corrigió la cobertura del
experimento añadiendo secuencias que esperan la carga normal, no cambiando el juego.
Resultado y limitaciones de balance completos en BALANCE-v0.1.0.md.

## Navegador real

Brave por HTTP local, con recursos reales y sin dependencias externas:

- Demo principal inicia con controles «Sonido» y «Reducir movimiento», HUD y cuenta.
  Audio se desbloquea al pulsar Iniciar; silencio y movimiento reducido cambian de estado.
- tests/demo-browser.html terminó en **APROBADO**. Verifica que dibujar efectos no
  modifica Match y carga las 27 imágenes. Captura revisada: estela y chispas de golpe.
- Audio nativo tras gesto: estado **running**, **3 nodos creados**; sin errores de
  consola. Esto verifica ejecución de Web Audio, no valoración subjetiva de altavoces.
- Diseño de la página real comprobado en iframes de 390/768/1280 px:
  Canvas CSS 358.0×201.4, 705.8×397.0 y 1187.1×667.7 respectivamente; 16:9,
  resolución lógica 1280×720, HUD sin desbordamiento horizontal e imágenes listas.
  Se revisó visualmente la versión de 390 px. No equivale a pruebas en tres dispositivos.
- Regresión tests/match-browser.html: **APROBADO** para inicio, HUD, dos jugadores,
  pausa, KO por golpe, revancha y victoria por porcentaje. Consola sin errores/avisos.

Los iframes usados para medir 768/1280 se retiran al terminar para no dejar varios
bucles de prueba; la partida principal continúa usando un único RAF. Los escenarios
de pruebas no están importados por el juego.

## Alcance del resultado

No se encontraron errores críticos en los escenarios ejecutados. No se afirma
equilibrio humano, compatibilidad probada en todos los navegadores ni permiso de
distribución. Quedan voces sin aportar, autorizaciones de imágenes/representaciones,
licencia de redistribución, pruebas auditivas y balance con personas reales.
v0.0.5 cerrada por confirmación del usuario. v0.1.0 lista para revisión local,
sin publicación ni avances de versión.
