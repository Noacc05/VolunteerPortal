import { state } from '../state.js';

export function Footer() {
  return `
    <footer>
      <img src="src/assets/51a87.png" alt="United Way Guelph Wellington Dufferin" />
      <p>Connecting people and purpose across Guelph, Wellington and Dufferin.</p>
      <button type="button" data-action="footer-auth">${state.signedIn ? "Log out" : "Log in"}</button>
    </footer>
  `;
}

export const footerHtml = Footer;
