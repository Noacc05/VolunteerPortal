import { navItems } from '../data.js';
import { state, getUserDisplayName } from '../state.js';
import { Icon } from './Icon.js';
import { escapeHtml } from '../utils.js';

export function Header() {
  const navHtml = navItems
    .map((item) => {
      const isActive =
        (item === "Opportunities" &&
          ["opportunities", "detail", "saved"].includes(state.page)) ||
        (item === "Organizations" && state.page === "organizations") ||
        (item === "About" && state.page === "about") ||
        (item === "Contact" && state.page === "contact");
      const targetPage =
        item === "Opportunities" ? "opportunities" : item.toLowerCase();
      return `<button type="button" class="${isActive ? "active" : ""}" data-nav="${targetPage}">${escapeHtml(item)}</button>`;
    })
    .join("");

  const displayName = getUserDisplayName() || (state.role === "organization" ? "Organization" : "Volunteer");

  const accountHtml = state.signedIn
    ? `
      <div class="account-menu" id="account-menu">
        <button
          type="button"
          class="account-button"
          id="account-button"
          aria-expanded="${state.menuOpen ? "true" : "false"}"
          aria-haspopup="menu"
        >
        <span class="avatar">${/^data:image\/(png|jpeg|gif|webp);base64,/.test(state.user?.profile?.avatar || "") ? `<img src="${escapeHtml(state.user.profile.avatar)}" alt="" />` : Icon("user", 18)}</span>
          <span>${escapeHtml(displayName)}</span>
        </button>
        ${
          state.menuOpen
            ? `
          <div class="account-dropdown" role="menu">
            <button type="button" role="menuitem" data-action="my-profile">My Profile</button>
            ${
              state.role === "volunteer"
                ? `
                  <button type="button" role="menuitem" class="account-dropdown__subsection" data-action="view-applications">Applications</button>
                  <button type="button" role="menuitem" class="account-dropdown__subsection" data-action="view-saved">Saved</button>
                `
                : ""
            }
            <button type="button" role="menuitem" data-action="open-logout">Log Out</button>
          </div>
        `
            : ""
        }
      </div>
    `
    : `<button type="button" class="button button--primary" data-go="login">Log In</button>`;

  return `
    <header class="site-header">
      <button type="button" class="logo-button" data-go="opportunities">
        <img src="src/assets/51a87.png" alt="United Way Guelph Wellington Dufferin" />
      </button>
      <nav aria-label="Main navigation">${navHtml}</nav>
      ${accountHtml}
    </header>
  `;
}

export const headerHtml = Header;
