# Energía y super independientes — 14 de diciembre de 2026

El prototipo de combate separa las dos barras. Ambas empiezan en cero, tienen
capacidad 200 y ganan 1/s durante la simulación activa. La cuenta previa,
la pausa de impacto, la pausa de usuario y el resultado congelan ambas.
Los costes se pagan al comenzar aunque se falle o se interrumpa la acción.

| Acción | Energía azul | Super dorado |
|---|---:|---:|
| Puño / patada directos | +3 / +5 | +6 |
| Básico contra guardia | +1 | +2 |
| Especial | −25 | +6 directo o +2 contra guardia |
| Rechazo defensivo | −15 | 0 |
| Super con la barra llena | 0 | −200 |
| Recibir daño directo | +2 | +5 |
| Bloqueo normal / perfecto | +3 / +8 | +4 |
| Bonus de combo ofensivo | +10 | 0 |

Cada ejecución premia una vez por objetivo, según el primer contacto. El super
no se recarga con sus propios golpes. El rechazo no genera recompensas de
contacto salvo los 8 de energía por defenderlo con un bloqueo perfecto.
Los valores de `data/energy.js` son provisionales. Las fichas y PNG siguen intactos.

### Comparación de ritmo

En 100 duelos de CPU por variante, cambiando solo la carga por conectar y recibir
golpe directo, se midió el número de rondas con al menos un super y con super
de ambos personajes. Para repetir la medición activa utiliza `node tools/duels.mjs`.

| Puntos al conectar / recibir | Alguno | Ambos |
|---|---:|---:|
| 4 / 3 | 58 | 12 |
| 6 / 5 (actual) | 91 | 81 |
| 8 / 7 | 98 | 95 |

El ajuste intermedio dio 73 victorias a Kevin y 27 a Felipe. Hace falta probar
con jugadores para valorar la dificultad y el ritmo. Las cifras dependen de la CPU.

## Archivo histórico de la barra compartida — 9 de diciembre de 2026

Las reglas y cifras siguientes describen la versión anterior.

Fuente aplicada a petición del usuario: [documento original](Pendientes_sistema_de_energia.md).
Se conserva una copia íntegra para distinguir diseño y estado de implementación.
Estos cambios sustituyen recarga 5/s y especial gratuito. Valores provisionales,
sin alterar estadísticas, daño, tiempos, recursos originales ni número de versión.
Se conservan las correcciones locales anteriores de alcance y cámara.

## Reglas implementadas

| Evento | Energía |
|---|---:|
| Combate activo, cualquier estado del luchador | +1/s |
| Puño directo | atacante +3, defensor +2 |
| Patada directa | atacante +5, defensor +2 |
| Básico bloqueado | atacante +1, defensor +3 |
| Especial/super directo | atacante 0, defensor +2 |
| Especial/super bloqueado | atacante 0, defensor +3 |
| Fallo, guardia sin contacto o fases inactivas | 0 adicional |
| Activación de especial | −25 |
| Activación de super | barra completa, actualmente −200 |

Inicio y revancha con cero. Sin recarga en cuenta, pausa, menús ni resultado.
No se cobra un intento rechazado y se paga una sola vez al activar, sin reembolso
por fallo o interrupción. Especial y super usan la misma barra, acotada a 0–200.
El coste predeterminado está centralizado y admite un override técnico por
movimiento/personaje, sin cambiar actualmente a Kevin ni Felipe.

Las recompensas se registran por ejecución/objetivo en un Set separado del
registro de daño. El multigolpe de Huracán puede causar cuatro daños, pero el
defensor recibe una sola recompensa: +2 si el primer contacto fue directo o +3
si lo bloqueó. Aunque cambie la guardia después, no recibe otra recompensa de
esa ejecución. La recarga pasiva sigue sumando normalmente. Una nueva ejecución
restablece el registro. No se consulta el daño para calcular recompensas.

HUD: «ESPECIAL 25 · SUPER 200», «ESPECIAL LISTO · 25» o «SUPER LISTO» según fondos.
Controles e instrucciones actualizados en ambos modos; CPU filtra especiales
que no puede pagar y usa el mismo Fighter para consumo y ganancias.

## Integración de combos completada

