"use strict";

(() => {
  const API_BASE = "https://pokeapi.co/api/v2";
  const TYPE_NAMES = {
    normal: "Normal", fire: "Fuego", water: "Agua", electric: "Eléctrico",
    grass: "Planta", ice: "Hielo", fighting: "Lucha", poison: "Veneno",
    ground: "Tierra", flying: "Volador", psychic: "Psíquico", bug: "Bicho",
    rock: "Roca", ghost: "Fantasma", dragon: "Dragón", dark: "Siniestro",
    steel: "Acero", fairy: "Hada"
  };
  const TYPE_ORDER = Object.keys(TYPE_NAMES);
  const TYPE_COLORS = {
    normal: "#a3a68b", fire: "#f07847", water: "#56a7df", electric: "#e4bd36",
    grass: "#52b879", ice: "#76c9d0", fighting: "#df6854", poison: "#b07bcc",
    ground: "#c2a15c", flying: "#91a7de", psychic: "#ec749d", bug: "#a7bd4c",
    rock: "#bea566", ghost: "#9681bd", dragon: "#7d86ed", dark: "#8e8179",
    steel: "#9baebd", fairy: "#e88caf"
  };
  const STAT_NAMES = {
    hp: "PS", attack: "Ataque", defense: "Defensa", "special-attack": "Ataque especial",
    "special-defense": "Defensa especial", speed: "Velocidad"
  };
  const caches = {
    details: new Map(),
    types: new Map(),
    relations: new Map()
  };

  function normalizeText(value) {
    return value.trim().toLowerCase().replaceAll("-", "").replaceAll(" ", "");
  }

  async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) throw new Error("No encontramos ese Pokémon. Prueba otro nombre o número.");
      throw new Error("No se pudo consultar la PokéAPI. Comprueba tu conexión e inténtalo de nuevo.");
    }
    return response.json();
  }

  function getPokemonIndex() {
    if (!caches.index) {
      caches.index = fetchJson(`${API_BASE}/pokemon?limit=1025&offset=0`).then(data => data.results);
      caches.index.catch(() => { caches.index = null; });
    }
    return caches.index;
  }

  function getPokemonDetails(entry) {
    if (!caches.details.has(entry.name)) {
      const request = fetchJson(entry.url).catch(error => {
        caches.details.delete(entry.name);
        throw error;
      });
      caches.details.set(entry.name, request);
    }
    return caches.details.get(entry.name);
  }

  function getPokemon(name) {
    const normalized = name.toLowerCase().replaceAll(" ", "-");
    return getPokemonDetails({ name: normalized, url: `${API_BASE}/pokemon/${encodeURIComponent(normalized)}` });
  }

  function getTypePokemon(typeName) {
    if (!caches.types.has(typeName)) {
      const request = fetchJson(`${API_BASE}/type/${typeName}`).then(data => data.pokemon.map(item => item.pokemon));
      request.catch(() => caches.types.delete(typeName));
      caches.types.set(typeName, request);
    }
    return caches.types.get(typeName);
  }

  function getTypeRelations(typeName) {
    if (!caches.relations.has(typeName)) {
      const request = fetchJson(`${API_BASE}/type/${typeName}`).catch(error => {
        caches.relations.delete(typeName);
        throw error;
      });
      caches.relations.set(typeName, request);
    }
    return caches.relations.get(typeName);
  }

  function pokemonIdFromUrl(url) {
    const parts = url.split("/").filter(Boolean);
    return Number(parts.at(-1)) || 0;
  }

  function makeTypeChip(typeName) {
    const chip = document.createElement("span");
    chip.className = "type-chip";
    chip.style.setProperty("--type-color", TYPE_COLORS[typeName] || "#8ca094");
    chip.textContent = TYPE_NAMES[typeName] || typeName;
    return chip;
  }

  function getPokemonSpriteCandidates(pokemon, shiny = false) {
    const artwork = pokemon.sprites?.other?.["official-artwork"] || {};
    const sprites = pokemon.sprites || {};
    const candidates = shiny
      ? [artwork.front_shiny, sprites.front_shiny, artwork.front_default, sprites.front_default]
      : [artwork.front_default, sprites.front_default];
    return [...new Set(candidates.filter(Boolean))];
  }

  function applyPokemonImageTheme(image, shiny) {
    let candidates = [];
    try {
      candidates = JSON.parse(shiny ? image.dataset.shinyCandidates : image.dataset.normalCandidates) || [];
    } catch {
      candidates = [];
    }
    if (!candidates.length) return;
    image.dataset.fallbackIndex = "0";
    image.src = candidates[0];
    image.onerror = () => {
      const fallbackIndex = Number(image.dataset.fallbackIndex || 0) + 1;
      if (fallbackIndex < candidates.length) {
        image.dataset.fallbackIndex = String(fallbackIndex);
        image.src = candidates[fallbackIndex];
      } else {
        image.onerror = null;
      }
    };
  }

  function bindPokemonImage(image, pokemon) {
    image.dataset.normalCandidates = JSON.stringify(getPokemonSpriteCandidates(pokemon, false));
    image.dataset.shinyCandidates = JSON.stringify(getPokemonSpriteCandidates(pokemon, true));
    image.dataset.pokemonName = pokemon.name;
    applyPokemonImageTheme(image, document.body.dataset.theme === "shiny");
  }

  function updatePokemonImages(shiny) {
    document.querySelectorAll("img[data-normal-candidates][data-shiny-candidates]").forEach(image => {
      applyPokemonImageTheme(image, shiny);
    });
  }

  function createStatRows(stats, variant = "") {
    const rows = document.createElement("div");
    rows.className = `stats-list pokemon-stats-list${variant ? ` ${variant}` : ""}`;
    stats.forEach((stat, index) => {
      const value = stat.base_stat;
      const row = document.createElement("div");
      row.className = "stat-row";
      const name = document.createElement("span");
      name.className = "stat-name";
      name.textContent = STAT_NAMES[stat.stat.name] || stat.stat.name;
      const track = document.createElement("span");
      track.className = "stat-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", name.textContent);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "255");
      track.setAttribute("aria-valuenow", String(value));
      const fill = document.createElement("span");
      fill.className = "stat-fill";
      fill.style.setProperty("--stat-width", `${Math.min(value / 255 * 100, 100)}%`);
      fill.style.setProperty("--stat-color", value < 30 ? "#ef4444" : value < 60 ? "#f97316" : value < 90 ? "#facc15" : value < 120 ? "#86efac" : value < 150 ? "#22c55e" : "#14b8a6");
      fill.style.animationDelay = `${index * 70}ms`;
      fill.style.animationDuration = `${500 + (index % 2) * 100}ms`;
      track.append(fill);
      const number = document.createElement("span");
      number.className = "stat-value";
      number.textContent = String(value);
      row.append(name, track, number);
      rows.append(row);
    });
    const total = stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    const totalRow = document.createElement("div");
    totalRow.className = "stat-row stat-total-row";
    const totalLabel = document.createElement("span");
    totalLabel.className = "stat-name";
    totalLabel.textContent = "TOTAL";
    const totalTrack = document.createElement("span");
    totalTrack.className = "stat-track stat-total-track";
    totalTrack.setAttribute("aria-hidden", "true");
    const totalValue = document.createElement("span");
    totalValue.className = "stat-value stat-total-value";
    totalValue.textContent = String(total);
    totalRow.append(totalLabel, totalTrack, totalValue);
    rows.append(totalRow);
    return rows;
  }

  function setTheme(theme, save = true) {
    const shiny = theme === "shiny";
    document.body.dataset.theme = shiny ? "shiny" : "normal";
    const toggle = document.querySelector("#theme-toggle");
    const label = document.querySelector("#theme-toggle-label");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(shiny));
      toggle.title = `Cambiar a Rayquaza ${shiny ? "normal" : "shiny"}`;
    }
    if (label) label.textContent = `RAYQUAZA ${shiny ? "SHINY" : "NORMAL"}`;
    document.querySelectorAll("[data-rayquaza-normal][data-rayquaza-shiny], #hero-rayquaza").forEach(image => {
      const normal = image.dataset.rayquazaNormal || image.dataset.normal;
      const shinyImage = image.dataset.rayquazaShiny || image.dataset.shiny;
      image.src = shiny ? shinyImage : normal;
      image.onerror = () => {
        image.onerror = null;
        image.src = shiny
          ? "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/384.png"
          : normal;
      };
    });
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = shiny ? "#080a0d" : "#07140f";
    updatePokemonImages(shiny);
    if (save) {
      try { localStorage.setItem("rayquaza-theme", shiny ? "shiny" : "normal"); } catch { }
    }
  }

  function initializeTheme() {
    let savedTheme = "normal";
    try { savedTheme = localStorage.getItem("rayquaza-theme") === "shiny" ? "shiny" : "normal"; } catch { }
    setTheme(savedTheme, false);
    const toggle = document.querySelector("#theme-toggle");
    toggle?.addEventListener("click", () => setTheme(document.body.dataset.theme === "shiny" ? "normal" : "shiny"));
  }

  function updateConnectionStatus() {
    const indicator = document.querySelector("#connection-indicator");
    const label = document.querySelector("#connection-label");
    if (!indicator || !label) return;
    const offline = !navigator.onLine;
    indicator.dataset.state = offline ? "offline" : "online";
    label.textContent = offline ? "SIN INTERNET · MOSTRANDO CACHÉ" : "RED DISPONIBLE · CACHÉ ACTIVA";
  }

  async function registerOfflineSupport() {
    if (!("serviceWorker" in navigator)) return;
    const reloadKey = "esmeralda-service-worker-ready";
    if (!navigator.serviceWorker.controller && sessionStorage.getItem(reloadKey) !== "1") {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        sessionStorage.setItem(reloadKey, "1");
        window.location.reload();
      }, { once: true });
    }
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch {
      const indicator = document.querySelector("#connection-indicator");
      const label = document.querySelector("#connection-label");
      if (indicator) indicator.dataset.state = "offline";
      if (label) label.textContent = "CACHÉ OFFLINE NO DISPONIBLE";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initializeTheme();
    updateConnectionStatus();
    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);
    registerOfflineSupport();
  });

  window.PokedexCore = { API_BASE, TYPE_NAMES, TYPE_ORDER, TYPE_COLORS, STAT_NAMES, normalizeText, fetchJson, getPokemonIndex, getPokemonDetails, getPokemon, getTypePokemon, getTypeRelations, pokemonIdFromUrl, makeTypeChip, bindPokemonImage, createStatRows, setTheme, initializeTheme };
})();
