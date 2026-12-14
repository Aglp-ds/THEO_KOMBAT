# THEO KOMBAT
## Game Design Document (GDD)

**Versión:** 0.1 — diseño inicial  
**Fecha:** 6 de diciembre de 2026  
**Estado:** borrador para aprobación y desarrollo del prototipo  
**Plataforma:** navegador web  
**Género:** peleas 2D, uno contra uno

> Este documento define qué debe hacer el juego. Los detalles de implementación y las instrucciones de trabajo de Codex se establecerán en AGENTS.md. Las reglas procedentes de las fichas se conservan; las propuestas y decisiones pendientes se identifican expresamente. No se deben convertir valores provisionales en reglas definitivas sin aprobación.

## 1. Visión del juego

THEO KOMBAT es un videojuego de peleas 2D cuyos luchadores están inspirados en personas reales. Cada personaje refleja su apariencia, personalidad, expresiones y características distintivas mediante un estilo de combate ficticio, animaciones y habilidades propias.

El objetivo inicial es ofrecer enfrentamientos accesibles, con controles directos, personajes diferenciados y un equilibrio entre ataque, defensa, movilidad y uso del super. La primera demo enfrentará a Kevin (Bebote) y Felipe (Coronel Quaker).

### Pilares de diseño

- Identidad: los personajes deben resultar reconocibles por su aspecto, frases y habilidades.
- Accesibilidad: acciones directas, sin combinaciones de teclas obligatorias.
- Variedad: cada luchador tiene fortalezas y debilidades propias.
- Claridad: las animaciones y efectos deben comunicar cuándo se prepara, ejecuta y recupera un ataque.
- Expansión: los nuevos luchadores reutilizarán las reglas generales de combate.

## 2. Alcance de la primera demo (v0.1.0)

**Propuesta inicial de alcance:** dos personajes, un escenario de prueba, combate local de dos jugadores en el mismo dispositivo, controles de teclado, barras de vida y energía, temporizador, KO, victoria y reinicio. Incluir animaciones y habilidades particulares de ambos personajes; sonidos y efectos básicos en la fase de pulido.

Fuera del alcance inicial: juego en línea, cuentas, ranking, campaña, IA, tienda, nuevos personajes, escenarios adicionales y cinemáticas. No se requieren agarres, combos exclusivos, contraataques, finishers ni pasivas. No se introducirán por defecto acciones adicionales como agacharse o correr manualmente.

## 3. Flujo de partida (propuesta)

Ampliación de pantallas autorizada por el usuario el 6 de diciembre de 2026:
inicio con THEO KOMBAT y botón «Jugar» → modos → «Dos jugadores» → selección
de Kevin y Felipe por turnos. Se sortea si empieza P1 o P2. «Jugar solo» se
muestra como próximo y permanece sin implementar. Al completar la selección
se inicia la partida existente. En esta implementación cada personaje se elige
una vez; los controles pertenecen al jugador y la revancha conserva su elección.
Esta ampliación no cambia las reglas de combate ni autoriza otra versión.

Ampliación posterior autorizada en este chat: modo «Jugar solo» contra la
computadora. P1 elige Kevin o Felipe y CPU usa al otro, con los mismos datos,
movimientos, energía y reglas de partida. Una dificultad inicial provisional;
sin cambios de estadísticas ni nueva versión. Se mantienen dos jugadores y
selección por sorteo en su modo. Parámetros de decisión en data/ai.js y
documentación de comportamiento/pruebas en docs/SOLO.md. Esta autorización
sustituye la exclusión inicial de IA únicamente para este rival local.

1. Iniciar una partida local con Kevin y Felipe.
2. Mostrar nombres, barras y una señal de inicio.
3. Los jugadores se desplazan, atacan, bloquean, saltan y utilizan sus habilidades.
4. La partida termina por KO o por agotamiento del tiempo.
5. Mostrar victoria y derrota, y permitir reiniciar.

