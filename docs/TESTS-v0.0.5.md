# Pruebas v0.0.5 — 6 de diciembre de 2026

## Automatizadas

Windows, Node.js 22.18.0:

```sh
node --test tests/base.test.mjs tests/characters.test.mjs tests/combat.test.mjs tests/advanced.test.mjs tests/match.test.mjs
```

Resultado: **44 aprobadas, 0 fallos**. 34 de regresión y 10 nuevas de partida:

1. Vida completa y energía cero; ready/cuenta no admiten acciones ni recarga;
   al terminar 180 pasos de cuenta quedan 99 s completos.
2. A 5939 pasos sigue activo; al paso 5940 termina por tiempo en empate.
3. Porcentaje: 1000/1500 pierde frente a 800/1000; 750/1500 y 500/1000 empatan;
   diferencia de 0.001 de vida se conserva, aunque el HUD redondee a dos decimales.
4. KO causado por golpe y prioridad frente a tiempo en el mismo paso; tras finalizar,
   500 actualizaciones adicionales no alteran el estado serializado.
5. KO simultáneo después de aplicar ambos contactos produce empate.
6. Pausa congela cuenta, tiempo, energía y preparación/recuperación.
7. Session registra movimiento simultáneo; pausa/reanudar limpia ambas entradas
   y descarta salto temporal, sin ataques por autorepeat.
8. Revancha reemplaza luchadores contaminados con daño, energía llena, altura,
   velocidad, stun, expulsión y registros; comparación íntegra contra Fighter nuevo,
   reloj/acumulador/entradas vacíos; varias revanchas consecutivas.
9. Cierre exacto tras cuenta + 99 s a render sintético de 30, 60 y 144 FPS.
10. Los listeners compartidos de blur y visibilitychange pausan y limpian entradas;
    visibilitychange visible no reanuda automáticamente.

La regresión de manifiestos verifica los cuatro PNG adicionales, dimensiones,
rectángulos válidos y contención horizontal de las poses dentro del margen de arena.
`git diff --check` sin errores; solo aviso habitual de conversión LF/CRLF del README.

## Navegador real

Brave, HTTP en 127.0.0.1:8000:

- Partida principal: 27/27 imágenes cargadas, HUD inicial completo, barras a máximo
  y energía cero. «Iniciar partida» responde y muestra cuenta 3. Más tarde se observó
  combate activo con tiempo 70 y energía 147.4, sin errores/advertencias de consola.
- Página reproducible tests/match-browser.html: reutiliza el DOM de index.html,
  Session, Match, UI, colisiones y renderer. Resultado observado **APROBADO** para
  inicio, HUD, movimiento de dos jugadores, pausa, KO, revancha limpia y resultado
  por porcentaje. El escenario de KO configura vida baja y ejecuta un golpe real;
  el de tiempo configura porcentajes diferentes y termina el último paso.
- HUD de resultado comprobado: timer 00, Kevin 1000/1500, Felipe 800/1000,
  «TIEMPO · GANA FELIPE» y botón Revancha. Barras reflejan proporciones distintas.
- Captura de Canvas: Kevin en derrota y Felipe en victoria, pies sobre el suelo,
  mensaje de resultado legible.
- Se pulsó «Revancha» de la página de pruebas: vida 1500/1500 y 1000/1000,
  energía 0/200, tiempo 99 y nueva cuenta 3.
- Consola de las dos páginas consultada: sin errores ni advertencias.

La prueba de foco utiliza eventos blur/visibility sintetizados y los mismos
listeners de producción; el entorno de depuración puede mantener foco emulado.
Se recomienda al usuario confirmar además el cambio real de ventana al jugar,
como en fases anteriores. No se afirma una sesión manual de teclado de 99 segundos
ni una auditoría de ghosting físico en todas las combinaciones.

## Estado

v0.0.4 cerrada por confirmación del usuario; v0.0.5 implementada y verificada,
pendiente de su revisión. Reglas de partida y límites provisionales en
MATCH-v0.0.5.md. No se inició v0.1.0 ni se publicó el juego.

## Cierre posterior

El usuario confirmó que la partida completa funciona bien y solicitó cerrar
v0.0.5 y comenzar v0.1.0 localmente, sin publicar ni avanzar más. Fase cerrada por
esa confirmación; se conserva arriba el registro histórico de la entrega.
