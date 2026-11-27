"use strict";

const Core = window.PokedexCore;
const matrix = document.querySelector("#type-matrix");
const status = document.querySelector("#type-status");
const form = document.querySelector("#type-matchup-form");
const typeOne = document.querySelector("#defender-type-one");
const typeTwo = document.querySelector("#defender-type-two");
const summary = document.querySelector("#type-matchup-summary");
const multipliers = new Map();
const multiplierLabels = new Map([[0, "×0"], [0.25, "×¼"], [0.5, "×½"], [1, "×1"], [2, "×2"], [4, "×4"]]);

function multiplierFromRelations(relations, opponentTypes) {
  const chart = relations.damage_relations;
  return opponentTypes.reduce((result, defender) => {
    if (chart.no_damage_to.some(type => type.name === defender)) return 0;
    if (chart.double_damage_to.some(type => type.name === defender)) return result * 2;
    if (chart.half_damage_to.some(type => type.name === defender)) return result * 0.5;
    return result;
  }, 1);
}
function multiplierClass(value) {
  if (value === 0) return "multiplier-zero";
  if (value < 1) return "multiplier-resist";
  if (value > 1) return "multiplier-weak";
  return "multiplier-neutral";
}
function renderMatrix() {
  const table = document.createElement("table");
  table.className = "type-chart-table";
  table.setAttribute("aria-label", "Tabla de efectividad de tipos; filas atacante y columnas defensor");
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.className = "type-chart-corner";
  corner.scope = "col";
  corner.textContent = "ATACANTE ↓ / DEFENSOR →";
  headRow.append(corner);
  Core.TYPE_ORDER.forEach(type => {
    const th = document.createElement("th");
    th.scope = "col";
    th.dataset.defender = type;
    th.textContent = Core.TYPE_NAMES[type];
    th.className = "type-chart-type";
    th.style.setProperty("--type-color", Core.TYPE_COLORS[type]);
    headRow.append(th);
  });
  thead.append(headRow);
  const tbody = document.createElement("tbody");
  Core.TYPE_ORDER.forEach(attacker => {
    const row = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.dataset.attacker = attacker;
    th.className = "type-chart-type";
    th.style.setProperty("--type-color", Core.TYPE_COLORS[attacker]);
    th.textContent = Core.TYPE_NAMES[attacker];
    row.append(th);
    Core.TYPE_ORDER.forEach(defender => {
      const cell = document.createElement("td");
      const value = multipliers.get(attacker)?.get(defender) ?? 1;
      cell.dataset.attacker = attacker;
      cell.dataset.defender = defender;
      cell.className = `type-chart-cell ${multiplierClass(value)}`;
      cell.textContent = multiplierLabels.get(value) || `×${value}`;
      cell.setAttribute("aria-label", `${Core.TYPE_NAMES[attacker]} contra ${Core.TYPE_NAMES[defender]}: ${cell.textContent}`);
      row.append(cell);
    });
    tbody.append(row);
  });
  table.append(thead, tbody);
  matrix.replaceChildren(table);
  const clearHighlight = () => table.querySelectorAll(".is-highlighted").forEach(item => item.classList.remove("is-highlighted"));
  const highlightCell = cell => {
    clearHighlight();
    table.querySelectorAll(`[data-attacker="${cell.dataset.attacker}"]`).forEach(item => item.classList.add("is-highlighted"));
    table.querySelectorAll(`[data-defender="${cell.dataset.defender}"]`).forEach(item => item.classList.add("is-highlighted"));
  };
  table.addEventListener("pointerover", event => {
    const cell = event.target.closest("[data-attacker][data-defender]");
    if (!cell) return;
    highlightCell(cell);
  });
  table.addEventListener("click", event => {
    const cell = event.target.closest("[data-attacker][data-defender]");
    if (!cell) return;
    table.dataset.selectedCell = `${cell.dataset.attacker}:${cell.dataset.defender}`;
    highlightCell(cell);
  });
  table.addEventListener("pointerleave", () => {
    const [attacker, defender] = (table.dataset.selectedCell || "").split(":");
    const selectedCell = attacker && defender
      ? table.querySelector(`[data-attacker="${attacker}"][data-defender="${defender}"]`)
      : null;
    if (selectedCell) highlightCell(selectedCell);
    else clearHighlight();
  });
}
function createSummaryGroup(title, entries) {
  const group = document.createElement("section");
  group.className = "type-summary-group";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const list = document.createElement("div");
  list.className = "type-summary-list";
  if (entries.length) {
    entries.forEach(({ name, value }) => {
      const chip = Core.makeTypeChip(name);
      const multiplier = document.createElement("strong");
      multiplier.textContent = multiplierLabels.get(value) || `×${value}`;
      chip.append(multiplier);
      list.append(chip);
    });
  } else {
    const none = document.createElement("p");
    none.className = "set-empty-note";
    none.textContent = "Ninguno";
    list.append(none);
  }
  group.append(heading, list);
  return group;
}
function updateSummary() {
  const selected = [...new Set([typeOne.value, typeTwo.value].filter(Boolean))];
  if (!selected.length) {
    summary.replaceChildren();
    return;
  }
  const results = Core.TYPE_ORDER.map(attacker => {
    const value = selected.reduce((result, defender) => result * (multipliers.get(attacker)?.get(defender) ?? 1), 1);
    return { name: attacker, value };
  });
  summary.replaceChildren(
    createSummaryGroup("DEBILIDADES", results.filter(item => item.value > 1)),
    createSummaryGroup("RESISTENCIAS", results.filter(item => item.value > 0 && item.value < 1)),
    createSummaryGroup("INMUNIDADES", results.filter(item => item.value === 0))
  );
}
function populateSelectors() {
  [typeOne, typeTwo].forEach(select => {
    Core.TYPE_ORDER.forEach(type => {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = Core.TYPE_NAMES[type];
      select.append(option);
    });
  });
}
async function loadTypeChart() {
  status.dataset.state = "loading";
  status.textContent = "Consultando relaciones de tipos en PokéAPI…";
  try {
    const results = await Promise.all(Core.TYPE_ORDER.map(type => Core.getTypeRelations(type)));
    Core.TYPE_ORDER.forEach((attacker, index) => {
      const row = new Map();
      Core.TYPE_ORDER.forEach(defender => row.set(defender, multiplierFromRelations(results[index], [defender])));
      multipliers.set(attacker, row);
    });
    renderMatrix();
    status.textContent = "Matriz cargada desde PokéAPI.";
    status.dataset.state = "success";
    updateSummary();
  } catch (error) {
    status.textContent = error.message || "No se pudo cargar la matriz de tipos.";
    status.dataset.state = "error";
  }
}
form.addEventListener("submit", event => { event.preventDefault(); updateSummary(); });
typeOne.addEventListener("change", updateSummary);
typeTwo.addEventListener("change", updateSummary);
populateSelectors();
loadTypeChart();
