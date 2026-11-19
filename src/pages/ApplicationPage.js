import { Field } from '../components/Field.js';
import { Icon } from '../components/Icon.js';
import { state, getSelectedOpportunity, getUserDisplayName } from '../state.js';
import { escapeHtml } from '../utils.js';

export function ApplicationPage() {
  const selected = getSelectedOpportunity();
  const isRestrictedRole = state.signedIn && ["organization", "admin"].includes(state.role);

  if (!selected) {
    return `
      <main class="form-page">
        <button type="button" class="back-link" data-go="opportunities">← Opportunities</button>
        <div class="empty-state" style="margin-top: 3rem;">
          <p class="eyebrow">Application</p>
          <h2>No opportunity selected</h2>
          <p>Please select an opportunity from the list before submitting an application.</p>
          <button type="button" class="button button--primary" data-go="opportunities">Browse opportunities</button>
        </div>
      </main>
    `;
  }

  if (isRestrictedRole) {
    return `
      <main class="form-page">
        <div class="form-heading">
          <button type="button" class="back-link" data-go="detail">← Opportunity</button>
          <p class="eyebrow">Application</p>
          <h1>Volunteer applications only</h1>
          <p>Organization and admin accounts cannot apply to opportunities.</p>
        </div>
        <button type="button" class="button button--primary" data-go="detail">Back to opportunity</button>
      </main>
    `;
  }

  const isApplied = state.applied.includes(selected.id);
  const application = state.userApplications.find((entry) => entry.opportunityId === selected.id);
  const submitted = application?.applicationData || {};

  // Autofill volunteer user info from state.user if signed in
  const userProfile = state.user?.profile || {};
  const isVolunteer = state.signedIn && state.role === "volunteer";

  const userFullName = isVolunteer
    ? [userProfile.firstName, userProfile.lastName].filter(Boolean).join(" ")
    : (getUserDisplayName() || "");

  const userEmail = state.user?.email || "";
  const userPhone = isVolunteer ? (userProfile.phone || "") : "";
  const userLocation = isVolunteer ? (userProfile.location || "") : "";
  const userAbout = isVolunteer ? (userProfile.aboutMe || "") : "";
  const storedOrganizationName = (selected.organization || '').trim();
  const matchedOrganization = state.organizations.find((org) =>
    (selected.createdBy != null && String(org.id) === String(selected.createdBy)) ||
    (storedOrganizationName && org.name?.toLowerCase() === storedOrganizationName.toLowerCase())
  );
  const isPlaceholderOrganization = ['organization']
    .includes(storedOrganizationName.toLowerCase());
  const organizationName = matchedOrganization?.name ||
    (storedOrganizationName && !isPlaceholderOrganization ? storedOrganizationName : 'Organization');

  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="detail">← Opportunity</button>
        <p class="eyebrow">Application</p>
        <h1>${isApplied ? "Update your application" : `Apply for ${escapeHtml(selected.title)}`}</h1>
        <p>${escapeHtml(organizationName)} · ${escapeHtml(selected.location)}</p>
      </div>
      <form class="profile-form" id="application-form">
        ${Field({ label: "Full name", name: "applicantName", defaultValue: submitted.applicantName || userFullName })}
        ${Field({ label: "Email", name: "applicantEmail", type: "email", defaultValue: submitted.applicantEmail || userEmail })}
        ${Field({ label: "Location", name: "applicantLocation", defaultValue: submitted.applicantLocation || userLocation })}
        ${Field({ label: "Phone number (optional)", name: "applicantPhone", defaultValue: submitted.applicantPhone || userPhone })}
        <label class="field field--wide">
          <span>Why are you interested in this opportunity?</span>
          <textarea name="interest">${escapeHtml(submitted.interest || "I’m looking for a hands-on way to contribute to my community and meet people who care about the same issues.")}</textarea>
        </label>
        <label class="field field--wide">
          <span>Relevant skills or experience</span>
          <textarea name="experience">${escapeHtml(submitted.experience || userAbout || "I’m dependable, comfortable working with the public, and have volunteered at community events.")}</textarea>
        </label>
        ${Field({ label: "Availability", name: "availability", defaultValue: submitted.availability || "Saturdays and weekday evenings", wide: true })}
        <label class="choice field--wide consent">
          <input type="checkbox" checked required />
          <span>I confirm that the information above is accurate.</span>
        </label>
        <div class="form-actions">
          ${isApplied ? `<button type="button" class="button button--danger" data-delete-application="${selected.id}">${Icon("trash", 18)} Delete application</button>` : ""}
          <button type="submit" class="button button--primary">${isApplied ? "Save changes" : "Send application"}</button>
        </div>
      </form>
    </main>
  `;
}

export const applicationPageHtml = ApplicationPage;
