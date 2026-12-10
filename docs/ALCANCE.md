# Corrección de alcance y cámara — 9 de diciembre de 2026

El usuario reportó golpes a distancia de Felipe y después el mismo problema en
Kevin. Corrección local sobre b2a601a; sin versión nueva ni subida a GitHub.

## Causas y cambios

Al adaptar el Canvas a todo el ancho se compensaba solo el ancho de sprites y
textos, pero sus centros, hitboxes y hurtboxes seguían estirándose con el fondo.
Por eso la distancia entre cuerpos y la zona de daño no crecían a la misma escala
que los brazos y piernas. Afectaba a ambos luchadores en ventanas anchas.

renderer.js aplica ahora una sola cámara horizontal centrada en x=640 para todo
el combate: posiciones, sprites, sombras, hitbox/hurtbox/pushbox, textos y efectos.
El fondo ocupa todo el ancho, mientras el espacio de combate conserva proporción
uniforme. Redimensionar no cambia coordenadas, daño, colisiones ni simulación;
no se ajustan hitboxes según resolución. El contexto se restaura al terminar.

Además, la patada de Felipe tenía una extensión lógica de 190 desde su centro
(offset 30 + ancho 160), frente a aproximadamente 121.38 de la pose activa.
Se acota el ancho a 90: extremo a 120. Su puño se ajusta de 100 a 98 (extremo
128 frente a límite de recorte 128.96). Son medidas técnicas provisionales,
no cambios de estadísticas de fichas. Kevin conserva puño 110 y patada 150;
sus extremos 140/180 quedan dentro de los recortes activos 150/188.4.

La hurtbox común mantiene semiancho 50. Por ello, los límites entre centros son:

| Ataque | Límite entre centros (contacto estricto) |
|---|---:|
| Kevin puño | menor que 190 |
| Kevin patada | menor que 230 |
| Felipe puño | menor que 178 |
| Felipe patada | menor que 170 |

La coincidencia horizontal no basta: también debe haber ventana activa, contacto
vertical y orientación correctos. Bloqueo, empuje, tiempos, daños, defensa, energía,
habilidades y PNG originales permanecen intactos. Especiales y supers conservan
sus alcances particulares; estas cotas se refieren a golpes básicos.

## Pruebas ejecutadas

`node --test --test-reporter=dot tests/*.test.mjs`: **81/81 aprobadas**.

Cinco pruebas nuevas en tests/reach.test.mjs cubren dentro/límite/fuera para
ambos personajes y orientaciones; caja acotada por la pose; patada repetida
que falla si el empuje alejó al defensor; Kevin bloqueando una patada cercana
de Felipe y respondiendo con puño mientras Felipe intenta repetir; y cámara
a factores 0.8/1/1.8/2.6 sin mutar la simulación ni dejar transformaciones residuales.
La prueba histórica de dos patadas vuelve a acercar a los luchadores para la
segunda ejecución: ya no exige que un golpe fuera de alcance cause daño.

Navegador integrado por HTTP local:

- tests/reach-browser.html: APROBADO, ocho escenas reales con puños y patadas
  dentro/fuera de alcance, render compartido con el juego y cajas visibles.
- Inspección de captura: puño de Kevin fuera de alcance frente al mismo puño
  cercano; sin estirar la caja respecto del cuerpo en Canvas ancho.
- tests/demo-browser.html: APROBADO a 390/768/1280 px, HUD y arena visibles,
  vista ampliada y cambios solo/versus correctos; 27 recursos cargados.
- Consola sin errores ni advertencias en ambas páginas. Juego principal recargado.
- git diff --check sin errores.

El contraataque se verifica en una situación concreta de bloqueo y respuesta
inmediata; no garantiza que toda acción de Kevin gane ni demuestra balance final.
La sensación de combate y presión sigue pendiente de partidas humanas.