Para la primera demo se propone una sola ronda de 99 segundos, vida completa y energía cero al comenzar. Al agotarse el tiempo, gana quien conserve mayor porcentaje de su vida máxima; si ambos porcentajes son iguales o hay KO simultáneo, empate. Estas reglas, la cantidad de rondas y la duración definitiva están pendientes de aprobación. La simulación se detiene al terminar la partida.

## 4. Controles

Acciones comunes confirmadas: puñetazo, patada, bloqueo, salto, especial y super, además de desplazamiento horizontal. El bloqueo se sostiene mientras se mantiene pulsado. No hay comandos de varias teclas obligatorios.

Asignación provisional para teclado:

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Izquierda / derecha | A / D | Flechas izquierda / derecha |
| Salto | W | Flecha arriba |
| Puñetazo | F | J |
| Patada | G | K |
| Bloqueo | S | Flecha abajo |
| Especial | R | U |
| Super | T | I |

Propuesta: los ataques se activan por pulsación, no por repetición automática del teclado. Los mandos y controles táctiles quedan para una fase posterior. Verificar pulsaciones simultáneas en teclados reales.

## 5. Sistema de combate

### Ampliación jugable del 14 de diciembre de 2026

Prototipo solicitado para evaluar el ritmo. Los parámetros quedan pendientes
de prueba humana. Se conservan estadísticas, daño base, poses y rutas.

- Doble toque horizontal en 0.25 s desde reposo o marcha. Avance de 120 o
  retirada de 96 unidades en 0.15 s más 0.10 s de recuperación vulnerable.
- Una pulsación nueva de guardia mantenida puede proteger un contacto durante
  0.10 s, incluida la preparación de Felipe. Anula el daño y reduce dos pasos
  de reacción, con mínimo de uno. El empuje se conserva. El impulso y el bloqueo
  perfecto tienen recargas separadas de 0.50 s desde el inicio de cada intento.
  Parámetros en `data/techniques.js`.
- Al conectar, la sesión conserva pulsaciones y detiene el combate a 60 Hz
  durante 3 pasos para puño, 5 para patada, 7 para especial, 8 para finalizador
  confirmado y 10 para super. Huracán usa 2 en sus primeros tres impactos.
  Guardia normal y perfecta usan 1 y 4. Los contactos simultáneos usan el mayor.
  Un KO resuelve la ronda inmediatamente y ralentiza la presentación final.
  `data/impact.js` regula las pausas, sacudidas y efectos. Reducir movimiento
  conserva el ritmo jugable y elimina sacudidas, estelas y cámara lenta.
- La CPU observa ataques repetidos y cambia sus respuestas y ritmo de decisión.
  Ver [modo solo](docs/SOLO.md). El super usa una barra independiente según §5.4.

**Ampliación posterior autorizada:** se implementan empuje por impacto y
bloqueo, retroceso del atacante cuando el defensor llega al borde, y hitstun/
blockstun provisionales por movimiento. Por decisión explícita del usuario,
Impacto sísmico ahora empuja también al bloquearse (4.5% del ancho jugable),
reemplazando la excepción anterior indicada más abajo en este documento y en
la ficha original. Detalles y límites en [docs/PRESION-COMBATE.md](docs/PRESION-COMBATE.md).

Corrección solicitada el 9 de diciembre de 2026 por golpes visualmente lejanos de
ambos luchadores: cámara común para arte y geometría. Alcance técnico provisional
de la patada de Felipe 90 y de su puño 98 (ancho de hitbox desde offset 30),
acotados por las poses activas. Sustituyen 160 y 100 respectivamente, sin cambiar
daños ni tiempos de fichas. Evidencia y límites en docs/ALCANCE.md.

### 5.1 Estadísticas

| Estadística | Función |
|---|---|
| Vida máxima | Puntos de vida disponibles |
| Daño (0–100) | Potencia general; fórmula pendiente |
| Defensa (0–100) | Reducción permanente del daño |
| Energía máxima | Coste del super |
| Velocidad de desplazamiento | Rapidez horizontal |
| Velocidad de ataque | Rapidez de ejecución |
| Altura de salto | Altura máxima |

