# Revisión de fuentes — 6 de diciembre de 2026

Actualización v0.0.2: el usuario incorporó los 26 PNG en assets/stages/{kevin,felipe}.
Se preservan sus rutas. Revisión técnica de las seis hojas de locomoción y su
integración: [SPRITES-v0.0.2.md](SPRITES-v0.0.2.md). El inventario siguiente describe
la situación previa, al implementar v0.0.1.

Actualización v0.0.3: ocho hojas adicionales de combate básico auditadas e integradas,
conservando originales; ver [COMBAT-v0.0.3.md](COMBAT-v0.0.3.md).

Actualización v0.0.4: ocho hojas adicionales de habilidades, caída y levantamiento
auditadas e integradas; ver [ADVANCED-v0.0.4.md](ADVANCED-v0.0.4.md). Originales intactos.

Actualización v0.0.5: cuatro hojas finales de victoria/derrota auditadas e integradas,
26 en total. Detalles en [MATCH-v0.0.5.md](MATCH-v0.0.5.md); originales intactos.

Actualización v0.1.0: efectos de Canvas y audio procedural propios, sin tocar PNG.
No hay archivos locales de voz, sonido grabado o música. Permisos pendientes en
[ASSET-RIGHTS.md](ASSET-RIGHTS.md). No se incorporaron recursos externos ni se publicó.

Repositorio inicial: únicamente AGENTS.md, GDD.md, ROADMAP.md, README.md y
README (1).md. Se preservaron los documentos existentes, incluidos los no registrados
en Git. No existían docs/ ni assets/characters/.
El README alternativo se conserva intacto como documento previo; README.md describe la implementación actual.

Se leyeron completas las fichas Kevin.md, Felipe.md y Brift para personajes.md
mediante Google Drive (enlaces originales en GDD §13). Sus estadísticas y movimientos
coinciden con el GDD; no se implementa ninguna mecánica de personaje en esta fase.
El ejemplo de 120 de vida del brief es ilustrativo, no sustituye los 1500 de Kevin.

Inventario remoto consultado: 13 PNG por personaje.

| Kevin | Felipe |
|---|---|
| kevinreposo.png | reposo felipe.png |
| caminarkevin.png | caminarFelipe.png |
| golpekevin.png | puñetazoFelipe.png |
| patadakevin.png | patadafelipe.png |
| saltokevin.png | saltarfelipe.png |
| bloqueokevin.png | bloqueofelipe.png |
| dañokevin.png | dañofelipe.png |
| caidakevin.png | caida felipe.png |
| levantarsekevin.png | levantarsefelipe.png |
| victoriakevin.png | victoriafelipe.png |
| derrotakevin.png | derrota feñipe.png |
| especialkein.png | especialFelipe.png |
| superkevin.png | SuperFelipe.png |

Los nombres conservan las erratas originales. No son rutas locales de ejecución.
La ficha Kevin menciona tres hojas y luego una cuarta de bloqueo; Felipe describe
hojas previstas. Esto no determina el formato de los PNG reales por acción.
No se han descargado ni inspeccionado sus píxeles: dimensiones, transparencia,
fotogramas, orientación, recortes y anclajes siguen pendientes para v0.0.2.
No se han incorporado fichas originales a docs/; solo se registra su revisión.
Rutas futuras previstas: docs/Kevin.md, docs/Felipe.md, docs/Brift.md,
assets/characters/kevin/ y assets/characters/felipe/.

Único gráfico local incorporado: assets/stages/technical-stage.svg, 1280 × 720,
creado por código para la prueba de carga; no pretende reemplazar arte definitivo.
