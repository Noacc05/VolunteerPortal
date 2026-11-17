import { Field } from '../components/Field.js';

export function SignupVolunteerPage() {
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="role">← Account type</button>
        <p class="eyebrow">Volunteer account</p>
        <h1>Tell us about yourself</h1>
        <p>This helps organizations understand how you’d like to contribute. You can update it any time.</p>
      </div>
      <form class="profile-form" id="signup-volunteer-form">
        ${Field({ label: "First name", defaultValue: "Maya" })}
        ${Field({ label: "Last name", defaultValue: "Chen" })}
        ${Field({ label: "Email address", type: "email", placeholder: "maya@example.com", wide: true })}
        ${Field({ label: "Password", type: "password", placeholder: "At least 8 characters", wide: true })}
        ${Field({ label: "Location", placeholder: "City or postal code" })}
        ${Field({ label: "Phone number (optional)", placeholder: "(519) 555-0123" })}
        <label class="field field--wide">
          <span>About you</span>
          <textarea placeholder="Share your interests, experience, or what brings you here."></textarea>
        </label>
        ${Field({ label: "Resume (optional)", type: "file", wide: true })}
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create volunteer account</button>
        </div>
      </form>
    </main>
  `;
}

export const signupVolunteerPageHtml = SignupVolunteerPage;
