## 2. Carpetas y ejecución

```text
pokemon/
├── .vscode/settings.json
├── assets/README.md
├── css/styles.css
├── docs/
│   ├── DOCUMENTACION.md
│   ├── 01-objetivo.md
│   ├── 02-carpetas-y-ejecucion.md
│   ├── 03-flujo-de-datos.md
│   ├── 04-index-html.md
│   ├── 05-javascript-app.md
│   ├── 06-css-estilos.md
│   ├── 07-service-worker.md
│   ├── 08-recursos.md
│   ├── 09-readme.md
│   ├── 10-revision-final.md
│   └── 11-paginas-competitiva-y-tipos.md
├── js/
│   ├── shared.js
│   ├── app.js
│   ├── competitive.js
│   └── types.js
├── competitiva.html
├── index.html
├── tipos.html
├── README.md
└── sw.js
```

- `.vscode/settings.json`: preferencia del plugin de Python de VS Code para usar el administrador de entornos `system`.
- `assets/README.md`: explica que no hay imágenes locales y cómo añadirlas a la precarga offline.
- `css/styles.css`: estilos compartidos, páginas y responsive.
- `competitiva.html`: sets de Smogon y guía de entrenamiento.
- `docs/DOCUMENTACION.md`: índice de los once documentos.
- `js/shared.js`: funciones comunes de API, sprites, estadísticas, tema y Service Worker.
- `js/app.js`: búsqueda, filtros, catálogo y ventana de detalle.
- `js/competitive.js`: búsqueda de sets y copia Showdown.
- `js/types.js`: matriz de efectividad y resumen defensivo.
- `index.html`: catálogo de la Pokédex.
- `tipos.html`: matriz de 18 tipos.
- `README.md`: resumen, créditos y ejecución.
- `sw.js`: Service Worker en raíz con alcance para las tres páginas.

Para ejecutar en Windows, abre PowerShell desde la carpeta y ejecuta:

```powershell
python -m http.server 8000
```

Después visita `http://localhost:8000`. También sirve Live Server de VS Code. El Service Worker requiere localhost o HTTPS. La primera visita necesita conexión; offline se reutilizan el shell y los datos/recursos ya consultados y guardados.
