import { Icon } from '../components/Icon.js';
import { Filters } from '../components/Filters.js';
import { OpportunityCard } from '../components/OpportunityCard.js';
import {
  state,
  getAllAvailableTags,
  getVisibleOpportunities,
} from '../state.js';
import { escapeHtml } from '../utils.js';

export function OpportunitiesPage() {
  const allTags = getAllAvailableTags();
  const visible = getVisibleOpportunities();
  const headingText =
    state.view === "saved"
      ? "Saved opportunities"
      : state.view === "applied"
        ? "Your applications"
        : "Explore opportunities";

  const activeTagBadges =
    state.selectedTags.length > 0
      ? `
      <div class="active-filter-chips">
        ${state.selectedTags
          .map(
            (tag) => `
          <span class="filter-badge">
            Tag: ${escapeHtml(tag)}
            <button type="button" aria-label="Remove tag filter ${escapeHtml(tag)}" data-remove-filter-tag="${escapeHtml(tag)}">×</button>
          </span>
        `,
          )
          .join("")}
        <button type="button" class="text-link" data-action="clear-tag-filters">Clear tag filters</button>
      </div>
    `
      : "";

  return `
    <main>
      <section class="page-hero">
        <p class="eyebrow">Make a difference close to home</p>
        <h1>Find your next opportunity</h1>
        <p>Discover meaningful ways to share your time and skills across Guelph, Wellington and Dufferin.</p>
        <form class="search-box" id="search-form">
          ${Icon("search")}
          <input id="search-input" aria-label="Search opportunities" placeholder="Search by keyword or organization" value="${escapeHtml(state.searchQuery)}" />
          <button type="submit" class="button button--primary">Search</button>
        </form>
      </section>
      <div class="content-layout">
        ${Filters(allTags)}
        <section class="results">
          <div class="results-header">
            <div>
              <p class="eyebrow">Volunteer opportunities</p>
              <h2>${headingText}</h2>
            </div>
            <span>${visible.length} results</span>
          </div>
          ${activeTagBadges}
          <div class="card-grid">
            ${visible.map(OpportunityCard).join("")}
          </div>
          ${
            visible.length === 0
              ? `
            <div class="empty-state">
              <h3>No opportunities match these filters</h3>
              <p>Clear a filter to see more ways to get involved.</p>
              <button type="button" class="button button--secondary" data-action="clear-filters">Clear filters</button>
            </div>
          `
              : ""
          }
        </section>
      </div>
    </main>
  `;
}

export const opportunitiesPageHtml = OpportunitiesPage;
