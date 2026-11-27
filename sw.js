"use strict";

const CACHE_VERSION = "esmeralda-v13";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const DATA_CACHE = `${CACHE_VERSION}-data`;
const SHELL_FILES = [
  "./", "./index.html", "./competitiva.html", "./tipos.html", "./css/styles.css",
  "./js/shared.js", "./js/app.js", "./js/competitive.js", "./js/types.js"
];
const RAYQUAZA_ARTWORK_NORMAL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png";
const RAYQUAZA_ARTWORK_SHINY = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/384.png";

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_FILES);
    try {
      await cache.add(RAYQUAZA_ARTWORK_NORMAL);
      await cache.add(RAYQUAZA_ARTWORK_SHINY);
    } catch {
      // Si falla la imagen inicial, la página y el resto de la caché siguen instalándose.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, DATA_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("esmeralda-") && !keep.has(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, cacheName, fallbackRequest = request) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok || response.type === "opaque") {
      try {
        await cache.put(request, response.clone());
      } catch {
        // La respuesta se usa aunque el navegador no permita guardarla por cuota o política.
      }
    }
    return response;
  } catch {
    const cached = await cache.match(request) || await cache.match(fallbackRequest);
    if (cached) return cached;
    if (new URL(request.url).hostname === "pokeapi.co") {
      return new Response(JSON.stringify({ message: "Sin conexión y sin una copia local de este dato." }), {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
    return Response.error();
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") {
      event.respondWith(networkFirst(request, SHELL_CACHE, new URL("./index.html", self.location.href).href));
      return;
    }
    if ([".html", ".css", ".js"].some(extension => url.pathname.endsWith(extension))) {
      event.respondWith(networkFirst(request, SHELL_CACHE));
      return;
    }
  }

  const isPokeApi = url.hostname === "pokeapi.co" && url.pathname.startsWith("/api/v2/");
  const isSprite = url.hostname === "raw.githubusercontent.com" && url.pathname.includes("/PokeAPI/sprites/");
  const isSmogonData = url.hostname === "raw.githubusercontent.com" && url.pathname.startsWith("/pkmn/smogon/main/data/sets/");
  if (isPokeApi || isSprite || isSmogonData) {
    event.respondWith(networkFirst(request, DATA_CACHE));
  }
});