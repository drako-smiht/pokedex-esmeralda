## 8. `assets/README.md` y recursos externos

No hay imágenes locales en esta versión. Los sprites/artworks se piden por URL desde el repositorio de sprites de PokéAPI y las respuestas visitadas se cachean según la regla del SW. La matriz de tipos y sus matchups se consultan en PokéAPI `/type`; los sets competitivos vienen de `pkmn/smogon`. Si se añade un archivo local que se deba precargar offline, guárdalo en `assets/` y agrégalo a `SHELL_FILES` o deja que una petición posterior lo almacene, según el caso.
