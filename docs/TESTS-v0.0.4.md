# Pruebas v0.0.4 — 6 de diciembre de 2026

## Automatizadas

Windows, Node.js 22.18.0:

```sh
node --test tests/base.test.mjs tests/characters.test.mjs tests/combat.test.mjs tests/advanced.test.mjs
```

Resultado final: **34 aprobadas, 0 fallos**. 21 de regresión + 13 avanzadas:

- Energía cero, menos de 200 antes de 2400 pasos, completa a 40 s, sin sobrecarga.
- Especial gratuito; super consumido al iniciar, fallo/interrupción conservan consumo.
- Impacto sísmico: 123.75 directo/30.9375 bloqueado contra Felipe, un contacto;
  empuje solo directo, esquiva con altura positiva, recuperación tras fallo.
- Cabeza caliente: 75 directo/18.75 bloqueado contra Kevin, empuje solo directo,
  sin stun adicional.
- Bebote: 288.75 directo, detención, expulsión limitada y secuencia falling → rising
  → stunned; 89 pasos aún aturdido y al paso 90 recuperado. Golpes no renuevan stun.
- Bebote bloqueado: 72.1875, sin expulsión ni stun; salto sobre hitbox evita contacto.
- Huracán: hasta cuatro contactos [0,1,2,3], separados 12 pasos, daño total 180
  contra Kevin directo/45 bloqueado; solo último directo empuja.
- Entrada tardía en Huracán nunca reduce la separación mínima de 0.20 s.
- Distancias máximas de ambos supers, fallo recupera y ataques sin invulnerabilidad.
- Bordes, reacción no acumulable y selección de frames válida para todas las fases.
- A 30/60/144 FPS sintéticos: mismo multigolpe y carga; pausa no recarga ni actualiza.

La primera ejecución detectó un empuje adicional al pasar de giro activo a recuperación:
la separación física ya no reconocía al luchador que acababa de avanzar en ese paso.
Se registra el movimiento del paso para detener al atacante y preservar únicamente
el empuje del cuarto impacto. Regresión completa aprobada tras corregirlo.

## Navegador real

Brave, HTTP local:

- Laboratorio v0.0.4 carga **23/23 imágenes**, energía aumenta en diagnóstico y se
  registra la activación de especiales. Consola sin errores/advertencias.
- Página reproducible <http://127.0.0.1:8000/tests/advanced-browser.html> carga las
  mismas imágenes y simula pasos fijos con los mismos Fighter/physics/combat.
  Resultado observado: **APROBADO** para carga a 40 s, consumo y cuatro habilidades,
  caída/levantamiento/aturdimiento y cuatro impactos de Huracán.
- Se revisaron capturas de pisotón/onda, caída y expulsión, pose posterior al
  levantamiento con «ATURDIDO» y giro de Huracán con hitbox activa. Sin errores de consola.
- La captura completa de la página de pruebas agotó el tiempo de captura; se
  verificaron las escenas por capturas de viewport y desplazamiento normal.

Esta página acelera tiempo únicamente para pruebas y no cambia parámetros del
laboratorio principal. No sustituye una sesión física de teclado de 40 s: durante
automatización se observó throttling de render (1 FPS) y recuperación limitada del
reloj. La recarga se mide por segundos de simulación activa, no por reloj de pared
cuando el navegador suspende/reduce frames. Mantener pestaña enfocada para jugar.

## Alcance

v0.0.3 cerrada con confirmación del usuario. v0.0.4 implementada y verificada, pendiente
de revisión del usuario. Reglas provisionales en ADVANCED-v0.0.4.md. Sin KO, rondas,
HUD de partida, temporizador, resultados o reinicio de v0.0.5.

## Cierre posterior

El usuario confirmó que el combate avanzado funciona bien y solicitó cerrar
v0.0.4 y comenzar únicamente v0.0.5. Fase cerrada por esa confirmación. El registro
anterior corresponde a la entrega histórica de v0.0.4.
