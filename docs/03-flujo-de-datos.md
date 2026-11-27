## 3. Flujo de datos

1. Cada página descarga `./css/styles.css`, `./js/shared.js` y solo su módulo: catálogo `app.js`, competitiva `competitive.js` o tipos `types.js`.
2. `shared.js` prepara las funciones comunes de PokéAPI, cachés en memoria, tema persistente, imágenes y registro del Service Worker.
3. El catálogo solicita a PokéAPI el índice de hasta 1025 nombres y URLs. Si se filtra por tipo, solicita el listado de ese tipo. La búsqueda por nombre o número se aplica en el navegador.
4. El catálogo pide los detalles completos para la página actual, de hasta 24 Pokémon, y crea las tarjetas. Al pedir más, consulta la página siguiente.
5. Al abrir una ficha, reutiliza el detalle cacheado en memoria para enseñar imagen, tipos, habilidades, altura, peso y estadísticas.
6. El tema se guarda como `rayquaza-theme` en `localStorage`. Las imágenes enlazadas al sistema global cambian entre las URLs normal y shiny de PokéAPI; si no hay imagen shiny se usa la imagen normal disponible.
7. `competitiva.html` descarga el JSON del formato elegido desde `pkmn/smogon`, filtra por nombre y, opcionalmente, por tipo. Sus estadísticas y matchups vienen de PokéAPI, no del set de Smogon.
8. Las alternativas del set se guardan en memoria. Copiar crea el texto para Pokémon Showdown y lo envía al portapapeles, con fallback para navegadores sin Clipboard API.
9. `tipos.html` consulta `/type/{tipo}` para los 18 tipos y construye la matriz desde `damage_relations`. El resumen defensivo multiplica las relaciones oficiales de uno o dos tipos elegidos.
10. El Service Worker guarda en caché las tres páginas, estilos, módulos, respuestas de PokéAPI, sprites solicitados y JSON de sets. En offline sirve lo guardado; no puede crear copias de recursos que nunca se visitaron.
