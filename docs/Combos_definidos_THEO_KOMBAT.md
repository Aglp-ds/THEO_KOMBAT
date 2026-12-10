# THEO KOMBAT — Combos definidos para el prototipo

Estado: diseño aprobado para implementar; valores técnicos provisionales, pendientes de pruebas. Complementa los documentos de pendientes de combate, combos y energía. No modifica las fichas originales.

## Combos universales

| Combo | Secuencia | Daño base Kevin | Daño base Felipe | Balance de energía |
| :---- | :---- | ----: | ----: | ----: |
| Rápido | Puño → Puño → Patada | 270 | 190 | \+21 |
| De alcance | Patada → Puño → Patada | 300 | 215 | \+23 |
| Defensivo (Patada de rechazo) | Bloqueo exitoso → Patada | 30 | 30 | −15 de coste |

El combo defensivo tiene una ventana de activación de 0.25 s después del bloqueo, preparación de 0.10 s, empuje del 30% del ancho jugable y derribo. Sin bonificación de combo ni generación de energía por la patada defensiva; el bloqueo previo genera \+3, por lo que el balance del intercambio es −12 si no se alcanza el límite de la barra. Requiere 15 puntos disponibles al activarlo, incluso si falla.

## Combos exclusivos

| Personaje | Combo | Secuencia | Daño base | Energía de golpes básicos | Coste | Bonificación | Balance |
| :---- | :---- | :---- | ----: | ----: | ----: | ----: | ----: |
| Kevin | Impacto demoledor | Puño → Patada → Impacto sísmico | 340 | 8 | 25 | 10 | −7 |
| Kevin | Temblor pesado | Patada → Impacto sísmico | 260 | 5 | 25 | 10 | −10 |
| Felipe | Furia del Coronel | Puño → Puño → Patada → Cabeza caliente | 315 | 11 | 25 | 10 | −4 |
| Felipe | Ataque impulsivo | Puño → Puño → Cabeza caliente | 235 | 6 | 25 | 10 | −9 |

Cinco combos por personaje: tres universales y dos exclusivos. Los supers quedan como ataques independientes en la primera versión; no se encadenan dentro de combos.

## Energía

- Puñetazo conectado: \+3; patada conectada: \+5.
- Combo ofensivo completado: \+10 adicionales, una sola vez, al conectar su finalizador.
- Especial: −25 al activar, aunque falle; no genera energía por impacto.
- Combo incompleto, fallado o bloqueado: sin bonificación; los golpes ya conectados conservan su energía.
- La energía debe estar disponible antes de activar el especial o rechazo. No se puede anticipar la bonificación final para pagar el coste.
- Los balances de la tabla excluyen recarga pasiva, otras acciones y saturación de la barra. Se mantienen las reglas de energía fija del documento de energía, sin porcentajes de daño.

## Reglas y tiempos iniciales

| Propiedad | Valor |
| :---- | :---- |
| Ventana de entrada del siguiente movimiento | 0.25 s |
| Máximo de movimientos ofensivos | 4 |
| Empuje intermedio | 1% del ancho jugable |
| Empuje final | 25% del ancho jugable |
| Empuje del rechazo defensivo | 30% del ancho jugable |
| Caída | 0.6 s |
| Levantamiento | 0.4 s |
| Escalado de daño | No inicialmente; evaluar en pruebas |

El primer ataque ofensivo debe conectar sin bloqueo. Solo se permiten secuencias autorizadas. La cancelación requiere impacto válido, alcance y tiempo suficientes; no hay cancelación ofensiva por golpe bloqueado. El finalizador derriba y separa a los luchadores; en las esquinas se aplica el empuje invertido al atacante por la distancia que no puede recorrer el defensor. No se puede dañar al derribado durante caída y levantamiento, y se le debe devolver una oportunidad real de actuar antes de otro combo inevitable.

## Pendientes de implementación y verificación

- [ ] Programar reconocimiento de secuencias y cancelaciones.
- [ ] Resolver prefijos compartidos (especialmente Furia del Coronel frente al combo rápido): reservar la decisión de finalización antes de aplicar el derribo, sin añadir daño ficticio; definir cómo funciona la entrada anticipada durante la ventana de 0.25 s.
- [ ] Comprobar hitstun, startup, alcance y pushback de cada eslabón; ajustar específicamente si los ataques lentos de Kevin no enlazan.
- [ ] Programar coste y bonificación única, control de barra y ausencia de recompensa por combos incompletos.
- [ ] Verificar patada defensiva, recuperación tras bloqueo, alcance y coste.
- [ ] Probar derribo, esquinas, levantamiento y posibilidad real de defensa.
- [ ] Probar daño y balance sin escalado inicialmente; la fórmula de daño general sigue pendiente.
- [ ] Actualizar fichas de personajes cuando los valores estén validados.

Los daños indicados son sumas de daños base de las fichas, previos a defensa y sin multiplicadores generales. Los tiempos y valores de empuje son parámetros iniciales, no resultados de pruebas.