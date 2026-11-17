import { state } from '../state.js';
import { Icon } from './Icon.js';
import { escapeHtml } from '../utils.js';

export function OpportunityCard(item) {
  const saved = state.saved.includes(item.id);
  const tagsHtml =
    item.tags && item.tags.length
      ? `<div class="tags-container">${item.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
      : "";

  return `
    <article class="opportunity-card">
      <div class="card-accent">
        <span>${escapeHtml(item.tag)}</span>
        ${
          item.isRepeating
            ? `<span class="repeat-badge">${Icon("calendar", 13)} Repeating</span>`
            : ""
        }
      </div>
      <div class="card-content">
        <div class="card-heading">
          <div>
            <p class="eyebrow">${escapeHtml(item.organization)}</p>
            <h3>${escapeHtml(item.title)}</h3>
          </div>
          <button
            type="button"
            class="icon-button ${saved ? "is-saved" : ""}"
            data-save-id="${item.id}"
            aria-label="Save opportunity"
          >
            ${Icon("heart")}
          </button>
        </div>
        <p>${escapeHtml(item.description)}</p>
        ${tagsHtml}
        <div class="metadata">
          <span>${Icon("pin", 17)} ${escapeHtml(item.location)}</span>
          <span>${Icon("calendar", 17)} ${escapeHtml(item.schedule)}</span>
        </div>
        <button type="button" class="text-link" data-view-id="${item.id}">
          View opportunity ${Icon("arrow", 17)}
        </button>
      </div>
    </article>
  `;
}

export const opportunityCardHtml = OpportunityCard;
