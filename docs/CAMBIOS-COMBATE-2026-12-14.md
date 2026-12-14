# THEO KOMBAT · Cambios y decisiones de combate

**14 de diciembre de 2026 · Demo local v0.1.0 · Rama `main`**

El [commit cb951ca](https://github.com/Aglp-ds/THEO_KOMBAT/commit/cb951cabbce58320cf99a41a0e3781aa8135f475)
reúne la corrección de los fallos de la auditoría y cinco mejoras de jugabilidad.
El punto de partida fue `227d0c8`. Cambiaron 49 archivos, incluidas las pruebas y la documentación.

El objetivo era que importara más **cuándo atacar, cuándo defenderse y a qué distancia jugar**.
En las primeras simulaciones, quedarse quieto y repetir puño bastaba para ganar con ambos
luchadores. En otros 100 duelos entre CPU, ninguna llegó a usar el super.

Se conservaron las estadísticas de Kevin y Felipe, el daño base, los tiempos de sus
ataques, las rutas de combo y los PNG originales. Los valores de las mecánicas nuevas
son provisionales y quedan sujetos a pruebas con jugadores.

## Cinco decisiones de diseño

| Cambio | Qué experimenta el jugador | Motivo y ajuste elegido |
|---|---|---|
| Impactos | El contacto produce una pausa breve, chispas en el punto de choque, sonido por movimiento y sacudida. El KO ralentiza la animación final. | Distinguir el peso de cada golpe. La pausa congela a ambos luchadores y el reloj, conserva pulsaciones y evita duplicar daño. En impactos simultáneos se usa la pausa mayor. |
| CPU adaptativa | Tras tres preparaciones consecutivas del mismo ataque con menos de 1,5 s entre ellas, la CPU decide más rápido y busca bloquear o responder desde su alcance. | Dar una respuesta a la repetición. Observa acciones visibles sin consultar el teclado. Cada revancha usa una semilla nueva y las pruebas pueden fijarla. |
| Super independiente | La barra azul paga el especial y el rechazo. La dorada se reserva para el super. | Permitir gastar energía durante la ronda y seguir acumulando super. Cada barra empieza en cero, admite 200 puntos y recarga 1 por segundo de combate activo. |
| Impulso y retirada | Dos toques de la misma dirección en 0,25 s permiten avanzar hasta 120 unidades o retroceder hasta 96. | Crear oportunidades para entrar y salir del alcance. El movimiento dura 0,15 s, seguido de 0,10 s de recuperación vulnerable. Respeta cuerpos y bordes. |
| Bloqueo perfecto | Iniciar y sostener la guardia justo antes del golpe anula el daño de un contacto y concede 8 de energía en lugar de 3. | Premiar la precisión. La ventana dura 0,10 s e incluye la preparación de Felipe. Conserva el empuje y reduce dos pasos de reacción, con un mínimo de uno. |

El impulso y el bloqueo perfecto tienen recargas independientes de 0,50 s.
P1 usa doble toque de **A o D** y bloquea con **S**. P2 usa doble toque de **← o →**
y bloquea con **↓**. Mantener la guardia después de un perfecto protege normalmente
ante los golpes siguientes. En Huracán Quaker solo el primer contacto otorga recompensa.

### Pausas de impacto

Cada paso equivale a 1/60 s de simulación. Los valores se ajustan en
[data/impact.js](../data/impact.js).

| Contacto | Pasos |
|---|---:|
| Guardia normal / perfecta | 1 / 4 |
| Puño / patada o rechazo | 3 / 5 |
| Especial / finalizador confirmado al contacto | 7 / 8 |
| Bebote imparable | 10 |
| Huracán Quaker, primeros tres impactos / cuarto | 2 / 10 |

El KO resuelve el resultado de inmediato. La presentación final avanza al 35 % de
velocidad durante unos 0,65 s. «Reducir movimiento» elimina la sacudida, las estelas
y la cámara lenta y conserva los avisos y las pausas jugables.

### Por qué se eligió la carga intermedia

Antes, el especial y el rechazo consumían recursos que también hacían falta para el
super. Ahora cuestan 25 y 15 puntos azules respectivamente. El super consume los
200 dorados al activarse, incluso si falla. Se ensayaron tres ritmos de carga con
100 duelos por variante.

| Carga dorada al conectar / recibir un golpe directo | Rondas con algún super | Rondas donde ambos usaron super |
|---|---:|---:|
| +4 / +3 | 58 | 12 |
| **+6 / +5, elegido** | **91** | **81** |
| +8 / +7 | 98 | 95 |

Se eligió el valor intermedio para que el super aparezca con frecuencia y siga
dependiendo de los intercambios. La [tabla de energía](ENERGIA.md) detalla la
guardia, las excepciones y las recompensas por ejecución.

## Correcciones de la auditoría

| Área | Resultado |
|---|---|
| Golpes simultáneos | Al intercambiar Bebote imparable con un puño de Felipe, Kevin recupera el control en 0,80 s tanto en P1 como en P2. Antes podía tardar 1,60 s. |
| Combos | Una entrada incorrecta tras el impacto corta la secuencia también en fase activa. Se conserva el rápido ya conectado de Felipe al resolver su prefijo compartido. Kevin CPU puede elegir ambas continuaciones del primer puño. |
| Energía, reloj y sonido | Se normalizan errores decimales en segundos y puntos enteros. El especial se puede pagar en el paso 1500 de recarga pasiva. Llenar el super por contacto también activa el aviso sonoro. |
| Cámara y animación | La vista vertical centra la arena con bandas para mantener visibles ambos extremos. Felipe recorre las poses de preparación y recuperación sin sostener la de impacto fuera de la fase activa. |
| Teclado y menús | Se respetan los atajos del navegador. Al salir de la partida se cancela el dibujo de la arena. La pausa limpia las entradas anticipadas. |
| Limpieza y cobertura | Se unificaron las rutas de combo, se eliminó una importación sin uso y se aprovechó la repetición del manifiesto. La prueba del rechazo comprueba fondos insuficientes después de la recompensa por bloquear. |
| Documentación | Se identificó el README antiguo como histórico. Para Impacto sísmico se conservó la decisión posterior de empujar un 4,5 % al bloquear, registrada en [Presión de combate](PRESION-COMBATE.md). |

## Verificación y límites

- **147 de 147 pruebas de Node aprobadas**, frente a 119 antes de la auditoría.
- **Seis páginas de navegador aprobadas** por HTTP local, con 27 imágenes cargadas
  y sin errores de consola en la pasada final. Se verificaron los anchos de 390,
  768 y 1280 px. Web Audio se activó y creó nodos. Falta valorar la mezcla de oído.
- **28 escenarios repetidos a 30, 60 y 144 FPS** dieron los mismos resultados a
  las tres tasas. La prueba de sesión también verificó que se conserve una
  pulsación de combo durante la pausa de impacto.
- En el ensayo de P1 inmóvil pulsando puño cuatro veces por segundo, Kevin pasó de
  ganar 40/40 a 17/40 y Felipe de 40/40 a 0/40. Se midió una estrategia concreta.
- En los **100 duelos entre CPU** con la configuración elegida, Kevin ganó 73 y
  Felipe 27. Se registraron 476 bloqueos perfectos. Estos duelos usan semillas fijas
  y miden tiempo de simulación sin las pausas de presentación.

### Cómo repetir las comprobaciones

Desde la raíz, con Node.js 22 o posterior, sin instalar dependencias:

```sh
node --test tests/*.test.mjs
node tools/duels.mjs
node tools/balance.mjs 30
node tools/balance.mjs 60
node tools/balance.mjs 144
node tools/serve.mjs
```

El último comando deja el servidor activo. Abrir la [demo local](http://127.0.0.1:8000/)
y comprobar que indiquen «APROBADO» las páginas de
[partida](http://127.0.0.1:8000/tests/match-browser.html),
[energía](http://127.0.0.1:8000/tests/energy-browser.html),
[combos](http://127.0.0.1:8000/tests/combos-browser.html),
[habilidades](http://127.0.0.1:8000/tests/advanced-browser.html),
[alcance](http://127.0.0.1:8000/tests/reach-browser.html) y
[demo y audio](http://127.0.0.1:8000/tests/demo-browser.html).
Detener el servidor con Ctrl+C. El comando de duelos reproduce la configuración
actual. Para comparar las variantes se cambian únicamente `superHit` y
`superDamage` en [data/energy.js](../data/energy.js).

## Próxima decisión del director creativo

Jugar varias revanchas alternando personajes y lados antes de ajustar estadísticas.
Conviene registrar si Felipe puede salir de la esquina, si el bloqueo perfecto se
entiende sin explicación y si los supers llegan a tiempo para cambiar el resultado.
El dato más importante por revisar es la ventaja de Kevin. Las simulaciones por sí
solas no determinan la dificultad ni la diversión para dos jugadores humanos.

Para ajustar el prototipo, consultar [movilidad y defensa](../data/techniques.js),
[CPU](../data/ai.js), [impactos](../data/impact.js), [energía](../data/energy.js)
y [combos](../data/combos.js).
