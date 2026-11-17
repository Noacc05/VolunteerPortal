import { Icon } from '../components/Icon.js';

export function RolePage() {
  return `
    <main class="auth-page auth-page--wide">
      <div class="intro-heading">
        <p class="eyebrow">Create your account</p>
        <h1>How would you like to get involved?</h1>
        <p>Choose an account type first so we can ask for the right information.</p>
      </div>
      <div class="role-grid">
        <button type="button" data-choose-role="volunteer">
          <span class="role-icon">${Icon("heart", 30)}</span>
          <h2>I want to volunteer</h2>
          <p>Find opportunities, save favourites, apply and track your applications.</p>
          <span class="text-link">Create volunteer account ${Icon("arrow")}</span>
        </button>
        <button type="button" data-choose-role="organization">
          <span class="role-icon">${Icon("user", 30)}</span>
          <h2>We’re an organization</h2>
          <p>Share opportunities, find volunteers, and manage your event postings.</p>
          <span class="text-link">Create organization account ${Icon("arrow")}</span>
        </button>
      </div>
      <p class="auth-switch">Already have an account? <button type="button" data-go="login">Log in</button></p>
    </main>
  `;
}

export const rolePageHtml = RolePage;
