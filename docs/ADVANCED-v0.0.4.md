# Combate avanzado v0.0.4

Solo se amplía el laboratorio. No se implementan rondas, KO, resultado, temporizador,
HUD de partida ni reinicio. Vida y energía permanecen en diagnóstico; recargar la
página reinicia el laboratorio. v0.0.5 requiere autorización independiente.

## Reglas implementadas

Energía inicial 0, capacidad 200, recarga común 5/s de simulación activa, limitada
a capacidad. Disponible a los 40 s, no antes. Pausa detiene recarga y reacciones.
Especial gratuito. Super solo desde suelo y estado libre con energía completa;
consume los 200 al iniciar preparación, incluso si falla o se interrumpe.
No hay invulnerabilidad durante especiales ni supers.

| Movimiento | Daño base | Preparación / activo / recuperación |
|---|---:|---|
| Impacto sísmico | 150 | 0.50 / 0.10 / 0.50 s |
| Bebote imparable | 350 | 0.40 / hasta 0.80 / 0.80 s |
| Cabeza caliente | 125 | 11/60 / 4/60 / 0.35 s |
| Huracán Quaker | hasta 4 × 75 | 0.40 / 0.80 / 0.70 s |

En los especiales se divide la ejecución de la ficha entre preparación y activo,
como en v0.0.3. No se multiplican daños por estadísticas generales.

- Impacto sísmico: contacto en el pisotón, solo contra objetivo en suelo. Cualquier
  separación positiva de los pies permite esquivarlo saltando. Empuje ligero directo;
  bloqueado recibe daño reducido sin empuje.
- Bebote imparable: orientación fija, carrera hasta 65% del ancho lógico de arena;
  detención al contacto (también bloqueado), al cumplir tiempo o distancia, o limitada
  por borde. Sin contacto recupera igualmente. Salto por encima de hitbox lo evita.
  Directo: expulsión hasta 35% de arena, caída, levantamiento y luego 1.5 s de stun.
  Bloqueado: daño reducido, sin expulsión, caída ni stun.
- Cabeza caliente: un contacto y empuje ligero solo directo. Sin stun adicional,
  conserva recuperación si falla.
- Huracán Quaker: avance máximo 50% de arena. Cuatro ventanas numeradas (0,1,2,3),
  separadas 0.20 s. Registro por ventana/objetivo y tiempo del último contacto:
  entrar tarde no permite recibir dos golpes separados por menos de 0.20 s.
  Solo el cuarto impacto empuja, y solo directo. Bloqueado mantiene guardia y no
  empuja. Salir de trayectoria evita contactos; perder una ventana no genera golpes extra.

## Valores técnicos provisionales

Definidos en data/combat.js; no son decisiones definitivas de balance:

- Arena lógica de x=48 a 1232: ancho 1184. Carrera Kevin ≤769.6 px; Felipe ≤592 px;
  expulsión Kevin ≤414.4 px, además limitada por bordes/margen visual.
- Carrera a velocidad máxima distancia/0.80 s, sin teletransporte. La pushbox detiene
  al que avanza contra un cuerpo en vez de empujarlo cada paso. Esto evita empuje
  oculto durante los primeros tres impactos o contra guardia.
- Empuje ligero 35 px instantáneos, directo y limitado por borde.
- Caída 0.60 s, desplazamiento distribuido durante caída; levantamiento 0.55 s;
  aturdimiento 1.50 s contado a partir de terminar levantamiento. Un nuevo golpe
  puede dañar estas reacciones pero no reinicia sus tiempos ni suma stun.
  Una nueva expulsión vuelve a iniciar caída y mantiene un único stun pendiente,
  nunca una suma de duraciones. Sin invulnerabilidad artificial.
- Hurtbox caída de 80 px de alto; levantamiento interpola 80→240. Las otras
  geometrías y guardia no direccional conservan las propuestas v0.0.3.
- Rangos de especiales/supers: 230/100 px Kevin, 100/120 px Felipe. Alturas,
  orientación fija y rectángulos están separados de coordenadas de textura.
- Comandos coincidentes: bloqueo > super disponible > especial > puño > patada >
  salto. Sin cancelación ni ataques aéreos. Conserva intercambio simultáneo y reacción
  por interrupción de v0.0.3. La recarga continúa durante recuperación/caída/stun.

## Recursos y animación

Ocho hojas nuevas observadas visualmente y medidas por tools/audit-sprites.ps1;
todos los originales se conservan intactos en assets/stages/{kevin,felipe}.
Todas son 2172 × 724, transparencia de esquina alfa 0. Las fichas antiguas no se
usan para inferir cuadrículas: rectángulos individuales en data/sprites.js.

| Personaje / hoja | Poses integradas | Escala uniforme |
|---|---:|---:|
| Kevin especialkein.png | 8 | .78 |
| Kevin superkevin.png | 8 | .83 |
| Kevin caidakevin.png | 4 seleccionadas | .69 |
| Kevin levantarsekevin.png | 6 | .60 |
| Felipe especialFelipe.png | 6 | .55 |
| Felipe SuperFelipe.png | 10 | .88 |
| Felipe caida felipe.png | 3 seleccionadas | .63 |
| Felipe levantarsefelipe.png | 6 | .56 |

Las hojas de caída contienen poses con rangos X superpuestos. Se seleccionaron
poses separables de guardia, caída y suelo; no se dibujan los fragmentos de poses
vecinas. La hoja caída Felipe presenta ruido de fondo visible fuera de los recortes
seleccionados: se excluye con regiones de origen, sin modificar ni regenerar su arte.

Cada recorte conserva margen de 2 px, anclaje de pie y escala igual en ambos ejes;
escala por hoja compensa las dimensiones distintas del dibujo original. Preparación
y recuperación recorren sus poses; el pisotón sostiene la pose de contacto, carrera
y giro ciclan durante activo. Caída y levantamiento recorren las poses según su
duración física, no por FPS. Stun usa pose de reposo con rótulo/estrellas de diagnóstico.
Onda sísmica simple dibujada por Canvas, sincronizada con contacto; no causa daño.
No se incorporan audio, sprites de victoria/derrota ni arte externo.
