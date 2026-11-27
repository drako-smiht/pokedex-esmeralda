## 11. Páginas Competitiva y Tipos

### `competitiva.html`

Esta página contiene los sets competitivos y la guía de Escarlata y Púrpura que antes estaban dentro de la portada. Tiene la cabecera común con `aria-current="page"` en Competitiva, `data-page="competitive"` y carga `shared.js` más `competitive.js`.

Sus IDs propios son `competitive-title`, `competitive-search-form`, `competitive-search`, `competitive-type`, `competitive-format`, `competitive-status`, `competitive-results`, `competitive-detail`, `competitive-pokemon-image`, `competitive-format-label`, `competitive-pokemon-name`, `copy-showdown`, `set-tabs`, `set-content`, `competitive-empty` y `training-title`. `live-announcement` anuncia la copia del texto Showdown a tecnologías de asistencia.

### `tipos.html`

La página nueva declara `data-page="types"`, marca Tipos como página actual y carga `shared.js` más `types.js`. El `div#type-matrix` recibe una matriz dinámica. `#type-status` comunica carga/errores. `#defender-type-one` y `#defender-type-two` eligen uno o dos tipos defensores; `#type-matchup-form` y `#type-matchup-summary` presentan el cálculo.

Los 18 tipos se ordenan con la lista de `PokedexCore.TYPE_ORDER`. Para cada atacante se consulta `damage_relations` desde `/type/{tipo}`. Una relación `double_damage_to` multiplica por dos, `half_damage_to` por 0.5 y `no_damage_to` por cero; relaciones no listadas permanecen en uno. Para doble tipo se multiplican ambos resultados. Los valores publicados se muestran como ×2, ×½, ×0 o ×1, y ×¼/×4 cuando la combinación dual produce esos valores.

La matriz es desplazable horizontal y verticalmente; los encabezados de fila/columna usan `position: sticky`. Al pasar el puntero por una celda se resalta la fila y columna correspondientes; al tocar/hacer click se fija el resaltado. En pantalla táctil se puede desplazar la tabla dentro de su contenedor.
