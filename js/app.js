"use strict";

const Core = window.PokedexCore;
const PAGE_SIZE = 24;
const elements = {
  form: document.querySelector("#search-form"), search: document.querySelector("#pokemon-search"),
  clearSearch: document.querySelector("#clear-search"), typeFilter: document.querySelector("#type-filter"),
  resetFilters: document.querySelector("#reset-filters"), grid: document.querySelector("#pokemon-grid"),
  status: document.querySelector("#status"), loading: document.querySelector("#loading"),
  loadingText: document.querySelector("#loading-text"), empty: document.querySelector("#empty-state"),
  count: document.querySelector("#result-count"), loadMore: document.querySelector("#load-more"),
  dialog: document.querySelector("#detail-dialog"), dialogPanel: document.querySelector(".detail-panel"),
  closeDetail: document.querySelector("#close-detail")
};
const state = { entries: [], renderedCount: 0, requestId: 0, selectedType: "", searchTerm: "", closingDialog: false };

function setLoading(visible, text = "Consultando la Pokédex…") {
  elements.loading.hidden = !visible;
  elements.loadingText.textContent = text;
}
function showStatus(message) { elements.status.textContent = message; elements.status.hidden = false; }
function clearStatus() { elements.status.textContent = ""; elements.status.hidden = true; }

function createPokemonCard(pokemon, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pokemon-card";
  button.style.setProperty("--card-accent", Core.TYPE_COLORS[pokemon.types[0]?.type.name] || "#1f8a5b");
  button.style.setProperty("--card-delay", `${Math.min(index % PAGE_SIZE, 12) * 28}ms`);
  button.setAttribute("aria-label", `Abrir ficha de ${pokemon.name}, número ${pokemon.id}`);
  const top = document.createElement("span");
  top.className = "card-topline";
  const number = document.createElement("span");
  number.className = "card-number";
  number.textContent = `N.º ${String(pokemon.id).padStart(4, "0")}`;
  const marker = document.createElement("span");
  marker.className = "card-corner";
  marker.setAttribute("aria-hidden", "true");
  top.append(number, marker);
  const art = document.createElement("span");
  art.className = "card-art";
  const image = document.createElement("img");
  Core.bindPokemonImage(image, pokemon);
  image.alt = "";
  image.loading = "lazy";
  art.append(image);
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = pokemon.name.replaceAll("-", " ");
  const types = document.createElement("span");
  types.className = "type-list";
  pokemon.types.forEach(entry => types.append(Core.makeTypeChip(entry.type.name)));
  button.append(top, art, name, types);
  button.addEventListener("click", () => openDetail(pokemon));
  return button;
}

