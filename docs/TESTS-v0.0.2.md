# Pruebas v0.0.2 — 6 de diciembre de 2026

## Automatizadas

Windows, Node.js 22.18.0:

```sh
node --test tests/base.test.mjs tests/characters.test.mjs
```

Resultado final: **11 pruebas aprobadas, 0 fallos**. Las cinco pruebas anteriores
siguen pasando. Las seis nuevas cubren:

1. Desplazamiento igual a 30/60/144 FPS, velocidades distintas según fichas,
   cambio entre reposo y caminar y selección de frame válida.
2. Preparación, impulso, alturas de 120/240 px (tolerancia 0.3 px), tiempos de vuelo,
   ausencia de doble salto, regreso exacto al suelo y recuperación.
3. 1200 pasos de aproximación sin atravesarse en suelo; corrección de bordes,
   separación en esquina y orientación hacia el rival.
4. Existencia y dimensiones reales de las seis hojas PNG, recortes dentro de textura,
   anclajes y duración válidos, ancho visual contenido en margen de arena.
5. Repetición de reposo y poses de salto según fases sin modificar física al animar.
6. Cruce aéreo solo con separación vertical suficiente, giro hacia el rival y
   separación al regresar a la misma altura.

La primera ejecución detectó un error: al colocar ambos centros fuera del mismo
borde, el clamp los igualaba y podía invertir el orden previo. Se conserva ahora
el orden antes del clamp; la repetición completa pasa. La ejecución inicial de
`npm test` terminó con ese fallo previo; el resultado final corresponde al comando
Node mostrado, que evita la demora de inicio de npm en este entorno.

## Auditoría

Lectura de dimensiones y alfa de esquina de los 26 originales; segmentación por
alfa y revisión visual de las seis hojas de locomoción. Ver SPRITES-v0.0.2.md.
Los originales no se editaron. El script requiere PowerShell 7 y System.Drawing
en Windows. El primer intento en PowerShell antiguo quedó bloqueado por la política
de ejecución; no se cambió esa política y se usó PowerShell 7.

## Navegador real

Brave, HTTP local en 127.0.0.1:8000:

- Arranque correcto, indicador **7/7 imágenes**, sin errores/advertencias de consola.
- Captura completa: ambos personajes proporcionados por el usuario visibles,
  fondo transparente, pies sobre la línea de suelo y mirándose entre sí.
- D desplaza a Kevin y ← desplaza a Felipe. Aproximación: centros x=577 y x=701,
  separación exacta de 124 px, sin cruce en suelo.
- W: Kevin observado en salto y=461 y posteriormente en reposo y=580.
- ↑: Felipe observado en salto y=340 y posteriormente en reposo y=580.
- → sostenida: Felipe camina hasta el borde derecho y queda contenido; el diagnóstico
  se actualiza después de resolver posiciones para mostrar la coordenada final.
- FPS observado entre 25 y 30 durante automatización, con contador de pasos activo;
  no se promete una tasa de renderizado constante. La independencia temporal se
  comprueba en las pruebas sintéticas.

La revisión visual en navegador confirma la integración de las poses y el suelo;
se recomienda al usuario evaluar el ritmo de animaciones y las conversiones
provisionales jugando normalmente. El cruce aéreo y reflejo inverso se cubren por
reglas/pruebas de orientación; no se afirma una sesión manual exhaustiva de cada
combinación de teclas. No se probó combate porque no está implementado.

## Alcance y entrega

v0.0.1 cerrada por confirmación manual del usuario. v0.0.2 implementada y verificada,
pendiente de revisión del usuario. v0.0.3 y combate no autorizados ni iniciados.

## Cierre posterior

El usuario confirmó en este chat que los personajes funcionan bien, solicitó cerrar
v0.0.2 y autorizó v0.0.3 de combate básico. Fase cerrada; el texto anterior conserva
el registro de entrega original.
