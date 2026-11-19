import { state } from '../state.js';

export function LogoutModal() {
  if (!state.logoutOpen) return "";
  return `
    <div class="modal-backdrop" id="logout-backdrop">
      <div class="logout-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title">
        <button type="button" class="modal-close" aria-label="Cancel log out" data-action="close-logout">×</button>
        <p class="eyebrow">Account</p>
        <h2 id="logout-title">Log Out?</h2>
        <p>Are you sure you want to log out of your account?</p>
        <div class="modal-actions">
          <button type="button" class="button button--secondary" data-action="close-logout">Cancel</button>
          <button type="button" class="button button--primary" data-action="confirm-logout">Log Out</button>
        </div>
      </div>
    </div>
  `;
}

export const logoutModalHtml = LogoutModal;
