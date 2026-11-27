## 5. JavaScript: módulos de página y núcleo

Cada HTML carga `js/shared.js` y un único módulo de página. `shared.js` publica `window.PokedexCore` para reutilizar APIs, imágenes, estadísticas y tema sin duplicar implementación.

### `js/shared.js`

Contiene `API_BASE`, `TYPE_NAMES`, `TYPE_ORDER`, `TYPE_COLORS`, `STAT_NAMES` y las cachés compartidas en memoria. Sus funciones cubren: normalización (`normalizeText`), JSON (`fetchJson`), índice/detalles de Pokémon (`getPokemonIndex`, `getPokemonDetails`, `getPokemon`), listados y relaciones de tipos (`getTypePokemon`, `getTypeRelations`), ID desde URL (`pokemonIdFromUrl`), chips (`makeTypeChip`), sprites normal/shiny (`getPokemonSpriteCandidates`, `bindPokemonImage`, `applyPokemonImageTheme`, `updatePokemonImages`), barras (`createStatRows`), persistencia y evento del tema (`setTheme`, `initializeTheme`), estado de red (`updateConnectionStatus`) y registro offline (`registerOfflineSupport`).

`window.PokedexCore` expone las tablas comunes y esas funciones a los módulos de página. Ejecuta al evento `DOMContentLoaded` la lectura del tema, los eventos `online`/`offline` y el registro de `sw.js`.

### `js/app.js`

Solo se carga en `index.html`. Mantiene `elements` para búsqueda, filtro, grid, carga y modal; y `state` con entradas, cantidad renderizada, filtro, consulta e ID de petición. Sus funciones exclusivas son `setLoading`, `showStatus`, `clearStatus`, `createPokemonCard`, `updateCount`, `applySearch`, `getFilteredEntries`, `renderNextPage`, `refreshCatalog`, `renderDetailStats`, `openDetail`, `closeDetail` y `populateTypeFilter`.

Eventos: submit y search del formulario, click en limpiar/restablecer/cargar más/tarjetas/ cerrar, change de tipo y eventos de cierre/cancel del diálogo. Los botones `[data-search]` son accesos rápidos.

### `js/competitive.js`

Solo se carga en `competitiva.html`. Sus constantes describen formatos Smogon y abreviaturas Showdown. Su estado guarda cachés de JSON, tipos y Pokémon, consulta actual, rol seleccionado, alternativas y texto de importación.

Funciones: `showStatus`, `formatSpeciesName`, `getSmogonFormatData`, `getCompetitiveTypeEntries`, `renderResults`, `searchCompetitive`, `setChoice`, `makeSetField`, `formatSpread`, `makeSetTypeChip`, `getDefensiveMatchups`, `createBaseStats`, `createMatchupGroup`, `buildShowdownText`, `renderSelectedSet`, `activateTab`, `onTabKeydown`, `selectPokemon`, `copyShowdownSet` y `populateTypeFilter`.

Eventos: submit del formulario, change de tipo/formato, click de copiar, clicks de alternativas y pestañas, y teclado ArrowLeft/ArrowRight/Home/End. Arranca consultando Rayquaza Ubers. Stats y matchups vienen de PokéAPI; sets, de Smogon.

### `js/types.js`

Solo se carga en `tipos.html`. Usa `PokedexCore.TYPE_ORDER` y `getTypeRelations` para solicitar el endpoint PokéAPI de cada tipo. No mantiene una tabla manual. `multiplierFromRelations` transforma las relaciones API en multiplicadores; `renderMatrix` crea la tabla; `multiplierClass` elige su clase de color; `createSummaryGroup` construye grupos defensivos; `updateSummary` multiplica tipos seleccionados; `populateSelectors` llena los selectores y `loadTypeChart` consulta las 18 respuestas.

La tabla presenta filas atacante y columnas defensor. El resumen permite uno o dos tipos defensores y agrupa ataques en debilidades, resistencias e inmunidades.
