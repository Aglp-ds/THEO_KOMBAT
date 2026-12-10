# THEO KOMBAT — Sistema de combos cerrados

**Estado:** diseño aceptado para registrar como pendiente; implementación y pruebas pendientes.

## Objetivo

Permitir encadenar ataques dentro de un combo, pero evitar encadenar combos completos de forma inevitable. Conservar la identidad de personajes rápidos y pesados y los controles existentes. Complementa `Pendientes_sistema_de_combate.md`.

## Reglas universales

- [ ] Iniciar el combo únicamente con un ataque que conecte sin bloqueo.  
- [ ] Permitir solo transiciones autorizadas entre movimientos, mediante ventanas de cancelación de recuperación. No cancelar si el ataque falla o es bloqueado.  
- [ ] Reducir el empuje de los impactos intermedios para facilitar la continuación, sin ignorar alcance ni colisiones.  
- [ ] El último movimiento autorizado actúa como finalizador: aplica daño, expulsa al rival y activa su animación de caída. No permite otra cancelación.  
- [ ] Proteger al defensor frente a nuevos ataques durante la expulsión, caída y levantamiento; devolverle el control y la capacidad de bloquear antes de permitir otro impacto. No permitir reiniciar un combo inevitable.  
- [ ] Si un combo se interrumpe, falla o expira su ventana, terminar la cadena y aplicar las reglas normales de recuperación. No otorgar derribo gratuito.  
- [ ] Mantener la energía y los requisitos de los supers, si se autorizan como finalizadores; revisar su interacción con el derribo y el aturdimiento propios.

## Empuje final y esquinas

En el centro, el defensor sale despedido y cae lejos del atacante. Si está cerca de la pared, desplazarlo hasta el límite físico y transferir el empuje restante al atacante en dirección contraria. En la esquina, el defensor cae junto a la pared y el atacante retrocede. Respetar las pushboxes y los límites del escenario. La separación debe permitir recuperar el control, sin eliminar la ventaja táctica de arrinconar.

## Valores iniciales para pruebas (no definitivos)

| Propiedad | Valor provisional |
| :---- | ----: |
| Longitud | 2–4 movimientos |
| Empuje intermedio | 1% del ancho jugable |
| Empuje final | 25% del ancho jugable |
| Caída | 0.6 s |
| Levantamiento | 0.4 s |
| Protección durante caída y levantamiento | Sí |

La duración de expulsión, recuperación del atacante y ventana de cancelación se ajustarán en el prototipo. Verificar si el atacante rápido puede recorrer toda la distancia antes de que el defensor se levante; la protección debe concluir cuando el defensor ya pueda actuar. Los ataques multigolpe requieren tratamiento específico, sin reiniciar el contador por impacto.

## Ejemplos de combos (propuestas, no fichas definitivas)

| Personaje | Secuencia | Daño base sin escalado |
| :---- | :---- | ----: |
| Kevin | Puñetazo → Patada → Impacto sísmico → Derribo | 340 |
| Felipe | Puñetazo → Puñetazo → Patada → Cabeza caliente → Derribo | 315 |

El derribo es una consecuencia del finalizador, no un ataque adicional. Los daños son previos a defensa y a cualquier multiplicador general todavía pendiente. Comprobar alcance y tiempos para que las secuencias sean viables. Inicialmente se puede probar sin escalado de daño gracias al límite de longitud y al derribo; agregar escalado si el balance lo requiere.

## Pendientes técnicos y pruebas

- [ ] Implementar `canCancelInto`, `cancelWindowStart`, `cancelWindowEnd`, `comboFinisher`, `cancelOnHitOnly` y seguimiento de la cadena.  
- [ ] Implementar estados de expulsión, caída y levantamiento, protección temporal y retorno a guardia. Reutilizar sprites existentes cuando sea posible; comprobar que todos los personajes tengan las poses necesarias.  
- [ ] Integrar el empuje normal e invertido y los tiempos de hitstun/blockstun del sistema general.  
- [ ] Probar cadenas completas, fallidas, bloqueadas, interrupciones y esquinas; comprobar que no existen combos infinitos ni daño durante el derribo protegido.  
- [ ] Probar Kevin contra Felipe en ambos sentidos: el atacante no debe poder iniciar otro combo inevitable al levantarse el defensor.  
- [ ] Ajustar alcance, daño, empuje, tiempos y protección con pruebas jugables antes de cambiar las estadísticas de los personajes.

## Orden de implementación

Primero colisiones, empuje y tiempos de combate; después cancelaciones y combos cerrados; finalmente derribos, protección y pruebas de balance.