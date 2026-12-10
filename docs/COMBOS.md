# Combos cerrados — prototipo actualizado el 10 de diciembre de 2026

Las dos rutas exclusivas iniciales proceden de
[Pendientes_sistema_de_combos.md](Pendientes_sistema_de_combos.md). Después el
usuario autorizó los tres combos universales del
[documento original](Combos_definidos_THEO_KOMBAT.md). Son valores técnicos provisionales; no se
cambian estadísticas, PNG, daño base ni se añaden supers a combos.

## Rutas y controles

| Combo | Movimientos | P1 | P2 | Daño base Kevin / Felipe |
|---|---|---|---|---:|
| Rápido universal | Puño → puño → patada | F → F → G | J → J → K | 270 / 190 |
| Alcance universal | Patada → puño → patada | G → F → G | K → J → K | 300 / 215 |
| Defensivo universal | Bloqueo exitoso → patada de rechazo | S → G | ↓ → K | 30 / 30 |
| Kevin exclusivo | Puño → patada → Impacto sísmico | F → G → R | J → K → U | 340 / — |
| Felipe exclusivo | Puño → puño → patada → Cabeza caliente | F → F → G → R | J → J → K → U | — / 315 |

No hay escalado extra. Los combos ofensivos terminan en derribo protegido y +10
energía, una sola vez. El rechazo defensivo cuesta 15, tiene preparación de 0.10 s,
empuja 30% del ancho jugable y derriba si conecta sin bloqueo; su patada no
genera energía ni bonus. Se activa durante los 0.25 s siguientes a un bloqueo
exitoso y cobra al iniciar aunque falle. Usa alcance, ventana activa y recuperación
de la patada normal como parámetros provisionales. No hay supers como finalizadores.

El rápido de Felipe comparte puño→puño→patada con su exclusivo. Esa patada causa
daño inmediato, pero el derribo y +10 esperan hasta terminar la ventana de 0.25 s.
Si entra el especial con 25 disponibles, continúa el exclusivo; no se concede
el bonus ni derribo del rápido. Si no continúa, se completa el rápido. No se añade
ningún daño ficticio al decidir.

Pulsa y suelta cada tecla. Tras un impacto directo, se admite anticipar la
siguiente pulsación durante la fase activa; se ejecuta al comenzar recuperación.
También se admite durante los primeros 0.25 s de recuperación. Felipe conserva
esa ventana completa aunque su recuperación normal de puño dure 0.20 s.
El HUD muestra «COMBO: tecla» desde el impacto confirmado si puede pagarse.
No se anticipa una tecla antes del impacto ni se repite por mantenerla.

## Reglas y parámetros provisionales

data/combos.js contiene rutas, cancelWindowStart=0, cancelWindowEnd=0.25,
cancelOnHitOnly=true, empujes y tiempos. js/combos.js expone canCancelInto,
comboFinisher, confirmación por contacto y consulta de protección.

- Cada movimiento debe conectar sin bloqueo sobre el mismo rival. La siguiente
  pulsación puede prepararse durante el activo confirmado, pero la acción se
  ejecuta solo desde recuperación; nunca se cancela durante preparación o activo.
- Secuencia incorrecta, daño recibido, fallo o guardia cortan la cadena.
  Las rutas incompletas o finalizadores bloqueados no dan derribo ni bonus. El
  rápido de Felipe ya conectado queda pendiente solo para resolver el prefijo
  compartido; una entrada inválida no borra ese contacto anterior.
- Los puños que confirman un inicio potencial y los impactos intermedios usan
  empuje de 1% (11.84 unidades), aunque después no se continúe la ruta. Guardia
  conserva el empuje normal; habilidades aisladas conservan sus reglas.
- El finisher conectado cambia al defensor a caída protegida. Expulsión gradual
  de 25% (296 unidades) a lo largo de 0.6 s de caída. Se conserva la referencia de
  ancho del sistema general: MOVEMENT.right − MOVEMENT.left = 1184.
- Si el defensor alcanza el límite, el sobrante desplaza al atacante en sentido
  contrario. La física respeta bordes y pushboxes en ambos extremos. Se guarda
  el id del atacante para evitar referencias circulares en el estado serializado.
- Levantamiento de combo 0.4 s. Protección frente a todo contacto durante caída
  y levantamiento y 0.20 s después de recuperar control, como margen inicial de
  prueba. El defensor puede caminar, saltar o atacar durante ese margen; si
  sostuvo bloqueo, recupera guardia activa antes de perder protección.
- No hay daño, recompensas energéticas ni nuevas cadenas por golpear a un
  defensor protegido. La etiqueta «PROTEGIDO» identifica ese estado. Al acabar
  el margen, rigen de nuevo las colisiones y el bloqueo normales.
- Las recuperaciones propias, hitstun y blockstun conservan sus valores. No se
  extiende hitstun para garantizar rutas: el defensor puede escapar o bloquear
  entre movimientos si recupera el control. No se promete un combo inevitable.
- Un finisher ya ejecutado no permite otra cancelación. Un nuevo combo exige
  empezar otra acción desde control normal y superar la defensa del rival.
- Supers aislados conservan caída/stun/multigolpe particulares. Las nuevas reglas
  de derribo de combo no se aplican indiscriminadamente a otras habilidades.

## Energía y presentación