Los valores de personajes son provisionales para balance. En el prototipo se propone utilizar directamente el daño base y los tiempos de ejecución/recuperación de cada movimiento, sin multiplicarlos todavía por las estadísticas generales de daño y velocidad de ataque. La conversión de movimiento, salto y alcance a unidades del escenario se definirá mediante pruebas.

### 5.2 Daño, defensa y bloqueo (reglas existentes)

Por cada 2 puntos de defensa se reduce el daño recibido un 1%, con un máximo del 50%.

```text
Daño recibido = daño del ataque × (1 − defensa / 200)
Daño bloqueado = daño del ataque × (1 − defensa / 200) × 0.25
```

El bloqueo reduce un 75% adicional del daño restante, no elimina todo el daño. Ejemplo: un ataque de 80 contra defensa 35 inflige 66 sin bloqueo y 16.5 con bloqueo. Propuesta técnica: conservar decimales internamente, limitar la vida al intervalo de cero a vida máxima y redondear solo para mostrarla. El criterio definitivo de redondeo se decidirá en pruebas.

### 5.3 Ataques y recuperación

Cada ataque define nombre, ejecución, daño base, alcance, tiempo de ejecución, recuperación y animación. El especial consume 25 de energía, según la ampliación de energía aprobada el 9 de diciembre de 2026. Los tiempos de preparación, contacto y recuperación deben sincronizarse con las animaciones.

Ampliación de combos: se mantienen las rutas exclusivas de prueba Kevin
puño→patada→especial y Felipe puño→puño→patada→especial. El 10 de diciembre se
autorizaron los tres combos universales del documento
[Combos_definidos_THEO_KOMBAT.md](docs/Combos_definidos_THEO_KOMBAT.md):
rápido (puño→puño→patada), de alcance (patada→puño→patada) y defensivo
(bloqueo exitoso→patada de rechazo). La siguiente tecla puede anticiparse tras
un impacto directo y la ventana de recuperación es 0–0.25 s. El rápido de Felipe
comparte prefijo con su ruta exclusiva: se reserva el derribo de la patada hasta
decidir si continúa con el especial. Empuje intermedio 1%, final ofensivo 25%
y rechazo 30%, con transferencia inversa en esquina. Caída 0.6 s, levantamiento
0.4 s y protección hasta actuar más 0.20 s. Finalizador sin nueva cancelación;
bonus +10 solo para combos ofensivos completados, nunca para el rechazo. Supers
fuera de combos. Valores de prototipo, sin escalado de daño ni cambios de
estadísticas. Detalles y pruebas: docs/COMBOS.md.

No hay ataques aéreos. El daño solo se aplica en la ventana activa, una vez por
ejecución salvo multigolpe definido. Los hitstun/blockstun ordinarios se conservan:
no se concede inmovilización extra para garantizar la cadena; el defensor puede
escapar o bloquear entre movimientos si recupera control. Un combo cortado
conserva la recuperación normal y no da derribo ni bonus gratuitos.

### 5.4 Energía y super en el prototipo

