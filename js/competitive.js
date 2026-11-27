"use strict";

const Core = window.PokedexCore;
const SMOGON_DATA = "https://raw.githubusercontent.com/pkmn/smogon/main/data/sets";
const COMPETITIVE_FORMATS = {
  gen9ubers: "Generación 9 · Ubers", gen9ou: "Generación 9 · OU", gen9uu: "Generación 9 · UU",
  gen9ru: "Generación 9 · RU", gen9nationaldex: "Generación 9 · National Dex", gen9vgc2025: "Generación 9 · VGC 2025"
};
const SHOWDOWN_STATS = { hp: "HP", atk: "Atk", def: "Def", spa: "SpA", spd: "SpD", spe: "Spe" };
const DISPLAY_STATS = { hp: "PS", atk: "Atq", def: "Def", spa: "At. Esp.", spd: "Def. Esp.", spe: "Vel" };
const elements = {
  form: document.querySelector("#competitive-search-form"), search: document.querySelector("#competitive-search"),
  type: document.querySelector("#competitive-type"), format: document.querySelector("#competitive-format"),
  status: document.querySelector("#competitive-status"), results: document.querySelector("#competitive-results"),
  detail: document.querySelector("#competitive-detail"), empty: document.querySelector("#competitive-empty"),
  formatLabel: document.querySelector("#competitive-format-label"), pokemonName: document.querySelector("#competitive-pokemon-name"),
  pokemonImage: document.querySelector("#competitive-pokemon-image"), tabs: document.querySelector("#set-tabs"),
  content: document.querySelector("#set-content"), copy: document.querySelector("#copy-showdown"), announcement: document.querySelector("#live-announcement")
};
const state = {
  formatData: new Map(), typeMembers: new Map(), pokemon: new Map(), requestId: 0,
  species: "", sets: [], selectedSet: 0, choices: {}, showdownText: ""
};