El especial paga 25 al iniciarse, aunque falle o se bloquee. La comprobación
ocurre antes del bonus. Solo al conectar el finalizador y derribar se suman +10,
una vez, limitados a la capacidad. Básicos aportan sus +3/+5 habituales; un combo
de Kevin obtiene 8+10 y uno de Felipe 11+10, excluyendo pasiva. Partiendo de 25,
terminan con 18 o 21 más la recarga pasiva acumulada (netos −7/−4).

Sin 25 no se anticipa el bonus para pagar R/U. En Felipe, el rápido conectado
puede terminar sin especial; en Kevin, su exclusivo incompleto no obtiene derribo.
Los finisher letales también pagan y recompensan una vez; el resultado elimina
protecciones y expulsiones residuales. Revancha crea estado limpio y pausa
congela la ventana sin conservar pulsaciones antiguas.

Se reutilizan caída y levantamiento originales. Match registra un evento y una
métrica de combo completado; Effects muestra «COMBO · +10 ENERGÍA» sin modificar
simulación. CPU intenta continuaciones válidas con su intervalo y probabilidad
actuales; al ver protección no sigue atacando. No tiene rutas o costes distintos.

## Pruebas ejecutadas

La entrega original de dos rutas aprobó **110/110 pruebas**. Los resultados
actualizados de los universales se registran al final de este documento.
19 nuevas en tests/combos.test.mjs cubren rutas completas, daño, pago/bonus,
límites de cancelación, errores, fallos, bloqueo, energía insuficiente, empuje,
finisher cerrado, ambas direcciones y esquinas, protección y devolución de
guardia/movimiento/salto, pausa, revancha, KO final y órdenes de CPU.

El perseguidor rápido vuelve a alcance tras el derribo y encuentra guardia
activa: no puede iniciar una segunda cadena directa inevitable en los casos
probados. Se verifican centro y ambas esquinas para ambos personajes. Combos,
energía y recuperación reproducen el mismo estado a 30/60/144 FPS.

Navegador integrado por HTTP local:

- tests/combos-browser.html: APROBADO, cuatro rutas por el sistema real de
  Controls/Session, ambas figuras, centro/esquina, HUD de tecla, un evento +10,
  coste 25, caída/levantamiento y guardia antes de perder protección; 27 imágenes.
- Inspección de captura: finisher de Felipe en esquina y Kevin recuperando
  guardia con etiqueta de protección y separación del atacante.
- tests/energy-browser.html: APROBADO; costes, HUD de energía, super y revancha.
- tests/demo-browser.html: APROBADO a 390/768/1280 px; modos, ancho completo,
  HUD, vista ampliada y regreso a versus. Consola sin errores/advertencias en
  las tres páginas. Juego principal recargado con el cambio.
- git diff --check sin errores.

Medición exploratoria: [BALANCE-COMBOS.json](BALANCE-COMBOS.json), generada con
`node tools/balance.mjs 60`. Los 28 guiones anteriores de presión no pulsan las
rutas nuevas en sus ventanas y completan 0 combos. Sirven para regresión del
combate ordinario, no para medir ventaja de combos humanos. Dan 24/4 victorias
Kevin/Felipe, duración media 21.968 s, 9/42 especiales y 0/4 supers. Las rutas
se prueban de forma explícita en las 19 pruebas y los cuatro casos de navegador.

Pendiente: validación humana de facilidad de entrada, oportunidades defensivas
y balance. No se ajustaron estadísticas ni se subió o publicó esta entrega.

## Universales añadidos el 10 de diciembre

Las rutas rápidas y de alcance usan los básicos existentes sin alterar daño,
alcance ni energía por contacto. Sus balances antes de pasiva son +21 y +23.
El rechazo usa el sprite de patada de cada luchador y el mismo alcance y
recuperación, con daño base 30, preparación 0.10 s, coste 15 y empuje 30%.
En esquina el empuje sobrante retrocede al atacante. Si falla, conserva el
coste y recupera normalmente; si se bloquea, no derriba. La CPU comparte estas
reglas y puede intentar el rechazo cuando detecta la ventana.

El rápido de Felipe aplaza solo el derribo y el bonus tras la patada; el daño
de esa patada ocurre en su ventana activa normal. Se resuelve al terminar la
ventana o si una entrada inválida corta la continuación. El especial válido
cancela ese finalizador pendiente sin aplicar un derribo previo.

`npm test`: **119/119** aprobadas al cerrar esta implementación. Siete pruebas
nuevas cubren daño y energía de las cuatro rutas ofensivas universales,
prefijo compartido, coste y fallo del rechazo, transferencia en esquina y
reproducibilidad a 30/60/144 FPS, además de limpieza de teclas al pausar.
`tests/combos-browser.html` aprobó nueve
cadenas con `Controls`/`Session`: cuatro universales ofensivas, cuatro
exclusivas en centro/esquina y un rechazo defensivo; 27 imágenes cargadas,
consola sin errores. Los datos de balance anteriores describen la entrega
previa y no miden estas rutas nuevas. Sigue pendiente prueba humana de
facilidad y balance.

Una ejecución exploratoria de los 28 guiones de `tools/balance.mjs` a 60 FPS
registró 10 combos de Kevin y 0 de Felipe, con 24/4 victorias y duración media
22.033 s. Estos guiones no representan la facilidad humana ni una medición
equilibrada de las rutas nuevas; no se ajustaron estadísticas por ese resultado.
