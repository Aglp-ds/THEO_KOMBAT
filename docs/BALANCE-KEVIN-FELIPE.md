# Balance de Kevin y Felipe · 14 de diciembre de 2026

Se aprobó trasladar 75 puntos de vida de Kevin a Felipe y acortar un 10 %
los intervalos de decisión de Felipe cuando lo controla la computadora.
La vida cambia en ambos modos. Se mantienen las defensas, los daños, la
movilidad, los tiempos de los ataques, las habilidades y los sprites.

| Parámetro | Kevin antes → ahora | Felipe antes → ahora |
|---|---:|---:|
| Vida máxima | 1500 → 1425 | 1000 → 1075 |
| Vida efectiva sin bloqueo | 2500 → 2375 | 1212,12 → 1303,03 |
| Espera inicial de CPU | 220 ms | 220 → 198 ms |
| Intervalo habitual de CPU | 220–320 ms | 220–320 → 198–288 ms |
| Intervalo ante repetición | 100–150 ms | 100–150 → 90–135 ms |

La vida efectiva se calcula dividiendo la vida máxima entre `1 − defensa / 200`.
La CPU decide en el primer paso de 60 Hz que alcanza el intervalo elegido.
La escala de 0,90 se aplica también tras reanudar. El jugador que controla a
Felipe mantiene los mismos controles y tiempos. La victoria por tiempo sigue
comparando porcentajes de vida.

## Motivo de la decisión

Kevin ganaba con frecuencia pese a recibir más contactos. En la prueba de
1350 y 1150 de vida, los resultados entre CPU se acercaron al empate, pero
Felipe dominó algunos guiones de ataque a corta distancia. Se eligió un cambio
menor de vida y una mejora específica para la CPU de Felipe. Así se conserva
la resistencia de Kevin y Felipe aprovecha mejor sus aperturas en modo solo.

## Validación

| Muestra de 600 rondas | Victorias Kevin | Victorias Felipe | Empates |
|---|---:|---:|---:|
| Antes del ajuste | 457 (76,2 %) | 143 (23,8 %) | 0 |
| Con el ajuste aprobado | 313 (52,2 %) | 286 (47,7 %) | 1 |

Las dos mediciones usan 300 pares de semillas y ambos órdenes de selección.
En la versión ajustada hubo supers en 575 rondas y ambos los usaron en 532.
La muestra habitual de 100 duelos usa otras semillas y dio 59 victorias a Kevin
y 41 a Felipe. Los 28 guiones fijos de balance dieron 24 a Kevin y 4 a Felipe.
Los guiones prescinden de la CPU adaptativa, por lo que prueban otro estilo de juego.

Desde la raíz se puede repetir la medición actual con Node.js 22 o posterior.

```sh
node tools/duels.mjs --balance
node tools/duels.mjs
node tools/balance.mjs
node --test tests/*.test.mjs
```

Pasaron 148 pruebas de Node y las seis páginas de prueba por HTTP. Los 28
guiones tuvieron resultados idénticos a 30, 60 y 144 FPS. En el navegador se
comprobaron los máximos del HUD, el daño, el KO, la revancha y el desempate.

Queda pendiente probar con personas alternando luchadores y posiciones, en
especial la presión en esquina y el combate a corta distancia. Las cifras
anteriores describen simulaciones y no garantizan igualdad entre jugadores.

Los valores están en [personajes](../data/characters.js) y [CPU](../data/ai.js).
El [informe anterior](CAMBIOS-COMBATE-2026-12-14.md) conserva las cifras previas.
