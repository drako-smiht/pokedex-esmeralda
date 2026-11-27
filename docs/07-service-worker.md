## 7. `sw.js`: funcionamiento offline

El Service Worker está en la raíz y se registra con `./sw.js`, así su alcance incluye HTML y las subcarpetas.

- `CACHE_VERSION`: actualmente `esmeralda-v13`.
- `SHELL_CACHE`: nombre `${CACHE_VERSION}-shell`.
- `DATA_CACHE`: nombre `${CACHE_VERSION}-data`.
- `SHELL_FILES`: raíz, las páginas `index.html`, `competitiva.html`, `tipos.html`, la hoja CSS y los módulos `shared.js`, `app.js`, `competitive.js`, `types.js`. Se precargan durante `install`.
- `RAYQUAZA_ARTWORK_NORMAL` y `RAYQUAZA_ARTWORK_SHINY`: imágenes de inicio que se intenta guardar en el shell además de los archivos locales.

En `install`, abre el shell, añade la lista de archivos, intenta guardar las dos imágenes y llama `skipWaiting`. En `activate`, conserva los dos caches de la versión actual, elimina otros caches cuyo nombre empieza por `esmeralda-` y toma control de clientes.

`networkFirst(request, cacheName, fallbackRequest = request)` intenta red primero. Si obtiene respuesta correcta u opaca, trata de guardarla. Si falla la red, busca la petición exacta o el fallback en el cache. Para una URL de PokéAPI no encontrada devuelve JSON con estado 503; para otros hosts devuelve `Response.error()`.

El listener `fetch` ignora métodos distintos de GET. Para navegación same-origin responde con `networkFirst` y fallback a `index.html`. Archivos same-origin `.html`, `.css` y `.js` usan shell cache. URLs de `/api/v2/` en `pokeapi.co`, sprites del repositorio de PokeAPI y sets bajo `/pkmn/smogon/main/data/sets/` usan data cache. Otros recursos no reciben tratamiento especial del SW.

Al cambiar la versión debe actualizarse `CACHE_VERSION`; al mover un archivo del shell también se modifica `SHELL_FILES`. `index.html` y `sw.js` deben seguir en raíz para mantener el alcance actual.
