# Combos cerrados — prototipo del 9 de diciembre de 2026

El usuario aportó [Pendientes_sistema_de_combos.md](Pendientes_sistema_de_combos.md)
para completar lo pendiente de energía. Se conserva el original íntegro. Se
implementan únicamente sus dos ejemplos como rutas provisionales de prueba;
no se consideran fichas definitivas ni se cambian estadísticas, PNG o daños base.

## Rutas y controles

| Personaje | Movimientos | P1 | P2 | Daño base |
|---|---|---|---|---:|
| Kevin | Puño → patada → Impacto sísmico | F → G → R | J → K → U | 340 |
| Felipe | Puño → puño → patada → Cabeza caliente | F → F → G → R | J → J → K → U | 315 |

Defensa sin bloqueo produce 280.5 sobre Felipe y 189 sobre Kevin respectivamente.
No hay escalado extra. No se autorizan supers como finalizadores, rutas básicas
de derribo, cancelaciones fuera de estas rutas ni cadenas de longitud ilimitada.
El derribo es consecuencia del último especial conectado, no un ataque adicional.

Pulsa y suelta cada tecla. Tras un impacto directo, la siguiente pulsación debe
entrar en los primeros 0.18 s de recuperación. El HUD muestra «COMBO: tecla»
solo cuando la cancelación está disponible y puede pagarse. No hay buffer de
entradas anteriores a esa ventana ni repetición por mantener una tecla.

## Reglas y parámetros provisionales

data/combos.js contiene rutas, cancelWindowStart=0, cancelWindowEnd=0.18,
cancelOnHitOnly=true, empujes y tiempos. js/combos.js expone canCancelInto,
comboFinisher, confirmación por contacto y consulta de protección.

- Cada movimiento debe conectar sin bloqueo sobre el mismo rival. Solo la
  recuperación admite la siguiente acción autorizada, nunca preparación o activo.
- Secuencia incorrecta, daño recibido, fallo, guardia o ventana expirada cortan
  la cadena. Se completa la recuperación normal del movimiento actual. No se
  concede derribo ni bonus por rutas incompletas o por un finalizador bloqueado.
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

Sin 25 no se inventa un finalizador básico ni se anticipa el bonus para pagar R/U.
Se puede seguir jugando con básicos normales, pero la cadena termina sin derribo.
Los finisher letales también pagan y recompensan una vez; el resultado elimina
protecciones y expulsiones residuales. Revancha crea estado limpio y pausa
congela la ventana sin conservar pulsaciones antiguas.

Se reutilizan caída y levantamiento originales. Match registra un evento y una
métrica de combo completado; Effects muestra «COMBO · +10 ENERGÍA» sin modificar
simulación. CPU intenta continuaciones válidas con su intervalo y probabilidad
actuales; al ver protección no sigue atacando. No tiene rutas o costes distintos.

## Pruebas ejecutadas

`node --test --test-reporter=dot tests/*.test.mjs`: **110/110 aprobadas**.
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
