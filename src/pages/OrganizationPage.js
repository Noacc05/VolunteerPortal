import { Icon } from '../components/Icon.js';
import { state } from '../state.js';
import { escapeHtml } from '../utils.js';

export function OrganizationPage() {
  const orgTitle = state.user?.profile?.orgName || "Organization";
  const rowsHtml = state.events
    .map((item) => {
      const applicants = state.eventApplicants[item.id] || [];
      const applicantsHtml = applicants.length
        ? applicants.map((person) => `<tr><td><strong>${escapeHtml(person.applicationData.applicantName || [person.profile.firstName, person.profile.lastName].filter(Boolean).join(' ') || 'Volunteer')}</strong><button type="button" class="text-link" data-view-applicant="${person.id}">View application</button></td><td><a href="mailto:${escapeHtml(person.applicationData.applicantEmail || person.email)}">${escapeHtml(person.applicationData.applicantEmail || person.email)}</a></td><td>${escapeHtml(person.applicationData.applicantPhone || person.profile.phone || '—')}</td><td><span class="status ${person.status === 'approved' ? 'status--approved' : person.status === 'denied' ? 'status--denied' : ''}">${person.status === 'approved' ? 'Approved' : person.status === 'denied' ? 'Denied' : 'Submitted'}</span></td></tr>`).join('')
        : '<tr><td class="applicant-empty" colspan="4">No applications yet.</td></tr>';
      const selectedApplicant = applicants.find((person) => person.id === state.reviewApplicationId);
      const answerRows = selectedApplicant ? Object.entries({
        'Why they are interested': selectedApplicant.applicationData.interest,
        'Skills and experience': selectedApplicant.applicationData.experience,
        'Availability': selectedApplicant.applicationData.availability,
        'Location': selectedApplicant.applicationData.applicantLocation || selectedApplicant.profile.location,
      }).filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('') : '';
      const reviewPanel = selectedApplicant ? `<section class="application-review"><div class="application-review__heading"><div><p class="eyebrow">Submitted application</p><h4>${escapeHtml(selectedApplicant.applicationData.applicantName || [selectedApplicant.profile.firstName, selectedApplicant.profile.lastName].filter(Boolean).join(' ') || 'Volunteer')}</h4><p><a href="mailto:${escapeHtml(selectedApplicant.applicationData.applicantEmail || selectedApplicant.email)}">${escapeHtml(selectedApplicant.applicationData.applicantEmail || selectedApplicant.email)}</a></p></div><span class="status ${selectedApplicant.status === 'approved' ? 'status--approved' : selectedApplicant.status === 'denied' ? 'status--denied' : ''}">${selectedApplicant.status === 'approved' ? 'Approved' : selectedApplicant.status === 'denied' ? 'Denied' : 'Submitted'}</span></div><dl>${answerRows || '<p>No written answers were included.</p>'}</dl><div class="row-actions"><button type="button" class="button button--primary" data-review-application="${selectedApplicant.id}" data-review-status="approved" data-opportunity-id="${item.id}">Approve</button><button type="button" class="button button--danger" data-review-application="${selectedApplicant.id}" data-review-status="denied" data-opportunity-id="${item.id}">Deny</button></div></section>` : '';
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
            <span class="status">${applicants.length} application${applicants.length === 1 ? '' : 's'}</span>
            <button type="button" class="button button--secondary" data-edit-event="${item.id}">
              ${Icon("edit", 17)} Edit
            </button>
            <button type="button" class="icon-button" aria-label="Delete posting" data-delete-event="${item.id}">
              ${Icon("trash")}
            </button>
          </div>
        </article>
        <section class="applicant-list" aria-label="Applications for ${escapeHtml(item.title)}"><h3>Volunteer applications</h3><div class="applicant-table-wrap"><table><thead><tr><th scope="col">Volunteer</th><th scope="col">Email</th><th scope="col">Phone</th><th scope="col">Status</th></tr></thead><tbody>${applicantsHtml}</tbody></table></div>${reviewPanel}</section>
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
