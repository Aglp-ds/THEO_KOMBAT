# Mediciones de balance v0.1.0 — 6 de diciembre de 2026

## Método reproducible

```sh
node tools/balance.mjs
node tools/balance.mjs 30
node tools/balance.mjs 144
```

28 partidas de la misma clase Match del juego: siete pares de secuencias de teclado,
cuatro desfases temporales por par. Se usan las estadísticas, daños, colisiones,
cuenta inicial, ronda de 99 s y energía inicial cero de producción. No se fuerza
vida, energía, daño ni resultado. Los calendarios de entrada solo pertenecen a
tools/balance.mjs: no se importan en la partida ni agregan IA al juego.

Perfiles: pressure pulsa puño/patada/especial en tiempos prefijados y avanza;
guard bloquea parte de cada ciclo y ataca fuera de ese periodo; spacing alterna
retroceso, avance y salto según calendario; charge espera 40 s antes de atacar
para incluir supers sin acelerar su recarga. No reaccionan a ataques ni aprenden.
Las cuatro semillas cambian desfases, no muestrean personas ni habilidad humana.

La suite se repite a 30, 60 y 144 FPS de render sintético: 84 partidas en total.
La prueba automatizada compara todos los resultados, vida final y métricas de cada
partida; son idénticos. Los valores de CHARACTERS se comparan antes/después y no cambian.

## Resultado de las 28 secuencias únicas

| Medición | Resultado |
|---|---:|
| Victorias Kevin | 24 (85.7%) |
| Victorias Felipe | 4 (14.3%) |
| Empates | 0 |
| Duración media de combate | 31.098 s |
| Duración mínima / máxima | 17.467 / 59.467 s |
| Tiempo en bloqueo activo Kevin / Felipe | 5.781% / 11.749% |
| Contactos bloqueados / contactos totales | 40 / 717 |
| Supers activados Kevin / Felipe | 2 / 3 |
| Especiales activados Kevin / Felipe | 73 / 234 |

El tiempo de bloqueo es una fracción de pasos activos, ponderada por duración.
Los ataques se cuentan al activarse, no al pulsar una tecla rechazada por estado,
recuperación, falta de energía o bloqueo. Los impactos son contactos únicos reales,
no fotogramas. Duración excluye la cuenta inicial y las pausas.

| Secuencias Kevin / Felipe | Victorias K / F | Duración media |
|---|---:|---:|
| pressure / pressure | 4 / 0 | 17.900 s |
| guard / pressure | 4 / 0 | 19.025 s |
| pressure / guard | 4 / 0 | 33.575 s |
| spacing / pressure | 4 / 0 | 19.400 s |
| pressure / spacing | 4 / 0 | 19.533 s |
| guard / guard | 0 / 4 | 50.225 s |
| charge / charge | 4 / 0 | 58.025 s |

## Interpretación y límites

Hay un riesgo claro de ventaja de Kevin en estos calendarios. Concuerda con la
advertencia del GDD: vida efectiva sin bloqueo 2500 frente a aproximadamente
1212.12 de Felipe. No demuestra un porcentaje de victoria entre jugadores reales,
ni permite afirmar que el juego está equilibrado. El desfase elegido influye en
qué pulsaciones se aceptan: guard/guard, por ejemplo, no bloquea contactos aunque
ambos sostienen guardia parte del tiempo. Eso no invalida el bloqueo, cubierto
por pruebas exactas de daño en las fases anteriores.

La primera muestra de 24 partidas no activaba supers: muchas terminaban antes
de 40 s y otros calendarios pulsaban super durante bloqueo. Se añadieron cuatro
secuencias charge/charge para medir también la habilidad, sin cambiar la partida.
No se ocultaron esos casos ni se ajustaron estadísticas para obtener otra proporción.

Pendiente: sesiones humanas con alternancia de jugadores y lados, registro de
fallos, castigos, uso de especiales, saltos y experiencia percibida. Cualquier
cambio de vida, defensa, daño, velocidades o reglas necesita autorización creativa.
