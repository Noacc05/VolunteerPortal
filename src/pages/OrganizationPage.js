import { Icon } from '../components/Icon.js';
import { state } from '../state.js';
import { escapeHtml } from '../utils.js';

export function OrganizationPage() {
  const orgTitle = state.user?.profile?.orgName || "Organization";
  const rowsHtml = state.events
    .map((item) => {
      const tagsHtml =
        item.tags && item.tags.length
          ? `<div class="tags-container tags-container--compact">${item.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
          : "";
      return `
        <article class="application-row">
          <div>
            <span class="status status--live">Live</span>
            <h2>${escapeHtml(item.title)}</h2>
            <p>${escapeHtml(item.location)} · ${escapeHtml(item.schedule)}</p>
            ${tagsHtml}
          </div>
          <div class="row-actions">
            <button type="button" class="button button--secondary" data-edit-event="${item.id}">
              ${Icon("edit", 17)} Edit
            </button>
            <button type="button" class="icon-button" aria-label="Delete posting" data-delete-event="${item.id}">
              ${Icon("trash")}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <main class="dashboard-page">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">Organization dashboard</p>
          <h1>Welcome, ${escapeHtml(orgTitle)}</h1>
          <p>Create and manage opportunities for your volunteer community.</p>
        </div>
        <button type="button" class="button button--primary" data-action="create-event">
          ${Icon("plus", 18)} Create opportunity
        </button>
      </div>
      <div class="tabs">
        <button type="button" class="active">My postings <span>${state.events.length}</span></button>
        <button type="button" data-go="profile">Organization profile</button>
        <button type="button" data-action="volunteer-view">Volunteer view</button>
      </div>
      <div class="list-panel">
        ${
          rowsHtml ||
          `
          <div class="empty-state">
            <h3>No active postings</h3>
            <p>Create an opportunity to begin finding volunteers for your cause.</p>
            <button type="button" class="button button--primary" data-action="create-event" style="margin-top: 1rem;">
              ${Icon("plus", 18)} Create your first opportunity
            </button>
          </div>
        `
        }
      </div>
    </main>
  `;
}

export const organizationPageHtml = OrganizationPage;
