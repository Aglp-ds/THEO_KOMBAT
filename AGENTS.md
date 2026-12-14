# AGENTS.md — THEO KOMBAT

Versión 0.1 | Instrucciones de trabajo para Codex

## 1. Objetivo y fuentes de verdad

Desarrollar THEO KOMBAT, juego de peleas 2D para navegador, con Kevin y Felipe como luchadores iniciales. El director creativo aprueba las decisiones de diseño; Codex implementa, prueba y documenta.

Antes de modificar código, leer `GDD.md`, las fichas de Kevin y Felipe, el brief general y las instrucciones AGENTS.md aplicables. Inspeccionar el repositorio y el estado de Git. No asumir que los archivos de Drive ya están descargados.

- `GDD.md` define el alcance, las reglas y las propuestas vigentes.
- Las fichas individuales y el brief aportan los detalles originales; el formulario es solo una plantilla.
- Si hay discrepancias, registrarlas y consultar antes de fijar una mecánica definitiva. No cambiar estadísticas, sprites, nombres ni habilidades sin autorización.
- Los valores provisionales pueden utilizarse para construir el prototipo, identificándolos como tales y centralizándolos en configuración.
- Si falta un recurso o documento, informar con su ruta esperada. Se permiten recursos temporales claramente identificados para pruebas técnicas, nunca como sustitutos definitivos.

## 2. Tecnologías y restricciones

- HTML5, CSS y JavaScript puro con módulos ES (`import` / `export`).
- Canvas 2D para escenario, personajes y efectos; DOM/CSS para interfaz cuando convenga.
- JSON o módulos de datos independientes para estadísticas y movimientos.
- API nativas del navegador para entrada y audio.
- Sin motores, frameworks, dependencias de producción, backend ni servicios externos en la demo inicial. No introducir herramientas de compilación sin necesidad y aprobación.
- Prototipo: resolución lógica 1280 × 720, 16:9, simulación fija a 60 Hz y renderizado con `requestAnimationFrame`, según las propuestas del GDD.
- Ejecutar por HTTP local. Mantener compatibilidad con navegadores modernos y despliegue estático; no usar rutas absolutas del equipo, credenciales ni enlaces privados de Drive como recursos de ejecución.

## 3. Organización propuesta

Adaptar al repositorio existente si ya tiene una estructura funcional. No mover ni sobrescribir recursos originales innecesariamente.

```text
THEO_KOMBAT/
  AGENTS.md
  GDD.md
  README.md
  ROADMAP.md                 # opcional; no duplicar reglas del GDD
  index.html
  css/styles.css
  js/
    main.js                  # arranque y carga inicial
    game.js                  # bucle y coordinación de partida
    controls.js              # entrada por jugador
    fighter.js               # estado y comportamiento común
    physics.js               # movimiento, gravedad y límites
    combat.js                # impactos, daño y reglas de combate
    animations.js            # secuencias y fotogramas
    renderer.js              # dibujo en Canvas
    ui.js                    # HUD y resultados
    audio.js                 # sonido cuando corresponda
    abilities/               # comportamientos particulares cuando se necesiten
  data/
    settings.json
    kevin.json
    felipe.json
  assets/
    characters/kevin/
    characters/felipe/
    stages/
    effects/
    sounds/
    music/
    ui/
  docs/                      # fichas y brief originales
  tests/                     # pruebas según la fase
```

Crear solo los módulos necesarios para la fase actual. Evitar archivos vacíos, clases genéricas innecesarias y duplicación de reglas. Separar la simulación del renderizado y la entrada. Mantener una implementación común de luchadores, con datos por personaje y lógica particular de habilidades cuando sea necesaria.

## 4. Bucle, controles y estados

- Un único bucle `requestAnimationFrame` coordinado por el sistema central. Usar acumulador y paso fijo de 1/60 s para actualizar la simulación; limitar recuperación de tiempo acumulado tras pausas largas. No aplicar daño ni movimiento desde el dibujo.
- Guardar tiempos de diseño en segundos y convertirlos de forma consistente. No basar duración o velocidad en FPS de renderizado.
- Distinguir teclas mantenidas de pulsaciones nuevas; no repetir ataques por repetición automática del teclado. Limpiar entradas al perder foco y pausar la simulación; al reanudar, reiniciar la referencia temporal para evitar saltos.
- Configurar controles provisionales del GDD: P1 A/D, W, F, G, S, R, T; P2 flechas izquierda/derecha, arriba, J, K, abajo, U, I (movimiento, salto, puño, patada, bloqueo, especial, super).
- Usar estados explícitos y transiciones controladas: reposo, caminar, salto, bloqueo (preparación, activo, recuperación), ataque (preparación, activo, recuperación), daño, caída, levantamiento, aturdimiento, victoria y derrota. Combos cerrados: conservar las rutas exclusivas de prueba y los tres universales autorizados después (rápido, alcance, rechazo defensivo). Preparar entrada tras impacto confirmado, ejecutar cancelación solo desde recuperación, en ventana configurada, nunca por fallo/guardia; finalizador sin nueva cancelación. El prefijo compartido de Felipe reserva el derribo hasta decidir si continúa. Derribo protegido y oportunidad defensiva antes de otro contacto. Ver data/combos.js y docs/COMBOS.md.
- Centralizar orientación, límites del escenario y separación física. No permitir acciones incompatibles ni introducir cancelaciones, ataques aéreos, agacharse u otras acciones no aprobadas.

