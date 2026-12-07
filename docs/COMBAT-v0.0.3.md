# Combate básico v0.0.3 — decisiones provisionales

Se preservan daños y tiempos de fichas/GDD; no se multiplican por daño general
ni velocidad de ataque. Defensa limitada a 0–100, daño = base × (1 − defensa/200),
con factor adicional 0.25 solo en bloqueo activo. Vida decimal, limitada a 0–máximo.
La vida y el último daño son diagnósticos, no un HUD de partida. A cero se puede
seguir probando; no hay KO/resultado, temporizador ni reinicio de partida. Recargar
la página restaura el laboratorio.

## Tiempos y geometría

Para esta prueba, «ejecución» de la ficha se divide en preparación y ventana activa;
no se añade tiempo extra a esa ejecución. Recuperación íntegra incluso si falla.

| Acción | Daño | Preparación | Activo | Recuperación | Alcance lógico |
|---|---:|---:|---:|---:|---:|
| Kevin puño | 80 | 11/60 s | 4/60 s | 0.30 s | 110 px |
| Kevin patada | 110 | 0.30 s | 0.10 s | 0.40 s | 150 px |
| Felipe puño | 55 | 0.10 s | 0.05 s | 0.20 s | 100 px |
| Felipe patada | 80 | 11/60 s | 4/60 s | 0.25 s | 160 px |

Todos los alcances y ventanas activas son provisionales. El alcance mide el ancho
de una hitbox que empieza a 30 px del centro hacia el frente; rectángulos verticales
definidos en data/combat.js. Hurtbox común 100 × 240 desde los pies; pushbox conserva
124 × 230 de v0.0.2. Texturas y efectos no causan daño por sí mismos.
Margen visual de borde aumentado a 190 px para contener piernas/brazos extendidos
sin cambiar el centro del personaje al atacar. Sigue siendo un valor técnico temporal.

## Estados y reglas para revisión

- Ataque: startup → active → recovery → idle. Se fija orientación al iniciar;
  no se desplaza ni gira durante ataque. Sin cancelaciones, ataques aéreos ni cola
  de acciones. Puño y patada se activan por pulsación nueva, nunca por autorepeat.
- Bloqueo en suelo: Kevin activo inmediatamente (la ficha no indica preparación),
  recuperación 0.15 s. Felipe preparación 0.10 s, activo sostenido, recuperación
  0.10 s. Preparación/recuperación son vulnerables; soltar antes de activar no concede
  protección. No puede caminar, saltar ni atacar durante sus fases.
- Bloqueo provisional no direccional. Si coinciden comandos desde reposo/caminar:
  bloqueo > puño > patada > salto; no son prioridades definitivas del diseño.
- Un impacto por ejecución y objetivo, guardado en Set; se limpia al iniciar otro
  ataque. Se comprueban colisiones solo durante active, con AABB estrictas.
- Contactos del mismo paso se recogen antes de aplicar daño: intercambio simultáneo
  independiente del orden del array. No hay prioridad definitiva por personaje.
- Daño sin bloqueo interrumpe preparación/activo/recuperación. Reacción mínima
  de 0.20 s, ampliada si hace falta para conservar el tiempo de ataque comprometido
  restante: recibir daño nunca acorta una recuperación. Nuevo impacto renueva la
  reacción, sin invulnerabilidad. Bloqueado no interrumpe guardia ni genera hitstun.
- En aire se puede recibir daño; continúa la trayectoria balística sin vuelo infinito
  ni hundirse en el suelo. No hay empuje por golpe normal, caída ni aturdimiento.
- Se pausa en pérdida de foco y el tiempo de ataque/daño queda detenido con la
  simulación; se limpian entradas. Las reglas de locomoción existentes se conservan.

## Auditoría de ocho hojas adicionales

Se inspeccionaron visualmente y mediante alfa las hojas de puño, patada, bloqueo y
daño de ambos personajes, todas mirando a la derecha. Originales intactos.

| Hoja | Poses | Dimensiones | Escala |
|---|---:|---|---:|
| golpekevin.png | 6 | 2172 × 724 | .60 |
| patadakevin.png | 6 | 2172 × 724 | .60 |
| bloqueokevin.png | 3 | 2172 × 724 | .45 |
| dañokevin.png | 4 | 2172 × 724 | .45 |
| puñetazoFelipe.png | 6 | 2172 × 724 | .52 |
| patadafelipe.png | 6 | 2172 × 724 | .51 |
| bloqueofelipe.png | 4 | 2172 × 724 | .37 |
| dañofelipe.png | 4 | 1052 × 350 | .75 |

Recortes, anclajes de pies, escala uniforme en ambos ejes y duración de referencia
están en data/sprites.js. La duración efectiva se sincroniza desde la fase física:
preparación recorre guardia/carga, activo sostiene la extensión (puños/patada Kevin
frame 3; Felipe frame 4), recuperación devuelve la pose. Guardias sostienen frame
2; Felipe usa frame 3 al soltar, Kevin vuelve al frame 0 pues su hoja no tiene una
cuarta pose de recuperación. Reacción reproduce poses 1–3 según duración de daño.

El escáner por columnas une las poses 3 y 4 del puño Kevin: sus rangos X se solapan
pero están separadas en Y. Se separan manualmente con dos máscaras poligonales
de Canvas para excluir fragmentos vecinos. No se editaron ni regeneraron imágenes.
Sus máscaras son datos del frame en el manifiesto, aplicadas solo al dibujo.

No se prepararon sprites de especiales, supers, caída, levantamiento, victoria o
derrota. No se incorporó audio. Todo ello queda para fases autorizadas posteriores.