El usuario aportó después [Pendientes_sistema_de_combos.md](Pendientes_sistema_de_combos.md)
para resolver la dependencia. Se prueban sus dos rutas propuestas, Kevin
puño→patada→especial y Felipe puño→puño→patada→especial. Ahora **se concede +10**
una vez al conectar el finalizador y activar el derribo protegido. Los básicos
conservan sus recompensas y el especial sigue sin generar energía al atacante.

El coste 25 se comprueba y paga antes de la última acción, sin anticipar el bonus.
No hay ruta básica de derribo autorizada: si no alcanza la energía, la cadena se
termina con recuperación normal, sin especial, caída ni +10 gratuitos. Los ejemplos
de balance del documento de energía no se convierten en rutas adicionales.
Ventanas, controles, protección y pruebas en [COMBOS.md](COMBOS.md).

**Actualización posterior, 10 de diciembre:** el usuario autorizó los combos
universales del [documento definido](Combos_definidos_THEO_KOMBAT.md). Rápido y
alcance son ahora rutas básicas con derribo y +10 al completarse. El rechazo
defensivo cuesta 15, no genera energía por su patada y no recibe ese bonus. La
regla anterior sobre ausencia de rutas básicas describe solo la entrega previa.

## Medición de frecuencia anterior a la integración de combos

`node tools/balance.mjs 60` genera [datos reproducibles](BALANCE-ENERGIA.json).
28 secuencias, repetidas a 30/60/144 FPS en las pruebas: resultados idénticos.
El perfil charge ahora ahorra omitiendo especiales; ya no espera la antigua
carga de 40 s. Los guiones intentan super cuando llenan la barra y sueltan guardia
para no impedir la activación con el propio guion. No se añade IA al juego desde
esta herramienta ni se cambian valores automáticamente.

| Medida de los guiones | Kevin | Felipe |
|---|---:|---:|
| Especiales en 28 partidas | 20 | 43 |
| Supers en 28 partidas | 0 | 4 |
| Energía ganada total | 2699.133 | 2630.717 |
| Energía gastada total | 500 | 1875 |
| Energía ganada por segundo activo | 3.928 | 3.829 |
| Victorias | 24 | 4 |

Duración media 24.54 s, rango 17.583–49.633 s. Felipe gastó más en habilidades,
pero no generó más energía por segundo en el conjunto de estos guiones. El
perfil guard/guard sí le dio 4.066/s frente a Kevin 2.313/s: no se descarta una
ventaja según la estrategia. No son jugadores humanos ni prueba de equilibrio.
El caso de respuesta de Kevin tras bloquear sigue aprobado en tests/reach.test.mjs.
No se ajustaron valores por estos resultados; balance humano sigue pendiente.
La medición posterior a la integración está en BALANCE-COMBOS.json y COMBOS.md;
la tabla anterior se conserva como evidencia histórica de la economía aislada.

## Pruebas

`node --test --test-reporter=dot tests/*.test.mjs`: 91/91 aprobadas.
Diez nuevas en tests/energy.test.mjs: recompensas, fallo, repetición, multigolpe
y guardia mixta, costes, interrupción, barra compartida, límites, pausas y CPU.
Regresión adaptada al contrato nuevo: habilidades financiadas en fixtures,
recarga pasiva 200 s y 1/s, sin exigir un super en toda secuencia de 99 s.
Los escenarios históricos de daño, empuje, recuperación, CPU, alcance y cámara
permanecen cubiertos.

Navegador integrado por HTTP local:

- tests/energy-browser.html: APROBADO; cuenta sin recarga, rechazo de R sin 25,
  HUD de especial disponible, gasto 25 sin reembolso, barra llena/super 200,
  consumo compartido y revancha con cero. 27 imágenes cargadas.
- tests/advanced-browser.html: APROBADO; las cuatro habilidades, energía,
  consumo, derribo, levantamiento, aturdimiento y cuatro impactos de Huracán.
- tests/demo-browser.html: APROBADO; 390/768/1280 px, HUD, vista ampliada,
  selección en ambos modos y regreso a versus con controles y etiquetas correctos.
- Consola sin errores/advertencias en las tres páginas. Juego principal cargado
  con las reglas nuevas. git diff --check sin errores.

Archivos principales: data/energy.js, js/energy.js, fighter.js, combat.js, ai.js y
ui.js; mensajes en main.js/index.html. Herramienta balance.mjs y tests actualizados.
Cambios locales, sin commit, push ni publicación.
