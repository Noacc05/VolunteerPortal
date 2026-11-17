import { Field } from '../components/Field.js';
import { Icon } from '../components/Icon.js';
import { state, getSelectedOpportunity } from '../state.js';
import { escapeHtml } from '../utils.js';

export function ApplicationPage() {
  const selected = getSelectedOpportunity();
  const isApplied = state.applied.includes(selected.id);
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="detail">← Opportunity</button>
        <p class="eyebrow">Application</p>
        <h1>${isApplied ? "Update your application" : `Apply for ${escapeHtml(selected.title)}`}</h1>
        <p>${escapeHtml(selected.organization)} · ${escapeHtml(selected.location)}</p>
      </div>
      <form class="profile-form" id="application-form">
        ${Field({ label: "Full name", defaultValue: "Maya Chen" })}
        ${Field({ label: "Email", type: "email", defaultValue: "maya.chen@example.com" })}
        <label class="field field--wide">
          <span>Why are you interested in this opportunity?</span>
          <textarea>I’m looking for a hands-on way to contribute to my community and meet people who care about the same issues.</textarea>
        </label>
        <label class="field field--wide">
          <span>Relevant skills or experience</span>
          <textarea>I’m dependable, comfortable working with the public, and have volunteered at community events.</textarea>
        </label>
        ${Field({ label: "Availability", defaultValue: "Saturdays and weekday evenings", wide: true })}
        <label class="choice field--wide consent">
          <input type="checkbox" checked />
          <span>I confirm that the information above is accurate.</span>
        </label>
        <div class="form-actions">
          ${
            isApplied
              ? `<button type="button" class="button button--danger" data-delete-application="${selected.id}">${Icon("trash", 18)} Delete application</button>`
              : ""
          }
          <button type="submit" class="button button--primary">${isApplied ? "Save changes" : "Send application"}</button>
        </div>
      </form>
    </main>
  `;
}

export const applicationPageHtml = ApplicationPage;
