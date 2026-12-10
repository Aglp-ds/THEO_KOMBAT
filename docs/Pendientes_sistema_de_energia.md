# THEO KOMBAT — Pendientes del sistema de energía

**Estado:** diseño aceptado; pendiente de programación, pruebas y balance. Valores provisionales.

## 1\. Objetivo

Sustituir la recarga exclusivamente automática (5 puntos/s) por una economía compartida entre especiales y supers, que premie la participación activa y los combos. Las cantidades de energía son fijas, independientes del daño. El jugador decide entre gastar energía en un especial o ahorrar para el super.

## 2\. Generación de energía

| Acción | Energía obtenida |
| :---- | ----: |
| Recarga automática | \+1 por segundo |
| Puñetazo conectado sin bloqueo | \+3 |
| Patada conectada sin bloqueo | \+5 |
| Golpear la guardia rival con un ataque básico | \+1 |
| Bloquear un ataque | \+3 |
| Recibir daño directo | \+2 |
| Completar un combo autorizado | \+10 adicionales |
| Conectar un especial o super (atacante) | 0 |
| Fallar un ataque | 0 |

La recompensa por combo es fija, no depende de su longitud ni de su daño, y se suma a la energía de los ataques básicos conectados. No se otorga por combos incompletos o bloqueados. Se entrega una sola vez cuando conecta el finalizador y derriba al rival.

## 3\. Consumo de energía

| Acción | Coste inicial |
| :---- | ----: |
| Puñetazo, patada, salto y bloqueo normal | 0 |
| Especial | 25 |
| Super | Barra completa (200 para Kevin y Felipe actualmente) |

- Ambos luchadores comienzan con 0 energía.  
- Especial y super utilizan la misma barra. El coste se descuenta al iniciar el movimiento aunque falle.  
- No se puede activar un movimiento si no se dispone de la energía necesaria; el super requiere la barra llena y la vacía.  
- La energía nunca baja de cero ni supera la capacidad máxima del personaje.  
- No se pierde energía por recibir daño, bloquear o permanecer inactivo.  
- El coste del especial y la capacidad máxima pueden ajustarse por personaje posteriormente. No se cambian aún las estadísticas de Kevin ni Felipe.  
- Los ataques multigolpe no deben multiplicar artificialmente la generación: contabilizar una sola recompensa por acción válida, no por fotograma o contacto repetido. Definir durante la implementación el tratamiento defensivo de los supers multigolpe.

## 4\. Compatibilidad con combos cerrados

Los combos básicos generan energía; los combos con especial pagan su coste y pueden recuperar parte de él con la recompensa final. El coste se comprueba antes de activar el especial, sin anticipar la recompensa del combo. Si no hay energía suficiente, se puede finalizar una ruta básica autorizada, si existe.

Ejemplos ilustrativos (no son secuencias definitivas; sin recarga pasiva ni otras acciones):

| Ruta de ejemplo | Energía de básicos | Recompensa | Coste | Balance neto |
| :---- | ----: | ----: | ----: | ----: |
| Puño \+ patada | 8 | 10 | 0 | \+18 |
| Puño \+ puño \+ patada | 11 | 10 | 0 | \+21 |
| Puño \+ patada \+ especial | 8 | 10 | 25 | \-7 |
| Puño \+ puño \+ patada \+ especial | 11 | 10 | 25 | \-4 |

Se conserva la regla de derribo final, separación normal o invertida en esquinas y protección hasta recuperar el control. No se permite encadenar combos completos sin una nueva oportunidad defensiva.

## 5\. Pendientes de implementación

- [ ] Implementar barra compartida y recarga pasiva.  
- [ ] Generar energía por eventos de ataque, bloqueo y daño, sin porcentajes.  
- [ ] Implementar coste de especiales y supers, incluso si fallan.  
- [ ] Integrar recompensa única por combo completado.  
- [ ] Definir combos básicos y combos con especial de Kevin y Felipe (secuencias, ventanas, finalizadores y daño).  
- [ ] Probar frecuencia real de especiales y supers según duración de las rondas.  
- [ ] Comprobar que la velocidad de Felipe no genere una ventaja energética excesiva y que Kevin tenga oportunidades defensivas.  
- [ ] Ajustar valores según resultados y actualizar el brief y fichas cuando se validen las reglas.

Este documento complementa `Pendientes_sistema_de_combate.md` y `Pendientes_sistema_de_combos.md`. Las reglas nuevas sustituyen, una vez implementadas, la recarga de 5 puntos/s y el especial gratuito del diseño anterior. No se han modificado las fichas originales.