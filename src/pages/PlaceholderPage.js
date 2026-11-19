import { state } from '../state.js';

export function PlaceholderPage() {
  const label =
    state.page === "organizations"
      ? "Organization"
      : state.page === "about"
        ? "About"
        : "Contact";
  return `
    <main class="auth-page">
      <div class="intro-heading">
        <p class="eyebrow">${label}</p>
        <h1>Oops! This page is under construction.</h1>
        <p>Please head back to the homepage in the meantime.</p>
        <button type="button" class="button button--primary" data-go="opportunities">Back to opportunities</button>
      </div>
    </main>
  `;
}

export const placeholderPageHtml = PlaceholderPage;
