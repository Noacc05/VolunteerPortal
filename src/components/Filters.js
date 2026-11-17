import { state } from '../state.js';
import { escapeHtml } from '../utils.js';

export function Filters(allTags) {
  const viewChoices = [
    ["all", "All opportunities"],
    ["saved", "Saved"],
    ["applied", "Applied to"],
  ]
    .map(
      ([value, label]) => `
      <label class="choice">
        <input type="radio" name="view" value="${value}" ${state.view === value ? "checked" : ""} />
        <span>${escapeHtml(label)}</span>
      </label>
    `,
    )
    .join("");

  const tagChoices = allTags
    .map((tag) => {
      const checked = state.selectedTags.includes(tag);
      return `
        <label class="choice">
          <input type="checkbox" data-filter-tag="${escapeHtml(tag)}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(tag)}</span>
        </label>
      `;
    })
    .join("");

  const filterLocations = [
    "All locations",
    "Guelph, ON",
    "Downtown Guelph",
    "Wellington County",
    "Dufferin County",
    "Fergus, ON",
    "Remote",
  ];

  return `
    <aside class="filters">
      <div class="filter-heading">
        <h2>Filter</h2>
        <button type="button" data-action="clear-filters">Clear all</button>
      </div>
      <fieldset>
        <legend>My opportunities</legend>
        ${viewChoices}
      </fieldset>
      <fieldset>
        <legend>Tags &amp; Categories ${state.selectedTags.length > 0 ? `(${state.selectedTags.length})` : ""}</legend>
        <div class="tags-filter-list">${tagChoices}</div>
      </fieldset>
      <fieldset>
        <legend>Age requirement</legend>
        <select id="filter-age">
          ${["Any age", "14+", "16+", "18+"]
            .map(
              (opt) =>
                `<option value="${opt}" ${state.age === opt ? "selected" : ""}>${opt}</option>`,
            )
            .join("")}
        </select>
      </fieldset>
      <fieldset>
        <legend>Accessibility</legend>
        <label class="choice">
          <input type="checkbox" id="filter-access" ${state.access ? "checked" : ""} />
          <span>Accessible options</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Location</legend>
        <select id="filter-location">
          ${filterLocations
            .map(
              (loc) =>
                `<option value="${escapeHtml(loc)}" ${state.locationFilter === loc ? "selected" : ""}>${escapeHtml(loc)}</option>`,
            )
            .join("")}
        </select>
      </fieldset>
    </aside>
  `;
}

export const filtersHtml = Filters;