function updateCount() {
  const rendered = state.renderedCount;
  const total = state.entries.length;
  elements.count.textContent = total === 0 ? "0 resultados" : `${rendered} de ${total} Pokémon`;
  elements.loadMore.hidden = rendered >= total || total === 0;
}
function applySearch(entries, query) {
  if (!query) return entries;
  const normalizedQuery = Core.normalizeText(query.replace(/^#/, ""));
  if (/^\d+$/.test(normalizedQuery)) {
    const wantedId = Number(normalizedQuery);
    return entries.filter(entry => Core.pokemonIdFromUrl(entry.url) === wantedId);
  }
  return entries.filter(entry => Core.normalizeText(entry.name).includes(normalizedQuery));
}
async function getFilteredEntries() {
  const baseEntries = state.selectedType ? await Core.getTypePokemon(state.selectedType) : await Core.getPokemonIndex();
  return applySearch(baseEntries, state.searchTerm);
}
async function renderNextPage(requestId) {
  const nextEntries = state.entries.slice(state.renderedCount, state.renderedCount + PAGE_SIZE);
  if (!nextEntries.length) { updateCount(); return; }
  setLoading(true, state.renderedCount === 0 ? "Consultando la Pokédex…" : "Cargando más Pokémon…");
  elements.loadMore.disabled = true;
  try {
    const settled = await Promise.allSettled(nextEntries.map(Core.getPokemonDetails));
    if (requestId !== state.requestId) return;
    const pokemon = settled.filter(result => result.status === "fulfilled").map(result => result.value);
    pokemon.forEach((item, index) => elements.grid.append(createPokemonCard(item, state.renderedCount + index)));
    state.renderedCount += nextEntries.length;
    elements.empty.hidden = state.entries.length !== 0;
    if (pokemon.length === 0 && nextEntries.length > 0) showStatus("No se pudieron cargar estos Pokémon. Inténtalo de nuevo.");
    else clearStatus();
  } finally {
    if (requestId === state.requestId) {
      setLoading(false);
      elements.loadMore.disabled = false;
      updateCount();
    }
  }
}
async function refreshCatalog() {
  const requestId = ++state.requestId;
  state.searchTerm = elements.search.value;
  state.renderedCount = 0;
  state.entries = [];
  elements.grid.replaceChildren();
  elements.empty.hidden = true;
  elements.loadMore.hidden = true;
  elements.count.textContent = "Buscando en el archivo…";
  clearStatus();
  setLoading(true);
  try {
    state.entries = await getFilteredEntries();
    if (requestId !== state.requestId) return;
    elements.empty.hidden = state.entries.length !== 0;
    if (state.entries.length === 0) {
      elements.count.textContent = "0 resultados";
      setLoading(false);
      elements.empty.hidden = false;
      return;
    }
    await renderNextPage(requestId);
  } catch (error) {
    if (requestId !== state.requestId) return;
    setLoading(false);
    elements.count.textContent = "No se pudo cargar el archivo";
    showStatus(error.message || "Ocurrió un error inesperado al consultar la PokéAPI.");
  }
}
function renderDetailStats(stats) { document.querySelector("#detail-stats").replaceChildren(Core.createStatRows(stats, "detail-stats-list")); }
function openDetail(pokemon) {
  if (state.closingDialog) return;
  const types = pokemon.types.map(entry => entry.type.name);
  elements.dialog.style.setProperty("--pokemon-accent", Core.TYPE_COLORS[types[0]] || "#1f8a5b");
  document.querySelector("#detail-number").textContent = `N.º ${String(pokemon.id).padStart(4, "0")}`;
  document.querySelector("#detail-name").textContent = pokemon.name.replaceAll("-", " ");
  document.querySelector("#detail-types").replaceChildren(...types.map(Core.makeTypeChip));
  const image = document.querySelector("#detail-image");
  Core.bindPokemonImage(image, pokemon);
  image.alt = `Ilustración oficial de ${pokemon.name.replaceAll("-", " ")}`;
  document.querySelector("#detail-height").textContent = `${(pokemon.height / 10).toFixed(1)} m`;
  document.querySelector("#detail-weight").textContent = `${(pokemon.weight / 10).toFixed(1)} kg`;
  const abilityList = document.querySelector("#detail-abilities");
  abilityList.replaceChildren();
  pokemon.abilities.forEach(({ ability, is_hidden }) => {
    const chip = document.createElement("span");
    chip.className = "ability-chip";
    chip.textContent = ability.name.replaceAll("-", " ") + (is_hidden ? " · oculta" : "");
    abilityList.append(chip);
  });
  renderDetailStats(pokemon.stats);
  elements.dialogPanel.scrollTop = 0;
  elements.dialog.showModal();
}
function closeDetail() {
  if (!elements.dialog.open || state.closingDialog) return;
  state.closingDialog = true;
  elements.dialog.classList.add("is-closing");
  window.setTimeout(() => {
    elements.dialog.close();
    elements.dialog.classList.remove("is-closing");
    state.closingDialog = false;
  }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240);
}
function populateTypeFilter() {
  const fragment = document.createDocumentFragment();
  Object.entries(Core.TYPE_NAMES).forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    fragment.append(option);
  });
  elements.typeFilter.append(fragment);
}

 elements.form.addEventListener("submit", event => { event.preventDefault(); refreshCatalog(); });
elements.search.addEventListener("search", refreshCatalog);
elements.clearSearch.addEventListener("click", () => { elements.search.value = ""; elements.search.focus(); refreshCatalog(); });
elements.typeFilter.addEventListener("change", () => { state.selectedType = elements.typeFilter.value; refreshCatalog(); });
elements.resetFilters.addEventListener("click", () => { elements.search.value = ""; elements.typeFilter.value = ""; state.selectedType = ""; refreshCatalog(); });
elements.loadMore.addEventListener("click", () => renderNextPage(state.requestId));
elements.closeDetail.addEventListener("click", closeDetail);
elements.dialog.addEventListener("click", event => { if (event.target === elements.dialog) closeDetail(); });
elements.dialog.addEventListener("cancel", event => { event.preventDefault(); closeDetail(); });
elements.dialog.addEventListener("close", () => { elements.dialog.classList.remove("is-closing"); state.closingDialog = false; });
document.querySelectorAll("[data-search]").forEach(button => button.addEventListener("click", () => { elements.search.value = button.dataset.search; refreshCatalog(); }));
populateTypeFilter();
refreshCatalog();