function showStatus(message, stateName = "") {
  elements.status.textContent = message;
  elements.status.dataset.state = stateName;
  elements.status.hidden = !message;
}
function formatSpeciesName(name) { return name.replaceAll("-", " ").replace(/\b\w/g, letter => letter.toUpperCase()); }
function getSmogonFormatData(format) {
  if (!state.formatData.has(format)) {
    const request = fetch(`${SMOGON_DATA}/${format}.json`).then(response => {
      if (!response.ok) throw new Error(`No se pudo cargar ${COMPETITIVE_FORMATS[format] || format} desde el archivo de Smogon.`);
      return response.json();
    }).catch(error => { state.formatData.delete(format); throw error; });
    state.formatData.set(format, request);
  }
  return state.formatData.get(format);
}
function getCompetitiveTypeEntries(typeName) {
  if (!state.typeMembers.has(typeName)) {
    const request = Core.getTypePokemon(typeName).then(entries => new Set(entries.map(entry => Core.normalizeText(entry.name)))).catch(error => {
      state.typeMembers.delete(typeName);
      throw error;
    });
    state.typeMembers.set(typeName, request);
  }
  return state.typeMembers.get(typeName);
}
function renderResults(entries, format) {
  elements.results.replaceChildren();
  const fragment = document.createDocumentFragment();
  entries.slice(0, 60).forEach(([species, sets]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "competitive-result";
    button.setAttribute("aria-pressed", String(state.species === species));
    const name = document.createElement("span");
    name.className = "competitive-result-name";
    name.textContent = formatSpeciesName(species);
    const meta = document.createElement("span");
    meta.className = "competitive-result-meta";
    const count = Object.keys(sets).length;
    meta.textContent = `${count} ${count === 1 ? "SET" : "SETS"}`;
    button.append(name, meta);
    button.addEventListener("click", () => selectPokemon(species, sets, format));
    fragment.append(button);
  });
  elements.results.append(fragment);
}
async function searchCompetitive(event) {
  event?.preventDefault();
  const requestId = ++state.requestId;
  const format = elements.format.value;
  const query = Core.normalizeText(elements.search.value);
  const selectedType = elements.type.value;
  state.species = "";
  elements.detail.hidden = true;
  elements.empty.hidden = true;
  elements.results.replaceChildren();
  showStatus("Consultando los sets publicados por Smogon…", "loading");
  try {
    const [formatData, typeMembers] = await Promise.all([
      getSmogonFormatData(format), selectedType ? getCompetitiveTypeEntries(selectedType) : Promise.resolve(null)
    ]);
    if (requestId !== state.requestId) return;
    const entries = Object.entries(formatData).filter(([species]) =>
      (!query || Core.normalizeText(species).includes(query)) && (!typeMembers || typeMembers.has(Core.normalizeText(species)))
    );
    if (!entries.length) {
      showStatus("", "");
      elements.empty.hidden = false;
      return;
    }
    renderResults(entries, format);
    const shown = Math.min(entries.length, 60);
    showStatus(entries.length > shown
      ? `${entries.length} resultados; mostrando ${shown}. Escribe un nombre para acotar la búsqueda.`
      : `${entries.length} Pokémon con sets disponibles en ${COMPETITIVE_FORMATS[format]}.`, "success");
    if (query && entries.length === 1) await selectPokemon(entries[0][0], entries[0][1], format);
  } catch (error) {
    if (requestId !== state.requestId) return;
    showStatus(error.message || "No se pudieron cargar los datos de Smogon. Comprueba tu conexión e inténtalo de nuevo.", "error");
  }
}
function setChoice(container, value, key, formatter = item => String(item)) {
  if (value === undefined || value === null || value === "") {
    const missing = document.createElement("span");
    missing.className = "set-empty-note";
    missing.textContent = "No especificado por Smogon";
    container.append(missing);
    return "";
  }
  const options = Array.isArray(value) ? value : [value];
  const selectedIndex = Math.min(state.choices[key] || 0, options.length - 1);
  options.forEach((option, index) => {
    if (options.length === 1) {
      const chip = document.createElement("span");
      chip.className = "set-option is-static";
      chip.textContent = formatter(option);
      container.append(chip);
      return;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "set-option";
    button.textContent = formatter(option);
    button.dataset.choiceKey = key;
    button.dataset.choiceIndex = String(index);
    button.setAttribute("aria-pressed", String(index === selectedIndex));
    button.addEventListener("click", () => {
      state.choices[key] = index;
      renderSelectedSet();
      [...elements.content.querySelectorAll(".set-option")].find(candidate =>
        candidate.dataset.choiceKey === key && candidate.dataset.choiceIndex === String(index)
      )?.focus();
    });
    container.append(button);
  });
  return options[selectedIndex];
}
function makeSetField(label, value, key, formatter) {
  const group = document.createElement("div");
  group.className = "set-field-group";
  const heading = document.createElement("span");
  heading.className = "set-field-label";
  heading.textContent = label;
  const options = document.createElement("div");
  options.className = "set-alternatives";
  const selected = setChoice(options, value, key, formatter);
  group.append(heading, options);
  return { group, selected };
}
function formatSpread(spread, labels, keepZero = false) {
  if (!spread || typeof spread !== "object" || Array.isArray(spread)) return "";
  return Object.entries(spread).filter(([, value]) => keepZero || Number(value) > 0)
    .map(([key, value]) => `${value} ${labels[key] || key}`).join(" / ") || "0";
}
function makeSetTypeChip(name, multiplier) {
  const chip = document.createElement("span");
  chip.className = "type-chip";
  chip.style.setProperty("--type-color", Core.TYPE_COLORS[name] || "#8ca094");
  chip.textContent = `${Core.TYPE_NAMES[name] || name} ×${multiplier}`;
  return chip;
}
async function getDefensiveMatchups(pokemon) {
  const relations = await Promise.all(pokemon.types.map(entry => Core.getTypeRelations(entry.type.name)));
  const damage = Core.TYPE_ORDER.map(attackType => {
    const multiplier = relations.reduce((result, relation) => {
      const chart = relation.damage_relations;
      if (chart.no_damage_from.some(type => type.name === attackType)) return 0;
      if (chart.double_damage_from.some(type => type.name === attackType)) return result * 2;
      if (chart.half_damage_from.some(type => type.name === attackType)) return result * 0.5;
      return result;
    }, 1);
    return { name: attackType, multiplier };
  });
  return { weaknesses: damage.filter(item => item.multiplier > 1), resistances: damage.filter(item => item.multiplier < 1), stats: pokemon.stats };
}
function createBaseStats(stats) {
  const group = document.createElement("div");
  group.className = "set-field-group competitive-base-stats";
  const title = document.createElement("span");
  title.className = "set-field-label";
  title.textContent = "ESTADÍSTICAS BASE · POKÉAPI";
  group.append(title, Core.createStatRows(stats, "competitive-stats-list"));
  return group;
}
function createMatchupGroup(titleText, matches) {
  const group = document.createElement("div");
  group.className = "set-field-group matchup-group";
  const title = document.createElement("span");
  title.className = "set-field-label";
  title.textContent = titleText;
  const list = document.createElement("div");
  list.className = "set-alternatives";
  if (matches.length) matches.forEach(({ name, multiplier }) => list.append(makeSetTypeChip(name, multiplier)));
  else {
    const none = document.createElement("span");
    none.className = "set-empty-note";
    none.textContent = "Ninguno";
    list.append(none);
  }
  group.append(title, list);
  return group;
}
function buildShowdownText(species, selected) {
  const lines = [`${species}${selected.item ? ` @ ${selected.item}` : ""}`];
  if (selected.ability) lines.push(`Ability: ${selected.ability}`);
  if (selected.teratypes) lines.push(`Tera Type: ${selected.teratypes}`);
  if (selected.evs) lines.push(`EVs: ${formatSpread(selected.evs, SHOWDOWN_STATS)}`);
  if (selected.nature) lines.push(`${selected.nature} Nature`);
  if (selected.ivs && typeof selected.ivs === "object" && !Array.isArray(selected.ivs)) lines.push(`IVs: ${formatSpread(selected.ivs, SHOWDOWN_STATS, true)}`);
  (selected.moves || []).filter(Boolean).forEach(move => lines.push(`- ${move}`));
  return lines.join("\n");
}
function renderSelectedSet() {
  const [role, set] = state.sets[state.selectedSet] || [];
  if (!set) return;
  const content = elements.content;
  content.replaceChildren();
  const profile = document.createElement("div");
  profile.className = "set-profile";
  const roleHeading = document.createElement("p");
  roleHeading.className = "set-role-label";
  roleHeading.textContent = `ROL · ${role}`;
  profile.append(roleHeading);
  const selected = {};
  const fields = [
    ["HABILIDAD", set.ability, "ability"], ["OBJETO", set.item, "item"], ["NATURALEZA", set.nature, "nature"],
    ["EVs", set.evs, "evs", value => formatSpread(value, DISPLAY_STATS)],
    ["IVs", set.ivs, "ivs", value => formatSpread(value, DISPLAY_STATS, true) || "31 por defecto"]
  ];
  fields.forEach(([label, value, key, formatter]) => {
    const field = makeSetField(label, value, `${role}:${key}`, formatter);
    selected[key] = field.selected;
    profile.append(field.group);
  });
  const tera = makeSetField("TERATIPO", set.teratypes, `${role}:teratypes`, value => Core.TYPE_NAMES[String(value).toLowerCase()] || value);
  selected.teratypes = tera.selected;
  profile.append(tera.group);
  const movesGroup = document.createElement("div");
  movesGroup.className = "set-field-group moves-field-group";
  const movesHeading = document.createElement("span");
  movesHeading.className = "set-field-label";
  movesHeading.textContent = "MOVIMIENTOS · ALTERNATIVAS POR ESPACIO";
  const moveSlots = document.createElement("div");
  moveSlots.className = "set-move-slots";
  selected.moves = [];
  (Array.isArray(set.moves) ? set.moves : []).forEach((move, index) => {
    const slot = document.createElement("div");
    slot.className = "set-move-slot";
    const number = document.createElement("span");
    number.className = "move-slot-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const choices = document.createElement("span");
    choices.className = "set-alternatives";
    slot.append(number);
    selected.moves.push(setChoice(choices, move, `${role}:move:${index}`));
    slot.append(choices);
    moveSlots.append(slot);
  });
  movesGroup.append(movesHeading, moveSlots);
  profile.append(movesGroup);
  content.append(profile);
  state.showdownText = buildShowdownText(state.species, selected);
  const matchups = document.createElement("div");
  matchups.className = "competitive-matchups";
  const loading = document.createElement("p");
  loading.className = "set-empty-note";
  loading.textContent = "Consultando debilidades, resistencias y estadísticas en PokéAPI…";
  matchups.append(loading);
  content.append(matchups);
  const pokemonKey = state.species.toLowerCase().replaceAll(" ", "-");
  if (!state.pokemon.has(pokemonKey)) {
    const request = Core.getPokemon(pokemonKey).catch(error => { state.pokemon.delete(pokemonKey); throw error; });
    state.pokemon.set(pokemonKey, request);
  }
  const selectedSpecies = state.species;
  state.pokemon.get(pokemonKey).then(getDefensiveMatchups).then(results => {
    if (state.species !== selectedSpecies || !matchups.isConnected) return;
    matchups.replaceChildren(createMatchupGroup("DEBILIDADES", results.weaknesses), createMatchupGroup("RESISTENCIAS E INMUNIDADES", results.resistances), createBaseStats(results.stats));
  }).catch(() => {
    if (!matchups.isConnected) return;
    matchups.replaceChildren();
    const unavailable = document.createElement("p");
    unavailable.className = "set-empty-note matchup-unavailable";
    unavailable.textContent = "No se pudieron consultar debilidades, resistencias y estadísticas en PokéAPI.";
    matchups.append(unavailable);
  });
}
function activateTab(index) {
  state.selectedSet = index;
  elements.tabs.querySelectorAll('[role="tab"]').forEach((tab, tabIndex) => {
    const active = tabIndex === index;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active) tab.focus();
  });
  elements.content.setAttribute("aria-labelledby", `set-tab-${index}`);
  renderSelectedSet();
}
function onTabKeydown(event) {
  const tabs = [...elements.tabs.querySelectorAll('[role="tab"]')];
  const index = tabs.indexOf(event.currentTarget);
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else return;
  event.preventDefault();
  activateTab(next);
}
function selectPokemon(species, sets, format) {
  state.species = species;
  state.sets = Object.entries(sets);
  state.selectedSet = 0;
  state.choices = {};
  elements.results.querySelectorAll(".competitive-result").forEach(button => {
    button.setAttribute("aria-pressed", String(button.querySelector(".competitive-result-name").textContent === formatSpeciesName(species)));
  });
  elements.pokemonName.textContent = formatSpeciesName(species);
  elements.formatLabel.textContent = COMPETITIVE_FORMATS[format] || format;
  elements.detail.hidden = false;
  elements.empty.hidden = true;
  elements.tabs.replaceChildren();
  state.sets.forEach(([role], index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `set-tab-${index}`;
    tab.className = "set-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "set-content");
    tab.setAttribute("aria-selected", String(index === 0));
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.textContent = role;
    tab.addEventListener("click", () => activateTab(index));
    tab.addEventListener("keydown", onTabKeydown);
    elements.tabs.append(tab);
  });
  elements.content.setAttribute("aria-labelledby", "set-tab-0");
  const key = species.toLowerCase().replaceAll(" ", "-");
  Core.getPokemon(key).then(pokemon => {
    if (state.species === species) Core.bindPokemonImage(elements.pokemonImage, pokemon);
  }).catch(() => {
    if (state.species === species) elements.pokemonImage.removeAttribute("src");
  });
  renderSelectedSet();
}
async function copyShowdownSet() {
  if (!state.showdownText) return;
  try { await navigator.clipboard.writeText(state.showdownText); }
  catch {
    const textArea = document.createElement("textarea");
    textArea.value = state.showdownText;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.append(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
  elements.announcement.textContent = "Set copiado al portapapeles en formato Pokémon Showdown.";
  elements.copy.dataset.copied = "true";
  window.setTimeout(() => { delete elements.copy.dataset.copied; }, 1600);
}
function populateTypeFilter() {
  const fragment = document.createDocumentFragment();
  Object.entries(Core.TYPE_NAMES).forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    fragment.append(option);
  });
  elements.type.append(fragment);
}

elements.form.addEventListener("submit", searchCompetitive);
elements.type.addEventListener("change", searchCompetitive);
elements.format.addEventListener("change", searchCompetitive);
elements.copy.addEventListener("click", copyShowdownSet);
elements.search.value = "Rayquaza";
populateTypeFilter();
searchCompetitive();
