# THEO KOMBAT · Archivo histórico de preproducción

> Esta copia conserva el diseño inicial. Para ejecutar el juego y consultar las
> reglas de energía y combate vigentes, usa el [README actual](README.md).

Videojuego web de peleas 2D, uno contra uno, con personajes inspirados en personas reales. Cada luchador tiene una apariencia, personalidad, frases y habilidades propias.

**Estado:** preproducción; v0.0.1 pendiente de iniciar. La primera demo (v0.1.0) enfrentará a Kevin y Felipe en combate local. No se ha verificado todavía una implementación ejecutable.

## Luchadores iniciales

| Personaje | Estilo | Especial | Super |
|---|---|---|---|
| Kevin — Bebote | Resistente, pesado y lento | Impacto sísmico | Bebote imparable |
| Felipe — Coronel Quaker | Ligero, rápido y agresivo | Cabeza caliente | Huracán Quaker |

El especial no consume energía; el super requiere la barra llena y la consume al activarse. La energía se recarga automáticamente. Las reglas completas se encuentran en [GDD.md](GDD.md).

## Tecnologías

- HTML5 y CSS para estructura e interfaz.
- JavaScript puro con módulos ES (`import` / `export`).
- Canvas 2D para renderizado y API nativas del navegador para entrada y audio.
- Datos de personajes separados del código.
- Sin motores externos, frameworks, backend ni dependencias de producción para la demo inicial.

Configuración propuesta: resolución lógica de 1280 × 720 (16:9), simulación fija a 60 Hz y renderizado mediante `requestAnimationFrame`.

## Ejecutar localmente

Cuando Codex haya implementado la fase v0.0.1 y exista `index.html`:

1. Abrir la carpeta raíz del repositorio en un editor, como VS Code.
2. Tener disponible un navegador moderno y Python 3 para servir los archivos por HTTP (Python no es una dependencia del juego).
3. Desde una terminal en la raíz, ejecutar:

   ```sh
   python -m http.server 8000
   ```

   Si el comando de Python 3 del sistema es `python3`, utilizar `python3 -m http.server 8000`.
4. Abrir <http://localhost:8000> en el navegador.
5. Para detener el servidor, pulsar `Ctrl+C` en la terminal.

No abrir `index.html` mediante `file://` como método principal: los módulos y la carga de datos pueden requerir HTTP. No hace falta instalar paquetes npm para la arquitectura inicial. Estas instrucciones son previstas; Codex deberá verificarlas y actualizarlas cuando exista código.

## Controles de teclado (provisionales)

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Izquierda / derecha | A / D | Flechas izquierda / derecha |
| Salto | W | Flecha arriba |
| Puñetazo | F | J |
| Patada | G | K |
| Bloqueo | S | Flecha abajo |
| Especial | R | U |
| Super | T | I |

No se requieren combinaciones de teclas. El bloqueo se mantiene mientras se pulsa su control. Los ataques se activan por pulsación según la propuesta del GDD. Las acciones estarán disponibles conforme avance la implementación.

## Estructura prevista

```text
THEO_KOMBAT/
├── README.md
├── GDD.md
├── AGENTS.md
├── ROADMAP.md
├── index.html
├── css/
├── js/
├── data/
├── assets/
│   ├── characters/
│   │   ├── kevin/
│   │   └── felipe/
│   ├── stages/
│   ├── effects/
│   ├── sounds/
│   ├── music/
│   └── ui/
├── docs/
└── tests/
```

La estructura es orientativa, no un inventario de archivos existentes. Crear únicamente los módulos necesarios para cada fase. Copiar los PNG originales desde Drive a las carpetas correspondientes; verificar sus dimensiones, fotogramas, transparencia y anclajes antes de integrar animaciones definitivas. Conservar los originales. Guardar las fichas individuales y el brief en `docs/`, sin publicar fotografías de referencia ni datos privados innecesarios.

## Documentación

| Archivo | Propósito |
|---|---|
| [GDD.md](GDD.md) | Diseño, reglas de combate y decisiones pendientes. |
| [AGENTS.md](AGENTS.md) | Instrucciones técnicas y normas de trabajo para Codex. |
| [ROADMAP.md](ROADMAP.md) | Fases, tareas, criterios de aceptación y seguimiento. |
| `docs/` | Fichas originales de Kevin y Felipe y brief general. |

En caso de discrepancias, registrar el problema y consultar al director creativo antes de fijar una regla definitiva. No modificar estadísticas ni habilidades sin autorización.

## Desarrollo por versiones

| Versión | Objetivo | Estado |
|---|---|---|
| v0.0.1 | Base técnica | Pendiente |
| v0.0.2 | Personajes, movimiento y animaciones | Pendiente |
| v0.0.3 | Combate básico | Pendiente |
| v0.0.4 | Especiales, supers y energía | Pendiente |
| v0.0.5 | Partida completa | Pendiente |
| v0.1.0 | Primera demo jugable | Pendiente |

## Pruebas y colaboración con Codex

Leer `AGENTS.md`, `GDD.md` y `ROADMAP.md` antes de modificar código. Implementar únicamente la fase autorizada. Para v0.0.1, comprobar apertura por HTTP, escalado del Canvas, entrada de ambos jugadores, pérdida de foco, carga de imágenes y estabilidad de la simulación. Revisar la consola del navegador y registrar las pruebas efectivamente ejecutadas y sus resultados en el seguimiento de la fase. No existe aún un comando de pruebas automatizadas verificado.

No avanzar de fase, publicar, realizar commits o subir cambios sin autorización. La demo inicial no incluye multijugador en línea, IA, cuentas ni rankings.

## Recursos y publicación

Proyecto en desarrollo. La licencia del código y los permisos de uso de imágenes, voces, marcas y representaciones de personas reales están pendientes de confirmar. No se presupone autorización para redistribuir estos recursos. Verificar permisos antes de publicar el juego o hacer público el repositorio.

## Próximo paso

Incorporar los documentos y recursos disponibles al repositorio, abrirlo en Codex y solicitar la implementación exclusiva de v0.0.1 según `AGENTS.md` y `ROADMAP.md`. La ausencia de sprites preparados no impide construir la base técnica con recursos temporales de depuración.
