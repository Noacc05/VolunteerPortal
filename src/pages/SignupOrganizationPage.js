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
        ${Field({ label: "Organization name", name: "orgName", wide: true })}
        ${Field({ label: "Contact first name", name: "contactFirst" })}
        ${Field({ label: "Contact last name", name: "contactLast" })}
        ${Field({ label: "Work email", name: "email", type: "email", placeholder: "alex@organization.ca" })}
        ${Field({ label: "Password", name: "password", type: "password", placeholder: "At least 8 characters" })}
        ${Field({ label: "Confirm password", name: "confirmPassword", type: "password", placeholder: "Re-enter password" })}
        ${Field({ label: "Organization logo (optional)", name: "avatar", type: "file", wide: true })}
        ${Field({ label: "Location", name: "location", placeholder: "Street address or service area", wide: true })}
        <label class="field field--wide">
          <span>Mission</span>
          <textarea name="mission" placeholder="What does your organization do?"></textarea>
        </label>
        <label class="field field--wide">
          <span>Typical volunteer requirements and constraints</span>
          <textarea name="requirements" placeholder="Screening, age, accessibility, training, scheduling..."></textarea>
        </label>
        <p class="form-error" id="signup-error" hidden></p>
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create organization account</button>
        </div>
      </form>
    </main>
  `;
}

export const signupOrganizationPageHtml = SignupOrganizationPage;
