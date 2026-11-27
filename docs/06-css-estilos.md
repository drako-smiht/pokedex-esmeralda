## 6. `css/styles.css`

La hoja compartida define cabecera/navegación, catálogo, modal, sección competitiva, matriz de tipos, temas y breakpoints. La matriz usa `.type-chart-scroll`, `.type-chart-table`, `.type-chart-cell`, `.is-highlighted`, `.type-legend` y `.type-summary-*`. Las reglas responsive se activan en 900, 640 y 360 píxeles, además del ajuste de cabecera en 370 píxeles. `prefers-reduced-motion: reduce` reduce o quita animaciones.

### Variables CSS

Variables declaradas en `:root`:

| Variable | Uso |
|---|---|
| `--forest`, `--forest-raised` | Fondos base y elevados. |
| `--panel`, `--panel-hover` | Superficies y estados hover. |
| `--emerald`, `--emerald-bright` | Acento verde de controles. |
| `--gold`, `--red` | Acentos dorado y error. |
| `--text`, `--muted`, `--subtle` | Niveles de texto. |
| `--line` | Color de bordes. |
| `--font-display`, `--font-mono` | Familias tipográficas. |

En `body[data-theme="shiny"]` se reemplazan valores de forest, panel, emerald, texto y línea para el tema grafito/dorado. `--stat-saturation` y `--stat-lightness` también están declaradas en esa regla, aunque las barras actuales usan colores directos por rango.

Propiedades personalizadas que asigna JavaScript en elementos:

- `--card-accent`: acento de tipo usado en tarjeta.
- `--card-delay`: retraso de animación escalonado de tarjeta.
- `--type-color`: color del tipo en chip.
- `--stat-width`: porcentaje de barra respecto a 255.
- `--stat-color`: color de rango estadístico.
- `--pokemon-accent`: acento de la ficha por tipo primario.

### Clases principales por área

El CSS tiene también selectores de estados (`:hover`, `:focus-visible`, `[hidden]`), pseudo-elementos y variantes de tema. Clases principales agrupadas:

- Cabecera y disposición: `site-shell`, `topbar`, `brand`, `brand-symbol`, `brand-copy`, `site-nav`, `topbar-meta`, `connection-dot`, `theme-toggle`, `site-footer`.
- Hero y búsqueda: `hero`, `hero-copy`, `eyebrow`, `hero-art`, `hero-meta`, `search-form`, `search-submit`, `search-clear`.
- Catálogo: `catalog`, `catalog-heading`, `catalog-toolbar`, `type-filter`, `pokemon-grid`, `pokemon-card`, `card-art`, `card-name`, `type-chip`, `loading-state`, `status-message`, `empty-state`, `load-more`.
- Ficha y estadísticas: `detail-dialog`, `detail-panel`, `detail-body`, `detail-portrait`, `detail-facts`, `fact-row`, `ability-chip`, `stats-block`, `stats-list`, `stat-row`, `stat-track`, `stat-fill`, `stat-value`, `stat-total-row`.
- Competitiva: `competitive-section`, `competitive-toolbar`, `competitive-result`, `competitive-detail`, `competitive-pokemon-art`, `set-tabs`, `set-tab`, `set-profile`, `set-field-group`, `set-option`, `competitive-matchups`, `competitive-stats-list`, `training-guide`, `training-step`.
- Accesibilidad/transición: `visually-hidden`, `is-switching`.

Los keyframes son `rayquaza-float`, `card-enter`, `spin` y `stat-fill`.
