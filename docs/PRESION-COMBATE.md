# Ajuste provisional de presión y contraataque

Fuente de la solicitud: `Pendientes_sistema_de_combate.md`, aportado por el usuario
fuera del repositorio. Esta implementación amplía la demo local v0.1.0 sin cambiar
estadísticas, daño base, botones, versión ni recursos originales.

## Reglas aplicadas

- Pushbox, hurtbox y hitbox siguen separadas del arte. Caminar contra un cuerpo
  detiene al que avanza; si ambos avanzan, ambos se detienen al contacto. El cruce
  aéreo exige que dejen de solaparse sus pushboxes verticales; al aterrizar se
  corrige la superposición. Un personaje en el aire aún recibe golpes si la
  hitbox alcanza su hurtbox. No se añadieron ataques ejecutados en el aire.
- Cada contacto válido aplica el empuje configurado como fracción del ancho
  jugable (1184 unidades). El defensor recorre primero lo posible. El resto
  desplaza al atacante hacia atrás, dentro de su límite. Puño: 2% directo,
  1.5% bloqueado; patada: 4% y 3%; especial: 6% y 4.5%.
- Por decisión explícita del usuario en esta solicitud, **Impacto sísmico sí
  empuja 4.5% si se bloquea**. Esto sustituye para este caso la indicación
  anterior de las fichas y el GDD. El daño bloqueado conserva su fórmula.
- Los supers conservan su efecto particular y no suman el empuje universal:
  Bebote imparable conserva expulsión de hasta 35% solo en impacto directo;
  Huracán Quaker conserva un empuje directo de 35 unidades solo en el cuarto
  impacto. Bloquearlos no añade expulsión ni empuje.
- Cada ataque conserva preparación, ventana activa y recuperación. La ventana
  activa **ya está incluida** en el tiempo de ejecución de la ficha. Las
  estadísticas generales de velocidad de ataque siguen sin fórmula aprobada;
  por ello se usan los tiempos de los movimientos sin otro multiplicador.
- Hitstun: puño 0.15 s, patada 0.25 s, especial 0.35 s. Blockstun: 0.05,
  0.10 y 0.15 s respectivamente. La interrupción de un ataque no acorta el
  tiempo comprometido que le restaba. Un golpe recibido mientras ya se está
  en reacción causa daño pero no reinicia el temporizador de reacción.
- Durante blockstun la guardia permanece activa frente a contactos sucesivos.
  Si se sigue sosteniendo el botón, vuelve a bloqueo activo; al soltarlo,
  vuelve a reposo cuando termina el blockstun. Esta salida directa evita sumar
  también la recuperación ordinaria del bloqueo. La recuperación ordinaria se
  mantiene cuando se suelta la guardia sin haber recibido un golpe.
- Supers: valores de reacción técnicos provisionales en `data/combat.js`.
  Bebote usa caída, levantamiento y 1.5 s de aturdimiento en impacto directo.
  Huracán usa 0.20 s de hitstun por impacto. Ambos usan 0.15 s de blockstun.
  No se añade invulnerabilidad.

## Pendientes de diseño y validación

Los porcentajes y tiempos nuevos son provisionales. La prueba automatizada
comprueba geometría, bordes, daño, guardia repetida, aire, supers y simulación
independiente del render. La aceptación jugable exige partidas humanas con Kevin
arrinconado y Felipe arrinconado, bloqueo y contraataque en ambas direcciones.
No se afirma que los valores actuales garanticen equilibrio ni que un
contraataque siempre conecte: alcance, retirada e interrupciones importan.

La fórmula de velocidad de ataque general, prioridades simultáneas y posibles
ajustes de hitstun/blockstun siguen pendientes de decisión creativa.

## Verificación ejecutada

- `node --test tests/*.test.mjs`: 76/76 aprobadas, incluidas seis pruebas nuevas
  de separación, empuje en ambas situaciones, reacción, guardia sucesiva,
  esquina y vulnerabilidad aérea. También cubre intercambio simultáneo,
  supers y 30/60/144 FPS mediante la regresión existente.
- Brave por HTTP local: demo principal con 27 recursos visibles y consola sin
  errores/advertencias; `tests/demo-browser.html`,
  `tests/advanced-browser.html` y `tests/match-browser.html`: APROBADO.
- `git diff --check`: sin errores.

Estas pruebas no sustituyen partidas humanas para valorar la presión en ambas
esquinas ni la sensación de las ventanas de respuesta.
