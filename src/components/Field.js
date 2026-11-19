import { escapeHtml } from '../utils.js';

export function Field({
  label,
  name = "",
  placeholder = "",
  defaultValue = "",
  type = "text",
  wide = false,
}) {
  const nameAttr = name ? ` name="${escapeHtml(name)}"` : "";
  return `
    <label class="${wide ? "field field--wide" : "field"}">
      <span>${escapeHtml(label)}</span>
      <input type="${escapeHtml(type)}"${nameAttr} placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(defaultValue)}" />
    </label>
  `;
}

export const fieldHtml = Field;