## 5. Reglas de combate que se deben preservar

- Defensa limitada a 0–100: `dañoRecibido = dañoBase * (1 - defensa / 200)`.
- Con bloqueo activo, multiplicar el daño restante por `0.25`. No confundir bloqueo con invulnerabilidad.
- Usar daño base y tiempos de las fichas provisionalmente; no volver a multiplicarlos por daño general ni velocidad de ataque hasta definir sus fórmulas. Conservar decimales internamente y limitar vida y energía a sus intervalos válidos.
- Energía actual aprobada en Pendientes_sistema_de_energia.md: recarga pasiva 1/s solo en combate activo; puño directo +3, patada directa +5, básico contra guardia +1, bloquear +3 y recibir daño directo +2. Especial cuesta 25; super requiere barra completa y la vacía. Rechazo defensivo cuesta 15 y no genera energía por la patada. Pagar al iniciar incluso si falla. Mantener capacidad 200 y estadísticas originales. Una recompensa por ejecución/objetivo; en multigolpe defensivo cuenta el primer contacto. Combo ofensivo completado +10 una vez, solo al conectar finalizador y derribar. Comprobar fondos antes del especial sin anticipar ese bonus. Ver docs/ENERGIA.md y COMBOS.md.
- Hitbox para daño, hurtbox para recepción y pushbox para separación. Activar impactos solo en ventanas de simulación definidas. Registrar impactos por ejecución y objetivo; no aplicar daño cada fotograma. Las animaciones y efectos no son por sí solos colisiones.
- Kevin: Impacto sísmico se evita saltando y empuja 4.5% al bloquear según GDD §5 y docs/PRESION-COMBATE.md. Bebote imparable se detiene al contacto o al agotar distancia (hasta 65% de arena), expulsa hasta 35% limitado por bordes; aturdimiento de 1.5 s después del levantamiento, no acumulable. Bloqueado: sin expulsión ni aturdimiento. Sin invulnerabilidad; recuperación incluso si falla.
- Felipe: Cabeza caliente empuja ligeramente solo si conecta sin bloqueo, sin aturdimiento extra. Huracán Quaker avanza como máximo media arena, hasta cuatro impactos de 75 separados por 0.20 s; último impacto empuja si no se bloquea. Sin invulnerabilidad.
- No inventar reglas definitivas de prioridad simultánea, interrupciones, alcance en píxeles, hitstun o cruce de luchadores. Si una fase necesita valores temporales, configurarlos, documentar el supuesto y señalarlo para revisión.

## 6. Sprites y recursos

El inventario de Drive contiene PNG por acción; las agrupaciones antiguas de spritesheets descritas en fichas no garantizan el formato real. Antes de implementar animaciones definitivas:

1. Inspeccionar los PNG realmente disponibles: dimensiones, transparencia, fotogramas, orden, márgenes y orientación.
2. Mantener originales intactos; guardar derivados separados si se requiere recorte. No deformar ni rediseñar personajes.
3. Registrar en manifiestos ruta, rectángulo fuente de cada frame, anclaje en pies, escala, duración y modo de repetición. No asumir cuadrícula uniforme sin verificarla.
4. Mantener proporciones entre luchadores, evitar saltos visuales y reflejar horizontalmente cuando corresponda. No mezclar coordenadas de textura con coordenadas de colisión.
5. Cargar y comprobar recursos antes de iniciar partida; informar archivos ausentes o inválidos. No ocultar errores de carga.
6. Reposo y caminar en bucle; acciones según estados; sostener pose activa del bloqueo. Sincronizar eventos de impacto con animación y simulación.

Usar recursos propios o autorizados. No publicar imágenes, voces ni marcas sin comprobar autorización; no subir documentos privados o fotos de referencia innecesarias a un repositorio público.

