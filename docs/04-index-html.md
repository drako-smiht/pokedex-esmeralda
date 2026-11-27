## 4. `index.html`: catálogo

`index.html` contiene únicamente el catálogo, la ficha modal, créditos y la cabecera común. Declara `data-page="catalog"`, enlaza `./css/styles.css`, carga primero `./js/shared.js` y después `./js/app.js`. No carga JavaScript competitivo ni de la matriz de tipos.

La cabecera tiene imagen de Rayquaza, título, menú de tres páginas, botón de tema y estado de conexión. El enlace Pokédex lleva `aria-current="page"`. `data-rayquaza-normal` y `data-rayquaza-shiny` hacen que `shared.js` cambie la ilustración del encabezado. La imagen grande del hero conserva `data-normal` y `data-shiny`.

### IDs del catálogo

| ID | Uso |
|---|---|
| `theme-toggle`, `theme-toggle-label` | Alternancia de tema y su etiqueta. |
| `connection-indicator`, `connection-label` | Estado online/offline. |
| `inicio`, `page-title` | Ancla y encabezado principal. |
| `search-form`, `pokemon-search`, `clear-search` | Búsqueda, entrada y botón de limpiar. |
| `hero-rayquaza` | Imagen grande normal/shiny del hero. |
| `catalog-title`, `result-count` | Título y conteo. |
| `type-filter`, `reset-filters` | Filtro de tipo y reinicio. |
| `status`, `pokemon-grid`, `loading`, `loading-text`, `empty-state`, `load-more` | Estados, tarjetas y paginación. |
| `detail-dialog`, `close-detail` | Modal y botón de cierre. |
| `detail-number`, `detail-name`, `detail-types`, `detail-image` | Identidad e imagen de la ficha. |
| `detail-height`, `detail-weight`, `detail-abilities`, `detail-stats` | Datos y estadísticas de la ficha. |

Las tarjetas se crean dinámicamente. El catálogo incluye búsqueda por nombre o número, filtro tipo, carga inicial de 24 y botón para continuar.
