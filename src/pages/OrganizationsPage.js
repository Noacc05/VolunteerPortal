import { state } from '../state.js';
import { escapeHtml } from '../utils.js';

export function OrganizationsPage() {
  const organizations = state.organizations || [];
  const rows = organizations.map((org) => {
    const logo = /^data:image\/(png|jpeg|gif|webp);base64,/.test(org.logo || '')
      ? `<img src="${escapeHtml(org.logo)}" alt="" />`
      : `<span class="organization-logo__fallback" aria-hidden="true">${escapeHtml((org.name || 'O').slice(0, 1).toUpperCase())}</span>`;
    return `<button type="button" class="organization-row" data-select-organization="${escapeHtml(org.name)}"><span class="organization-logo">${logo}</span><span class="organization-row__name">${escapeHtml(org.name)}</span><span class="organization-row__mission">${escapeHtml(org.mission || 'Mission not provided')}</span><span class="organization-row__count"><strong>${org.activeOpportunityCount}</strong><small>active ${org.activeOpportunityCount === 1 ? 'opportunity' : 'opportunities'}</small></span></button>`;
  }).join('');

  return `<main class="dashboard-page organizations-page"><div class="dashboard-heading"><div><p class="eyebrow">Community partners</p><h1>Organizations</h1><p>Meet the organizations creating volunteer opportunities in our community.</p></div></div><section class="organization-directory" aria-label="Organization directory"><div class="organization-directory__header"><span>Organization</span><span>Mission</span><span>Active opportunities</span></div>${rows || `<div class="empty-state"><h3>No organizations yet</h3><p>Registered organizations will appear here.</p></div>`}</section></main>`;
}