## 7. Fases de implementación

| Versión | Entrega | Aceptación |
|---|---|---|
| v0.0.1 | Base técnica | Canvas, escenario temporal, bucle fijo, entrada, cargador de imágenes y diagnóstico FPS |
| v0.0.2 | Personajes | Kevin y Felipe visibles; caminar, saltar, orientar y animar correctamente |
| v0.0.3 | Combate básico | Puño, patada, colisiones, bloqueo, daño y recuperación |
| v0.0.4 | Combate avanzado | Especiales, supers, energía, empuje, caída, levantamiento y aturdimiento |
| v0.0.5 | Partida completa | Dos jugadores locales, HUD, temporizador, KO, resultado y reinicio |
| v0.1.0 | Demo | Combate estable, recursos preparados, efectos básicos y pruebas de balance |

Implementar únicamente la fase solicitada. No adelantar IA, red, cuentas, selección avanzada, personajes adicionales ni menús completos. La fase inicial no necesita implementar ataques ni habilidades.

## 8. Pruebas y calidad

- Probar mediante navegador real cuando el entorno lo permita; comprobar consola, carga de recursos, entrada, cambio de foco y estabilidad temporal. No afirmar que se ejecutaron pruebas que no se realizaron.
- Añadir pruebas automatizadas de funciones puras cuando sea viable sin dependencias de producción. Preferir pruebas reproducibles y comandos documentados.
- Casos de referencia al llegar a las fases pertinentes:
  - Puño Kevin → Felipe: 66 sin bloqueo, 16.5 bloqueado.
  - Puño Felipe → Kevin: 33 sin bloqueo, 8.25 bloqueado.
  - Recarga pasiva 1/s: solo ella tarda 200 s hasta 200; contactos aceleran carga. Especial rechaza con menos de 25 y paga una vez; super consume al activar, incluso si falla.
  - Huracán Quaker no supera cuatro impactos; cada impacto solo una vez por objetivo.
  - Bebote imparable bloqueado no expulsa ni aturde; aturdimiento posterior al levantamiento.
  - Impacto sísmico esquivable por salto, con empuje de 4.5% al bloquear.
  - No atravesar bordes ni cuerpos en suelo; recuperar estados tras fallo; reiniciar vida, energía, tiempo, estados, entradas y registros de impactos.
  - Comparar simulación con distintas tasas de renderizado; evitar daño dependiente del FPS.
- Registrar limitaciones y riesgos de balance sin modificar valores automáticamente. Tras el ajuste aprobado, Kevin tiene vida efectiva 2375 frente a aproximadamente 1303.03 de Felipe sin bloqueo. Ver docs/BALANCE-KEVIN-FELIPE.md.

## 9. Flujo de trabajo y entrega

1. Leer documentación y cambios existentes; preservar modificaciones del usuario.
2. Identificar objetivo, archivos afectados y criterios de aceptación de la fase.
3. Realizar cambios pequeños, legibles y relacionados con la tarea. Nombres de código consistentes en inglés; documentación de proyecto en español. Comentar decisiones no evidentes.
4. Ejecutar las pruebas disponibles y revisar el diff. No borrar archivos ajenos ni revertir cambios del usuario. No hacer commits, push, publicación ni cambios destructivos sin autorización.
5. Actualizar README con instrucciones reproducibles de ejecución y pruebas. Registrar decisiones provisionales y pendientes sin reescribir el GDD como si fueran aprobadas.
6. Entregar un resumen en español: fase, archivos modificados, funcionalidades, pruebas realmente ejecutadas y resultado, limitaciones, supuestos y siguiente paso recomendado.

Para desarrollo local, si Python está disponible, se puede ejecutar `python -m http.server 8000` desde la raíz y abrir `http://localhost:8000`. Documentar alternativas si el entorno no dispone de Python. No usar `file://` como método principal para módulos y JSON.

## 10. Primera tarea autorizable: v0.0.1

Cuando el usuario solicite iniciar la programación, crear o adaptar la base técnica: HTML, CSS, Canvas 1280 × 720, bucle fijo de 60 Hz, entrada de ambos jugadores, cargador de imágenes, escenario temporal e indicador FPS. Verificar apertura por HTTP, redimensionamiento, entrada y pérdida de foco. Si faltan sprites, no inventar rutas ni afirmar que se han importado; usar figuras de depuración si hace falta. Terminar la fase con instrucciones de ejecución y resultados de pruebas. No comenzar el combate hasta nueva indicación.

Este documento establece convenciones técnicas propuestas; las decisiones creativas pendientes siguen pendientes en GDD.md.
