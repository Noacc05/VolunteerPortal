import { Icon } from '../components/Icon.js';
import { state } from '../state.js';
import { escapeHtml } from '../utils.js';

export function ApplicationsPage() {
  const validAppliedItems = state.applied
    .map((id) => state.opportunities.find((entry) => entry.id === id))
    .filter(Boolean);

  const rowsHtml = validAppliedItems
    .map((item) => {
      const applicationStatus = state.userApplications.find((entry) => entry.opportunityId === item.id)?.status;
      const statusLabel = applicationStatus === 'approved' ? 'Approved' : applicationStatus === 'denied' ? 'Denied' : 'Submitted';
      const statusClass = applicationStatus === 'approved' ? 'status--approved' : applicationStatus === 'denied' ? 'status--denied' : '';
      return `
        <article class="application-row">
          <div>
            <span class="status ${statusClass}">${statusLabel}</span>
            <h2>${escapeHtml(item.title)}</h2>
            <p>${escapeHtml(item.organization)} · ${escapeHtml(item.location)}</p>
          </div>
          <div class="row-actions">
            <button type="button" class="button button--secondary" data-edit-application="${item.id}">
              ${Icon("edit", 17)} Edit
            </button>
            <button type="button" class="icon-button" aria-label="Delete application" data-delete-application="${item.id}">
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
          <p class="eyebrow">Volunteer dashboard</p>
          <h1>My applications</h1>
          <p>Review and update the opportunities you’ve applied to.</p>
        </div>
        <button type="button" class="button button--secondary" data-go="opportunities">Browse opportunities</button>
      </div>
      <div class="tabs">
        <button type="button" data-go="profile">Profile</button>
        <button type="button" class="active">Applications <span>${validAppliedItems.length}</span></button>
        <button type="button" data-action="view-saved">Saved <span>${state.saved.length}</span></button>
      </div>
      <div class="list-panel">
        ${
          rowsHtml ||
          `
          <div class="empty-state">
            <h3>No active applications</h3>
            <p>Explore opportunities to find meaningful ways to contribute.</p>
            <button type="button" class="button button--primary" data-go="opportunities" style="margin-top: 1rem;">
              Browse opportunities
            </button>
          </div>
        `
        }
      </div>
    </main>
  `;
}

export const applicationsPageHtml = ApplicationsPage;