- Diseño de partida: [Pendientes_sistema_de_energia.md](docs/Pendientes_sistema_de_energia.md), que sustituye 5/s y especial gratuito. Valores provisionales; fichas originales intactas.
- La energía se recarga a 1/s durante combate activo y mediante recompensas fijas: puño directo +3, patada directa +5, básico contra guardia +1, bloquear +3, bloqueo perfecto +8 y recibir daño directo +2.
- Cada luchador tiene su energía máxima propia, que equivale al coste de su super.
- El super solo se activa con la barra llena y la vacía al activarse, incluso si falla (fichas de Kevin y Felipe).
- Especial cuesta 25 al iniciar, incluso si falla; no se activa sin fondos. El super cuenta con una barra independiente de 0–200 que gana 1/s, +6 al conectar, +2 contra guardia, +4 al bloquear o +5 al recibir daño directo. Ver excepciones en [ENERGIA.md](docs/ENERGIA.md). Especial y super no dan energía al atacante al conectar. Fallar no recompensa.
- Una recompensa por ejecución/objetivo. En supers multigolpe, el primer contacto válido concede al defensor +8 por bloqueo perfecto, +3 si bloquea normalmente o +2 si recibe directo, una sola vez aunque cambie su guardia después.
- El bonus de combo ofensivo completo es +10 al conectar finalizador y derribar. La patada de rechazo defensiva no lo recibe ni genera energía por su impacto. No se anticipa el bonus para pagar el especial.
- Solo la recarga pasiva tarda 200 s desde cero; en una ronda de 99 s no basta para el super. Contactos válidos aceleran la carga. Métricas y pruebas en docs/ENERGIA.md.

`Tiempo de recarga = energía máxima / energía por segundo`

Propuesta: iniciar cada partida con energía cero, limitar la recarga a la capacidad máxima y recargar solo durante el combate activo.

### 5.5 Movimiento, estados y colisiones (propuesta técnica de diseño)

- Desplazamiento horizontal, salto con gravedad, aterrizaje y límites del escenario.
- Los personajes miran hacia su rival; definir el momento de actualización de orientación durante ataques.
- Estados: reposo, caminar, salto, bloqueo (preparación/activo/recuperación), ataque (preparación/activo/recuperación), daño, caída, levantamiento, aturdimiento, victoria y derrota.
- Hitbox: zona activa de daño. Hurtbox: zona que recibe daño. Pushbox: separación física entre luchadores.
- Los efectos visuales no determinan por sí mismos el daño ni el empuje.
- Definir tamaños, posiciones, intervalos activos, empuje normal y reglas de cruce durante las pruebas. Evitar atravesar al rival en el suelo salvo una regla expresa.

## 6. Luchadores iniciales

### 6.1 Estadísticas vigentes

El [ajuste de balance aprobado](docs/BALANCE-KEVIN-FELIPE.md) sustituye la vida
original de las fichas (1500 y 1000). La CPU de Felipe reduce sus intervalos de
decisión un 10 %. El cambio de ritmo solo se aplica al control por computadora.

| Estadística | Kevin | Felipe |
|---|---:|---:|
| Vida máxima | 1425 | 1075 |
| Daño | 85 | 65 |
| Defensa | 80 | 35 |
| Energía máxima | 200 | 200 |
| Velocidad de desplazamiento | 35 | 85 |
| Velocidad de ataque | 45 | 90 |
| Altura de salto | 40 | 80 |

### 6.2 Kevin — Bebote

**Identidad:** tranquilo y bromista, amigo de todos; disfruta la música, los videojuegos clásicos y la televisión antigua. Robusto, alto, cabello colocho; suéter negro, pants negros y reloj digital.

**Estilo:** luchador cuerpo a cuerpo resistente y pesado, gran daño, poca velocidad.

| Acción | Nombre | Daño base | Alcance | Ejecución / recuperación |
|---|---|---:|---|---|
| Puñetazo | Puño pesado | 80 | Corto | 0.25 s / 0.30 s |
| Patada | Patada de Bebote | 110 | Corto-medio | 0.40 s / 0.40 s |
| Bloqueo | — | — | — | Sostenido / 0.15 s |
| Salto | — | — | — | 0.65 s / 0.15 s |
| Especial | Impacto sísmico | 150 | Medio | 0.60 s / 0.50 s |
| Super | Bebote imparable | 350 | Hasta 65% del escenario | 0.40 s preparación + hasta 0.80 s carrera / 0.80 s |

**Impacto sísmico:** levanta un pie y golpea el suelo, creando una onda expansiva que empuja ligeramente a un rival cercano. El daño se activa al pisotón. Puede bloquearse o esquivarse saltando; si se bloquea empuja 4.5% del ancho jugable según la actualización de §5.

