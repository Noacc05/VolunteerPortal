import { escapeHtml } from '../utils.js';

export function Toast(message = "") {
  if (!message) return "";
  return `<div class="toast" role="status">${escapeHtml(message)}</div>`;
}

export function renderToastOnly(message = "") {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  if (message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.textContent = message;
    document.querySelector(".app-shell")?.appendChild(el);
  }
}
