# Auditoría de personajes v0.0.2

Los 26 PNG fueron incorporados por el usuario en assets/stages/kevin/ y
assets/stages/felipe/. Se conservan esas rutas y los originales intactos.
No hay derivados ni recortes escritos: Canvas usa rectángulos fuente.

## Inspección

Se abrieron visualmente las seis hojas necesarias para esta fase: reposo,
caminar y salto de ambos personajes. Son tiras horizontales, orientadas a la
derecha, con separación transparente y márgenes no uniformes.

| Personaje | Hoja | Dimensiones | Poses | Escala uniforme X/Y |
|---|---|---|---|---|
| Kevin | kevinreposo.png | 2172 × 724 | 4 | 0.40 |
| Kevin | caminarkevin.png | 2172 × 724 | 8 | 0.60 |
| Kevin | saltokevin.png | 2172 × 724 | 6 | 0.60 |
| Felipe | reposo felipe.png | 2172 × 724 | 4 | 0.37 |
| Felipe | caminarFelipe.png | 2172 × 724 | 8 | 0.56 |
| Felipe | saltarfelipe.png | 2172 × 724 | 6 | 0.56 |

El script de lectura `./tools/audit-sprites.ps1` (PowerShell 7 en Windows)
comprueba dimensiones y alfa de esquina de todos los PNG y detecta segmentos
ocupados de las seis hojas por alfa >20. Estos límites se contrastaron con las
imágenes; se añaden 2 píxeles transparentes de margen para antialiasing.
Todos tienen alfa 0 en la esquina. La separación entre poses es transparente
también en las seis hojas observadas. Los demás PNG son 2172 × 724 excepto
dañofelipe.png, de 1052 × 350; sus poses aún no se han auditado.

`data/sprites.js` contiene cada rectángulo [x,y,ancho,alto], anclaje local,
escala, duración en segundos y repetición. No se supone cuadrícula regular.
Orden de reposo/caminar: izquierda a derecha, en bucle. Salto: guardia,
flexión, despegue, pose aérea, descenso, aterrizaje. La guardia inicial queda
como referencia; el inicio usa la flexión. Las poses aéreas se eligen por
progreso físico y se sostienen hasta la siguiente fase. El aterrizaje se sostiene
durante recuperación. No se fuerza un ciclo de salto independiente de la física.

Las hojas de reposo dibujan figuras mayores que las de caminar/saltar: la escala
por hoja compensa esto sin estirar ejes. Kevin mide aproximadamente 270 px de alto
de pie y Felipe 250 px; sus variaciones de pose se conservan. Los pies se anclan
al suelo; en poses encogidas aéreas se usa una referencia virtual de pie extendido
para evitar que el encogimiento añada un salto ajeno a la física. Los efectos de
polvo originales se conservan. La orientación contraria usa reflejo horizontal
en torno al anclaje. Las coordenadas de textura no se usan como colisiones.

## Parámetros temporales para pruebas

Sin alterar las estadísticas de fichas:

- Velocidad: estadística ×4 px/s → Kevin 140, Felipe 340.
- Altura: estadística ×3 px → Kevin 120, Felipe 240.
- Vuelo: 0.65 s y 0.75 s; gravedad individual 8H/T², impulso inicial −4H/T.
  Preparación común 0.10 s; recuperación al aterrizar 0.15/0.10 s de las fichas.
- Control horizontal durante vuelo; salto nuevo solo desde reposo/caminar,
  por pulsación. No hay doble salto ni salto automático por mantener tecla.
- Reposo: 0.18/0.14 s por pose; caminar: 0.12/0.085 s por pose.
- Arena: suelo y=580, lados x=48/1232; margen visual 110 px para todos los frames.
- Separación: semiancho 62, alto 230 px. Corrección simétrica con bordes; pueden
  cruzarse por aire solo si los intervalos verticales no se solapan. Se miran cada
  paso de simulación. Son reglas temporales de locomoción, no prioridades de combate.

Estos valores necesitan revisión creativa, no establecen balance definitivo.
No se integran ataque, bloqueo, daño, especiales, super, energía ni HUD de partida.