**Bebote imparable:** embestida que se detiene al primer contacto o al agotar su distancia. Desplaza al rival hasta el 35% del ancho del escenario, limitado por sus bordes. Tras caída y levantamiento, el rival queda aturdido 1.5 s; el aturdimiento no se acumula. Si bloquea, recibe daño reducido sin expulsión ni aturdimiento. Si salta por encima, evita el impacto. Kevin no tiene invulnerabilidad y debe recuperarse incluso si falla.

**Animaciones y sonido:** pasos pesados, giro de torso al puñetazo, protección con antebrazos, polvo y vibración en el especial, estela y destello en el super, estrellas de aturdimiento. Saluda al ganar y cae sentado al perder. Voz al recibir daño: «Cerote». Introducción: «Q onda mucha». Victoria: «Todo boat».

### 6.3 Felipe — Coronel Quaker

**Identidad:** expresivo, explosivo y amigo fiel. Delgado, cabello levantado, chompa de Ferrari y camisa metida en el pantalón.

**Estilo:** luchador ligero y agresivo, rápido para acercarse y retirarse, menos resistente y vulnerable al fallar ataques fuertes.

| Acción | Nombre | Daño base | Alcance | Ejecución / recuperación |
|---|---|---:|---|---|
| Puñetazo | Puño impaciente | 55 | Corto | 0.15 s / 0.20 s |
| Patada | Patada del Coronel | 80 | Medio | 0.25 s / 0.25 s |
| Bloqueo | — | — | — | 0.10 s preparación, sostenido / 0.10 s |
| Salto | — | — | — | 0.75 s / 0.10 s |
| Especial | Cabeza caliente | 125 | Corto | 0.25 s / 0.35 s |
| Super | Huracán Quaker | 300 (4 × 75) | Medio-largo | 0.40 s preparación + 0.80 s giro / 0.70 s |

**Cabeza caliente:** cabezazo rápido hacia delante, con empuje ligero si conecta sin bloqueo y sin aturdimiento adicional. Puede bloquearse o esquivarse saliendo de alcance. Si falla, conserva su recuperación.

**Huracán Quaker:** tornado humano que avanza hasta la mitad del ancho del escenario como máximo, limitado por los bordes. Hasta cuatro impactos de 75, separados por 0.20 s, cada uno aplicado una sola vez. El último empuja si conecta sin bloqueo. Puede bloquearse o esquivarse saliendo de su trayectoria. Sin invulnerabilidad. El daño total indicado es previo a defensa y bloqueo.

**Animaciones y sonido:** guardia inquieta, pasos rápidos, cabezazo con destello, remolino y líneas de velocidad para el super. Retrocede con sorpresa al recibir daño, señala hacia sí mismo al ganar y cae sentado con manos en la cabeza al perder. Introducción: «muy bien mijo ora de pelear». Victoria: «Quien es el papi».

## 7. Dirección visual, recursos y audio

La estética inicial aprovechará los sprites 2D existentes. No se sustituirán los diseños sin aprobación. La carpeta de Drive contiene PNG separados por acciones para ambos personajes: reposo, caminar, puñetazo, patada, bloqueo, salto, recibir daño, caída, levantarse, victoria, derrota, especial y super.

Requisitos de preparación:

- Verificar transparencia real, dimensiones, orden y número de fotogramas de cada PNG.
- Recortar cuadros y definir un anclaje coherente en los pies; conservar proporciones y diferencias físicas de los luchadores.
- Mantener escala coherente entre personajes y reflejar horizontalmente cuando corresponda.
- Registrar las regiones, duración y repetición de cada animación en un manifiesto de recursos.
- Reproducir reposo y caminar en bucle; reproducir acciones y reacciones según su estado. Sostener la pose activa de bloqueo hasta soltar el control.
- No dibujar al rival dentro de un ataque; aplicar efectos, desplazamientos y daño por código.

