# Pokédex Esmeralda

Pokédex de fans no oficial, hecha con HTML, CSS y JavaScript puro. Tiene tres páginas: catálogo y fichas, sets competitivos de Smogon y matriz de tipos consultada a PokéAPI. Las tres comparten encabezado y tema normal/shiny.

## Ejecutar

Abre la carpeta en VS Code y usa Live Server, o desde la carpeta del proyecto ejecuta:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000`. Usa la navegación superior para ir a Pokédex, Competitiva y Tipos. La primera visita necesita conexión a internet y un servidor local o HTTPS para registrar el Service Worker. Las páginas, scripts y recursos visitados se guardan para uso offline progresivo.

Páginas: [Pokédex](http://localhost:8000/index.html) · [Competitiva](http://localhost:8000/competitiva.html) · [Tabla de tipos](http://localhost:8000/tipos.html).

## Créditos y propiedad

Datos y sprites: [PokéAPI](https://pokeapi.co/). Sets competitivos: [Smogon vía pkmn/smogon](https://github.com/pkmn/smogon). Pokémon y sus marcas pertenecen a sus respectivos titulares. Este es un proyecto de fans, no oficial ni afiliado a sus propietarios.

## Documentación

Consulta el índice de documentación para estudiantes en [docs/DOCUMENTACION.md](docs/DOCUMENTACION.md). Cada punto abre un archivo separado por tema, incluido el punto 11 de páginas y tipos.