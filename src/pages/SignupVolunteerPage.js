import { Field } from '../components/Field.js';

export function SignupVolunteerPage() {
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="role">← Account type</button>
        <p class="eyebrow">Volunteer account</p>
        <h1>Tell us about yourself</h1>
        <p>This helps organizations understand how you'd like to contribute. You can update it any time.</p>
      </div>
      <form class="profile-form" id="signup-volunteer-form">
        ${Field({ label: "First name", name: "firstName" })}
        ${Field({ label: "Last name", name: "lastName" })}
        ${Field({ label: "Email address", name: "email", type: "email", placeholder: "maya@example.com", wide: true })}
        ${Field({ label: "Password", name: "password", type: "password", placeholder: "At least 8 characters", wide: true })}
        ${Field({ label: "Confirm password", name: "confirmPassword", type: "password", placeholder: "Re-enter your password", wide: true })}
        ${Field({ label: "Profile photo (optional)", name: "avatar", type: "file", wide: true })}
        ${Field({ label: "Location", name: "location", placeholder: "City or postal code" })}
        ${Field({ label: "Phone number (optional)", name: "phone", placeholder: "(519) 555-0123" })}
        <label class="field field--wide">
          <span>About you</span>
          <textarea name="aboutMe" placeholder="Share your interests, experience, or what brings you here."></textarea>
        </label>
        ${Field({ label: "Resume (optional)", type: "file", wide: true })}
        <p class="form-error" id="signup-error" hidden></p>
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create volunteer account</button>
        </div>
      </form>
    </main>
  `;
}

export const signupVolunteerPageHtml = SignupVolunteerPage;