Las fichas todavía describen agrupaciones antiguas de spritesheets (y Felipe indica que eran planificación), mientras que el inventario actual contiene PNG por acción. El inventario técnico debe basarse en los archivos reales una vez inspeccionados, no en las agrupaciones antiguas. No se han comprobado visualmente los fotogramas en esta revisión.

**Escenario inicial (propuesta):** fondo provisional sencillo, suelo plano, límites laterales y espacio suficiente para probar todos los alcances. Tema, arte definitivo y dimensiones de arena pendientes.

**Audio:** golpes graves para Kevin, golpes rápidos para Felipe, efectos de especiales y supers, voces de introducción/victoria y efectos arcade originales. Usar recursos propios o autorizados. Música, grabaciones y volumen definitivo pendientes. Obtener permiso de las personas representadas antes de publicar; revisar derechos de marcas, imágenes y voces si se distribuye el juego.

## 8. Interfaz y experiencia de usuario

Propuesta de HUD: vida de ambos jugadores en la parte superior, nombres, temporizador central, barras de energía en la parte inferior, indicación de super listo, mensajes de inicio y KO, resultado y botón de revancha. Las barras de vida se representan en porcentaje de la capacidad de cada personaje. No depender únicamente del color para indicar estados.

La primera demo puede iniciar directamente en la arena. Menú principal, selección de personaje y opciones completas serán posteriores. La interfaz debe adaptarse al tamaño de ventana manteniendo la relación de aspecto; no se promete jugabilidad táctil inicial.

## 9. Plataforma y restricciones técnicas

Decisión acordada: juego web sin motor externo. HTML5, CSS, JavaScript puro con módulos ES y Canvas 2D. Datos separados del código (JSON u otra estructura de datos equivalente); audio mediante API nativa del navegador. No se necesita backend para el combate local.

Propuestas técnicas: resolución lógica 1280 × 720, relación 16:9, simulación con paso fijo de 60 Hz y renderizado mediante requestAnimationFrame. Mantener los tiempos en segundos en los datos, convertirlos de forma consistente en la simulación. Pausar al perder el foco y limpiar las teclas pulsadas. Servir el juego por HTTP local durante el desarrollo para cargar módulos y recursos; publicación estática posterior.

Arquitectura orientativa: un sistema de simulación, entrada, luchadores, combate, animaciones, renderizado, interfaz y audio. Reutilizar lógica común y separar parámetros particulares. La estructura exacta y pruebas de código se documentarán en AGENTS.md; no son parte de las reglas creativas.

## 10. Hoja de ruta y criterios de aceptación

| Versión | Objetivo | Criterio de aceptación |
|---|---|---|
| v0.0.1 | Base técnica | Canvas visible, escenario provisional, bucle estable, entrada y carga de recursos verificables |
| v0.0.2 | Personajes | Kevin y Felipe se renderizan, caminan, saltan y cambian orientación sin desplazamientos visuales indebidos |
| v0.0.3 | Combate básico | Puño, patada, defensa y bloqueo aplican daño correcto; colisiones, recuperación y reacción funcionan |
| v0.0.4 | Combate avanzado | Cuatro habilidades propias, energía, empuje, caída, levantamiento y aturdimiento reproducen las fichas |
| v0.0.5 | Partida completa | Dos jugadores locales, HUD, temporizador, KO, victoria, derrota y reinicio sin estados residuales |
| v0.1.0 | Demo | Partida completa estable, sprites preparados, efectos básicos y pruebas de balance; errores críticos corregidos |

El desarrollo se hará por versiones. No incorporar sistemas fuera del alcance sin una decisión explícita. Probar cada fase antes de avanzar.

## 11. Pruebas y equilibrio

