# Pruebas v0.0.1 — 6 de diciembre de 2026

## Automatizadas

Entorno: Windows, Node.js 22.18.0. Comando: `node --test tests/base.test.mjs`.
Resultado: **5 pruebas aprobadas, 0 fallos**.

1. A 30, 60 y 144 FPS sintéticos, 10 segundos producen exactamente 600 pasos;
   cada actualización recibe segundos, tiempo acumulado ≈10 s.
2. Salto temporal de 60 s limitado a 15 pasos; reset y nueva referencia no avanzan
   simulación; siguiente intervalo de 1/60 s produce un paso.
3. Todos los controles de ambos jugadores simultáneos, held/pressed independientes,
   sin duplicar por autorepeat; keyup, pulsación breve entre pasos y clear correctos.
4. Entrada deshabilitada durante pausa no registra pulsación.
5. Cargador con dobles de Image: éxito, error con ruta, dimensiones inválidas y timeout.

## Navegador real

Brave mediante conexión de navegador:

- HTTP local: página abre, módulos ejecutan y escenario temporal visible.
- Canvas interno 1280 × 720; tamaño CSS medido 1198 × 673.875, proporción 16:9.
- Imagen real SVG: indicador 1/1 cargada y dibujo visible.
- F y J: ambos paneles registran punch, con mantenidas vacías tras soltar.
- Diagnóstico observado a 60 FPS y contador de pasos avanzando.
- Consola consultada: ninguna entrada de error o advertencia.

El servidor aislado inicialmente no fue accesible desde el navegador. Se detuvo y
reinició el mismo servidor con acceso local fuera del aislamiento, y HTTP funcionó.
Python no está operativo en este equipo; se verificó la alternativa Node.

## Límites y comprobaciones pendientes

La conexión de depuración no permitió verificar de manera fiable foco/visibilidad:
al cambiar pestañas el diagnóstico siguió activo. No se considera una prueba aprobada
de blur real. El reloj y la limpieza están cubiertos por pruebas aisladas, pero falta
validar su integración sin depuración. La solicitud de viewport móvil no cambió el
tamaño medido del Canvas: no se afirma una prueba real de redimensionamiento.

Para cerrar aceptación manual:

1. Abrir HTTP sin depuración, mantener A y flecha derecha; cambiar de ventana.
2. Volver: debe mostrar PAUSA, entradas vacías y pasos detenidos. Reanudar: ningún
   salto temporal ni tecla retenida; volver a pulsar teclas y comprobar recepción.
3. Reducir ventana a 390 px y ampliarla: Canvas completo a 16:9 y sin deformación.
4. Probar teclado físico con varias teclas simultáneas (posible ghosting del hardware).

No se prueban daño, física, animaciones, energía ni partidas: pertenecen a otras fases.
Estado: implementación v0.0.1 terminada; aceptación integral pendiente de los casos
manuales anteriores. No se ha avanzado a v0.0.2.

## Cierre confirmado por el usuario

En este chat el usuario confirmó que las pruebas manuales funcionaron bien,
solicitó cerrar v0.0.1 y autorizó expresamente v0.0.2. Se cierra la fase con esa
evidencia manual, manteniendo arriba el registro histórico de las pruebas del agente.
