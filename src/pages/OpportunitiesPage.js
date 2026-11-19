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
    state.organizationFilter
      ? `${state.organizationFilter} opportunities`
      : state.view === "saved"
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
  const organizationBadge = state.organizationFilter
    ? `<div class="active-filter-chips"><span class="filter-badge">Organization: ${escapeHtml(state.organizationFilter)}<button type="button" aria-label="Clear organization filter" data-clear-organization-filter>×</button></span></div>`
    : "";

  let emptyStateHtml = "";
  if (visible.length === 0) {
    if (state.opportunities.length === 0) {
      emptyStateHtml = `
        <div class="empty-state">
          <h3>No opportunities available</h3>
          <p>There are currently no volunteer opportunities posted. Check back soon or create the first one!</p>
          ${
            state.role === "organization"
              ? `<button type="button" class="button button--primary" data-action="create-event">Post an opportunity</button>`
              : `<button type="button" class="button button--secondary" data-go="role">Sign up as an organization</button>`
          }
        </div>
      `;
    } else if (state.view === "saved") {
      emptyStateHtml = `
        <div class="empty-state">
          <h3>No saved opportunities</h3>
          <p>You haven't saved any opportunities yet. Browse listings and click the save button to keep track of roles you're interested in.</p>
          <button type="button" class="button button--secondary" data-action="clear-filters">Browse all opportunities</button>
        </div>
      `;
    } else if (state.view === "applied") {
      emptyStateHtml = `
        <div class="empty-state">
          <h3>No applications yet</h3>
          <p>You haven't applied to any opportunities yet. Explore available roles to send your first application.</p>
          <button type="button" class="button button--secondary" data-action="clear-filters">Browse all opportunities</button>
        </div>
      `;
    } else {
      emptyStateHtml = `
        <div class="empty-state">
          <h3>No opportunities match these filters</h3>
          <p>${state.searchQuery ? `No results found for "${escapeHtml(state.searchQuery)}". ` : ""}Try adjusting your search keywords, age, or location filters.</p>
          <button type="button" class="button button--secondary" data-action="clear-filters">Clear all filters</button>
        </div>
      `;
    }
  }

  return `
    <main>
      <section class="page-hero">
        <p class="eyebrow">Make a difference close to home</p>
        <h1>${state.organizationFilter ? `Volunteer with ${escapeHtml(state.organizationFilter)}` : "Find your next opportunity"}</h1>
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
          ${organizationBadge}
          <div class="card-grid">
            ${visible.map(OpportunityCard).join("")}
          </div>
          ${emptyStateHtml}
        </section>
      </div>
    </main>
  `;
}

export const opportunitiesPageHtml = OpportunitiesPage;
