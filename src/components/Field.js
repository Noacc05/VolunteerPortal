import { escapeHtml } from '../utils.js';

export function Field({
  label,
  placeholder = "",
  defaultValue = "",
  type = "text",
  wide = false,
}) {
  return `
    <label class="${wide ? "field field--wide" : "field"}">
      <span>${escapeHtml(label)}</span>
      <input type="${escapeHtml(type)}" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(defaultValue)}" />
    </label>
  `;
}

export const fieldHtml = Field;
