# Pruebas v0.0.3 — 6 de diciembre de 2026

## Automatizadas

Windows, Node.js 22.18.0. Comando:

```sh
node --test tests/base.test.mjs tests/characters.test.mjs tests/combat.test.mjs
```

Resultado: **21 aprobadas, 0 fallos** (11 de regresión + 10 de combate).

- Fórmulas exactas: 66/16.5 y 33/8.25; defensa acotada y decimales conservados.
- Puños completos con colisiones en ambos sentidos y bloqueo sostenido: un impacto
  por objetivo/ejecución, con daño directo/bloqueado exacto.
- Patadas con daño base y repetición en una nueva ejecución tras recuperación.
- Fallo fuera de alcance, rival detrás y ausencia de hitbox en recuperación.
- Preparación vulnerable de guardia, activo sostenido, soltar y recuperación;
  ataque rechazado mientras bloquea.
- Ataques no cancelables por salto, bloqueo ni otro ataque; sin ataques aéreos.
- Intercambio simultáneo igual al invertir orden del array.
- Interrupción por daño sin acortar recuperación y continuidad física en aire.
- Vida limitada a cero y esquiva por separación vertical real.
- Un puño produce exactamente el mismo daño a 30/60/144 FPS de render sintético.

La regresión de manifiestos comprueba también las ocho hojas adicionales, las
dimensiones reales, los recortes y el margen visual. La prueba de animación aérea
usa ahora flightTime, separado del tiempo de reacción para conservar trayectoria
si un golpe interrumpe el salto.

## Auditoría y navegador

Se ejecutó tools/audit-sprites.ps1 y se inspeccionaron las ocho hojas nuevas.
Ver docs/COMBAT-v0.0.3.md para las poses contiguas del puño de Kevin.

Brave por HTTP local:

- Arranque sin errores, imágenes **15/15** cargadas (escenario + 14 hojas).
- Personajes, suelo y orientación correctos; paneles de estado/vida activos.
- Observados ataques y daños directos 66 (Kevin), 33 (Felipe) y 90.75 de patada
  Kevin contra Felipe; estado damage y posterior regreso al reposo.
- Observado block-active sostenido de Kevin con S y retorno al soltar.
- Checkbox activa la visualización de pushbox y hurtbox; la hitbox roja se dibuja
  solo en la ventana activa. Captura de revisión muestra separación/recepción.
- Consola consultada en dos momentos: sin errores ni advertencias.
- FPS observado 60 y después aproximadamente 30 durante automatización. La lógica
  conserva paso fijo; la igualdad del daño por render se verifica automáticamente.

Los cuatro daños de referencia con bloqueo se verificaron en las pruebas integradas
de Node; no se afirma haber ejecutado manualmente cada combinación en navegador.
La máscara de puño se revisó contra la hoja original; se recomienda revisión creativa
en juego del ritmo y alineación de todas las poses, sin considerarlos valores finales.

## Estado

v0.0.2 cerrada por confirmación del usuario. v0.0.3 implementada y verificada,
pendiente de revisión del usuario. Alcances, ventanas, hitstun e interrupciones siguen
provisionales. No se implementaron sistemas de v0.0.4 ni v0.0.5.

## Cierre posterior

El usuario confirmó que el combate básico funciona bien y solicitó cerrar v0.0.3
y comenzar únicamente v0.0.4. Fase cerrada por esa confirmación; el texto anterior
conserva el registro de la entrega original.
