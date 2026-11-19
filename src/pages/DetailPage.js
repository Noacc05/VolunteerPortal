import { Icon } from '../components/Icon.js';
import { state, getSelectedOpportunity } from '../state.js';
import { escapeHtml } from '../utils.js';

export function DetailPage() {
  const selected = getSelectedOpportunity();

  if (!selected) {
    return `
      <main class="detail-page">
        <button type="button" class="back-link" data-go="opportunities">← Back to opportunities</button>
        <div class="empty-state" style="margin-top: 3rem;">
          <p class="eyebrow">Opportunity details</p>
          <h2>No opportunity found</h2>
          <p>The opportunity you are looking for does not exist or has been removed.</p>
          <button type="button" class="button button--primary" data-go="opportunities">Browse opportunities</button>
        </div>
      </main>
    `;
  }

  const isSaved = state.saved.includes(selected.id);
  const isRestrictedRole = state.signedIn && ["organization", "admin"].includes(state.role);
  const tagsHtml =
    selected.tags && selected.tags.length
      ? `<div class="tags-container tags-container--large">${selected.tags.map((t) => `<span class="tag-chip tag-chip--large">${escapeHtml(t)}</span>`).join("")}</div>`
      : "";

  return `
    <main class="detail-page">
      <button type="button" class="back-link" data-go="opportunities">← Back to opportunities</button>
      <div class="detail-layout">
        <article class="detail-main">
          <div class="detail-accent">${escapeHtml(selected.tag || "Volunteer")}</div>
          <p class="eyebrow">${escapeHtml(selected.organization)}</p>
          <h1>${escapeHtml(selected.title)}</h1>
          ${tagsHtml}
          <div class="metadata metadata--large">
            <span>${Icon("pin")} ${escapeHtml(selected.location)}</span>
            <span>
              ${Icon("calendar")} ${escapeHtml(selected.schedule)}
              ${
                selected.isRepeating
                  ? `<span class="repeat-badge">${Icon("calendar", 14)} Recurring (${escapeHtml(selected.repeatFrequency || "Weekly")})</span>`
                  : ""
              }
            </span>
          </div>
          <hr />
          <h2>About this opportunity</h2>
          <p>${escapeHtml(selected.description)} You’ll work alongside staff and other volunteers, receive an orientation, and have a dedicated contact throughout your experience.</p>
          ${
            selected.requirements
              ? `
            <h2>Volunteer requirements</h2>
            <p>${escapeHtml(selected.requirements)}</p>
          `
              : ""
          }
          <h2>What you’ll do</h2>
          <ul>
            <li>Welcome and support community members</li>
            <li>Collaborate with a small, friendly volunteer team</li>
            <li>Help keep the space organized, safe and inclusive</li>
          </ul>
          <h2>Good to know</h2>
          <div class="info-grid">
            <div><span>Age requirement</span><strong>${escapeHtml(selected.age || "All ages")}</strong></div>
            <div><span>Accessibility</span><strong>${escapeHtml(selected.accessibility || "Standard")}</strong></div>
            <div><span>Event type</span><strong>${selected.isRepeating ? `Repeating (${escapeHtml(selected.repeatFrequency || "Weekly")})` : "One-time event"}</strong></div>
            <div><span>Categories / Tags</span><strong>${escapeHtml((selected.tags && selected.tags.join(", ")) || selected.tag || "General")}</strong></div>
          </div>
        </article>
        <aside class="action-card">
          <p class="eyebrow">Ready to help?</p>
          <h2>Join this opportunity</h2>
          <p>Your profile details can be included automatically.</p>
          ${
            isRestrictedRole
              ? `
            <p class="section-hint" style="margin-bottom: 0.75rem; color: #666;">
              Organization and admin accounts cannot apply. Volunteer accounts can apply to this role.
            </p>
          `
              : `<button type="button" class="button button--primary full-width" data-action="apply-now">Apply now</button>`
          }
          <button type="button" class="button button--secondary full-width" data-save-detail="${selected.id}">
            ${Icon("heart", 18)} ${isSaved ? "Saved" : "Save for later"}
          </button>
        </aside>
      </div>
    </main>
  `;
}

export const detailPageHtml = DetailPage;
