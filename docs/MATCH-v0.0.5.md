# Partida completa v0.0.5

## Alcance y reglas usadas para pruebas

Dos jugadores locales, una ronda de 99 segundos de combate activo, vida completa
y energía cero. Son las propuestas del GDD, usadas para verificar esta versión,
no una aprobación definitiva del balance o formato. No se cambian estadísticas,
daños ni habilidades. No se incluyen pulido, audio, balance ni publicación de v0.1.0.

Flujo: recursos listos → Iniciar partida → cuenta 3, 2, 1 → ¡A PELEAR! → combate →
KO o tiempo → resultado inmóvil → Revancha → nueva cuenta con estado limpio.

- Cuenta inicial de 3 s provisional. Durante ella no hay movimiento, daño, recarga
  de energía ni descuento de los 99 s. Se ignoran entradas previas al combate.
- El temporizador y la energía usan el mismo paso fijo de 1/60 s. Pausar detiene
  tiempo, recarga, estados, impactos y reacciones. Reanudar reinicia referencia de
  reloj y limpia teclas; no recupera tiempo perdido ni repite ataques.
- KO se evalúa después de resolver todos los impactos del paso. Si ambos llegan
  a cero, empate. Si coincide KO con el último paso del tiempo, prevalece KO.
- Al acabarse el tiempo gana el porcentaje de vida restante, no los puntos
  absolutos. Se compara por multiplicación cruzada de vida/capacidad, sin usar el
  redondeo del HUD; tolerancia numérica de 1e-8 en esa comparación para igualdad.
- Resultado detiene la simulación, la energía y el temporizador. Un ganador usa
  estado victory y su rival defeat. En empate ambos usan draw y pose neutral.
  Las poses finales se muestran estáticas, sin actualizar combate ni animación.
- Al decidir el resultado se coloca la presentación de ambos en el suelo; una
  expulsión o salto en curso no continúa después de terminar la ronda.
- Revancha reconstruye ambos Fighter: vida, energía, posiciones, orientación,
  estados/tiempos, velocidad vertical, vuelo, distancia recorrida, expulsión,
  stun pendiente, último impacto, Set de objetivos y Map de tiempos de impacto.
  También limpia entradas, reloj, acumulador, resultado, tiempo y contador de pasos.

## Interfaz y módulos

HUD DOM con nombres, ronda, tiempo, barras de vida proporcionales a 1500/1000,
barras de energía de 200 y rótulo «SUPER LISTO». Las barras tienen etiquetas y
valores numéricos: la información no depende solo del color. Estado/resultado se
anuncia en un contenedor status; no se reescribe si su texto no cambió.

El Canvas mantiene 1280 × 720 y escalado 16:9, personajes, efectos y mensajes.
El visor de colisiones y diagnóstico permanecen disponibles. El botón inicial
está deshabilitado hasta cargar todas las imágenes. Un error de carga muestra
su causa y no inicia una partida parcial.

- data/match.js: reglas provisionales de partida.
- js/match.js: cuenta, tiempo, resolución de resultado y creación de luchadores.
- js/session.js: coordina Match, Controls y FixedClock; listeners compartidos de
  foco/visibilidad. Una sola instancia y un solo RAF, sin temporizadores de DOM.
- js/ui.js: HUD y botones. js/main.js: carga, eventos y render.

## Auditoría final de recursos

Se observaron las cuatro hojas restantes y se ejecutó tools/audit-sprites.ps1,
ahora incluyendo todas las hojas. Los 26 PNG originales se conservan intactos.

| Hoja | Poses | Dimensiones | Escala uniforme |
|---|---:|---|---:|
| victoriakevin.png | 5 | 2172 × 724 | .50 |
| derrotakevin.png | 5 | 2172 × 724 | .50 |
| victoriafelipe.png | 6 | 2172 × 724 | .56 |
| derrota feñipe.png | 6 | 2172 × 724 | .56 |

Rectángulos por pose, margen de 2 px y anclaje de pies están en data/sprites.js;
no se presupone cuadrícula uniforme. Las imágenes miran a la derecha y se reflejan
según orientación. Alfa de esquina cero y espacios transparentes entre poses.
Se elige la última pose para cada resultado, sin deformación de ejes. Los gestos
son los de las imágenes aportadas; Felipe aparece arrodillado en derrota, aunque
la descripción antigua del GDD decía sentado. Se preserva su recurso, sin rediseñarlo.

No se añadieron sonidos, voces, efectos de pulido, menús ni opciones de versiones
posteriores. La revisión del ritmo, balance y permisos de publicación sigue pendiente.