- Un puño de Kevin (80) contra Felipe (defensa 35) debe infligir 66, o 16.5 si bloquea, usando daño base directamente.
- Un puño de Felipe (55) contra Kevin (defensa 80) debe infligir 33, o 8.25 si bloquea.
- Energía inicial cero y recarga pasiva 1/s solo en combate activo. Recompensas por acción una vez, costes de especial 25 y super barra completa; consumir al activar incluso si falla.
- Huracán Quaker debe aplicar como máximo cuatro impactos; nunca daño repetido por cada fotograma de renderizado.
- Bebote imparable bloqueado no debe expulsar ni aturdir; sin bloqueo el aturdimiento empieza después del levantamiento.
- Impacto sísmico debe poder evitarse con salto y empujar 4.5% del ancho jugable si se bloquea.
- Comprobar que no se atraviesen los límites, que los estados se recuperen tras ataques fallidos y que el reinicio restablezca toda la partida.
- Verificar que el daño y movimiento no dependan de la tasa de renderizado y que la pérdida de foco no deje teclas atascadas.

La vida efectiva de Kevin ante daño sin bloquear es 1425 / 0.60 = 2375 y la de Felipe es 1075 / 0.825 ≈ 1303.03. Medir duración de enfrentamientos, porcentaje de victorias, frecuencia de bloqueo, uso del super y castigo de ataques fallidos. No alterar estadísticas automáticamente.

## 12. Registro de decisiones pendientes

| Decisión | Estado / propuesta para pruebas |
|---|---|
| Fórmula de daño general | Pendiente; usar daño base provisionalmente |
| Velocidad de ataque general | Pendiente; usar tiempos de las fichas |
| Movimiento, altura y alcance | Convertir escalas a unidades lógicas con pruebas |
| Ventanas activas, hitstun, interrupciones y empuje | Pendientes de especificar según animaciones y pruebas |
| Bloqueo direccional y ataques aéreos | Pendientes; no añadir acciones no documentadas |
| Reglas de impacto simultáneo y cruce | Pendientes |
| Redondeo de daño | Propuesta: decimales internos |
| Recarga de energía | 1/s y recompensas fijas aprobadas; valores provisionales; inicio en cero |
| Rondas, tiempo y desempate | Propuesta: una ronda, 99 s, porcentaje de vida |
| Controles | Asignación provisional de la sección 4 |
| Arte de escenario, retratos y audio | Pendientes de selección o verificación |
| Sprites | Archivos existentes; auditoría técnica pendiente |
| Consentimiento y recursos de terceros | Verificar antes de publicar |

## 13. Fuentes del proyecto

- [THEO_KOMBAT — carpeta de Drive](https://drive.google.com/drive/folders/1vzL-jYPYwblR7c9gADdyHqz-IKSm5p5x)
- [Brift para personajes.md — reglas generales](https://docs.google.com/document/d/1UWrLfRmiP9nF4P8EywNgnUv2Di6_5M9s/edit)
- [Formulario para personajes.md — plantilla](https://docs.google.com/document/d/11YJTTSqkkPihJC6Z0GQrETzHaLmq2mPI/edit)
- [Kevin.md — ficha de luchador](https://docs.google.com/document/d/18p54U6bO5Q6K8EUnkzNle2y2TpfZRuT0/edit)
- [Felipe.md — ficha de luchador](https://docs.google.com/document/d/1vDdPSXu8tGusV9qY1H-8ORnYQ7BzYBdj/edit)
- [Sprites Kevin](https://drive.google.com/drive/folders/1GoTF0Q4CBez4ccNLZ-YORSOtF6Zih79f)
- [Sprites Felipe](https://drive.google.com/drive/folders/1AQ869ssxM4QZ-GHUrgocy3xpQKTazQEM)

Las fichas contienen los detalles individuales originales. El Brift contiene las reglas compartidas; el formulario es una plantilla y no sustituye dichas reglas. Si existe una contradicción, registrar la discrepancia y solicitar decisión de diseño antes de fijar una mecánica definitiva. Este GDD es un documento vivo: actualizarlo cuando se aprueben cambios y conservar su historial en el repositorio.
