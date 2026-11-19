import { Field } from '../components/Field.js';

export function SignupOrganizationPage() {
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="role">← Account type</button>
        <p class="eyebrow">Organization account</p>
        <h1>Introduce your organization</h1>
        <p>Set up your organization profile before creating volunteer opportunities.</p>
      </div>
      <form class="profile-form" id="signup-organization-form">
        ${Field({ label: "Organization name", defaultValue: "Hope House", wide: true })}
        ${Field({ label: "Contact first name", defaultValue: "Alex" })}
        ${Field({ label: "Contact last name", defaultValue: "Morgan" })}
        ${Field({ label: "Work email", type: "email", placeholder: "alex@organization.ca" })}
        ${Field({ label: "Password", type: "password", placeholder: "At least 8 characters" })}
        ${Field({ label: "Location", placeholder: "Street address or service area", wide: true })}
        <label class="field field--wide">
          <span>Mission</span>
          <textarea placeholder="What does your organization do?"></textarea>
        </label>
        <label class="field field--wide">
          <span>Typical volunteer requirements and constraints</span>
          <textarea placeholder="Screening, age, accessibility, training, scheduling..."></textarea>
        </label>
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create organization account</button>
        </div>
      </form>
    </main>
  `;
}

export const signupOrganizationPageHtml = SignupOrganizationPage;
