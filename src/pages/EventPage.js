import {
  locationOptions,
  ageOptions,
  accessibilityOptions,
  presetTags,
} from '../data.js';
import { state, initEventDraft } from '../state.js';
import { escapeHtml } from '../utils.js';

export function EventPage() {
  if (!state.eventDraft) initEventDraft(state.selectedId);
  const d = state.eventDraft;
  const frequencies = [
    ["Weekly", "Repeats Weekly"],
    ["Bi-weekly", "Repeats Bi-weekly"],
    ["Monthly", "Repeats Monthly"],
    ["Weekdays", "Repeats Weekdays"],
    ["Saturdays", "Repeats Saturdays"],
    ["Sundays", "Repeats Sundays"],
  ];

  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="organization">← My postings</button>
        <p class="eyebrow">Organization dashboard</p>
        <h1>${d.isEdit ? "Edit opportunity" : "Create an opportunity"}</h1>
        <p>Give volunteers the details they need to decide if this is a good fit.</p>
      </div>
      <form class="profile-form" id="event-form">
        <label class="field field--wide">
          <span>Opportunity title</span>
          <input id="event-title" required type="text" placeholder="e.g. Animal Care Companion, Food Hamper Distribution" value="${escapeHtml(d.title)}" />
        </label>

        <label class="field">
          <span>Location</span>
          <select id="event-location">
            ${locationOptions.map((loc) => `<option value="${escapeHtml(loc)}" ${d.location === loc ? "selected" : ""}>${escapeHtml(loc)}</option>`).join("")}
          </select>
        </label>

        <label class="field">
          <span>Minimum age requirement</span>
          <select id="event-age">
            ${ageOptions.map((a) => `<option value="${escapeHtml(a)}" ${d.age === a ? "selected" : ""}>${escapeHtml(a)}</option>`).join("")}
          </select>
        </label>

        <label class="field field--wide">
          <span>Accessibility information</span>
          <select id="event-accessibility">
            ${accessibilityOptions.map((acc) => `<option value="${escapeHtml(acc)}" ${d.accessibility === acc ? "selected" : ""}>${escapeHtml(acc)}</option>`).join("")}
          </select>
        </label>

        <div class="form-section field--wide">
          <h3>Date &amp; Time</h3>
          <p class="section-hint">Select the event date and shift hours. Toggle repeat event if this is an ongoing volunteer role.</p>
          <div class="datetime-grid">
            <label class="field">
              <span>Event date</span>
              <input id="event-date" type="date" value="${escapeHtml(d.date)}" />
            </label>
            <label class="field">
              <span>Start time</span>
              <input id="event-start" type="time" value="${escapeHtml(d.startTime)}" />
            </label>
            <label class="field">
              <span>End time</span>
              <input id="event-end" type="time" value="${escapeHtml(d.endTime)}" />
            </label>
          </div>
          <div class="repeat-toggle-row">
            <label class="toggle-switch">
              <input id="event-repeating" type="checkbox" ${d.isRepeating ? "checked" : ""} />
              <span class="toggle-slider"></span>
              <span class="toggle-label">Repeat event (Recurring)</span>
            </label>
            ${
              d.isRepeating
                ? `
              <div class="repeat-frequency-select">
                <label class="field">
                  <span>Recurrence frequency</span>
                  <select id="event-frequency">
                    ${frequencies
                      .map(
                        ([val, label]) =>
                          `<option value="${val}" ${d.repeatFrequency === val ? "selected" : ""}>${label}</option>`,
                      )
                      .join("")}
                  </select>
                </label>
              </div>
            `
                : ""
            }
          </div>
        </div>

        <div class="form-section field--wide">
          <h3>Opportunity Tags</h3>
          <p class="section-hint">Add tags to help volunteers find this posting (e.g. animal rights, food shelter, couple, group).</p>
          <div class="tag-picker">
            <div class="suggested-tags">
              ${presetTags
                .map((tag) => {
                  const isSelected = d.tags.includes(tag);
                  return `<button type="button" class="tag-picker-chip ${isSelected ? "is-selected" : ""}" data-toggle-draft-tag="${escapeHtml(tag)}">${isSelected ? "✓ " : "+ "}${escapeHtml(tag)}</button>`;
                })
                .join("")}
            </div>
            <div class="custom-tag-input">
              <input id="custom-tag-input" type="text" placeholder="Add another tag (e.g. Animal rights, Couple, Group)" value="${escapeHtml(d.customTagInput)}" />
              <button type="button" class="button button--secondary" data-action="add-custom-tag">Add tag</button>
            </div>
            ${
              d.tags.length > 0
                ? `
              <div class="active-tags-list">
                <span>Selected tags:</span>
                ${d.tags
                  .map(
                    (tag) => `
                  <span class="tag-chip active-chip">
                    ${escapeHtml(tag)}
                    <button type="button" aria-label="Remove tag ${escapeHtml(tag)}" data-remove-draft-tag="${escapeHtml(tag)}">×</button>
                  </span>
                `,
                  )
                  .join("")}
              </div>
            `
                : ""
            }
          </div>
        </div>

        <label class="field field--wide">
          <span>Opportunity description</span>
          <textarea id="event-description" rows="4" placeholder="Describe the opportunity, daily activities, and community impact.">${escapeHtml(d.description)}</textarea>
        </label>

        <label class="field field--wide">
          <span>Volunteer requirements &amp; constraints</span>
          <textarea id="event-requirements" rows="3" placeholder="Skills, screening, clothing, orientation, or other constraints.">${escapeHtml(d.requirements)}</textarea>
        </label>

        <div class="form-actions">
          <button type="button" class="button button--secondary" data-go="organization">Cancel</button>
          <button type="submit" class="button button--primary">${d.isEdit ? "Save changes" : "Publish opportunity"}</button>
        </div>
      </form>
    </main>
  `;
}

export const eventPageHtml = EventPage;
