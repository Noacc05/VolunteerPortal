import {
  initialOpportunities,
  presetTags,
  locationOptions,
  ageOptions,
  accessibilityOptions,
} from './data.js';
import { renderToastOnly } from './components/Toast.js';

export const state = {
  page: "opportunities",
  role: "volunteer",
  signedIn: false,
  user: null,              // populated from API after login/signup
  view: "all",
  age: "Any age",
  access: false,
  locationFilter: "All locations",
  selectedTags: [],
  searchQuery: "",
  organizationFilter: "",
  organizations: [],
  saved: [],
  applied: [],
  selectedId: null,
  toast: "",
  toastTimer: null,
  logoutOpen: false,
  menuOpen: false,
  opportunities: (initialOpportunities || []).map((op) => ({
    ...op,
    tags: Array.isArray(op.tags) ? [...op.tags] : [],
  })),
  events: [],
  eventDraft: null,
  adminUsers: [],
  adminOpportunities: [],
  adminEditingUserId: null,
  adminUserQuery: "",
  adminOpportunityQuery: "",
  eventApplicants: {},
  userApplications: [],
  reviewApplicationId: null,
};

let renderCallback = () => {};

export function setRenderCallback(fn) {
  renderCallback = fn;
}

export function render() {
  renderCallback();
}

export function getSelectedOpportunity() {
  return (
    state.opportunities.find((item) => item.id === state.selectedId) ||
    state.events.find((item) => item.id === state.selectedId) ||
    state.opportunities[0] ||
    null
  );
}

export function getAllAvailableTags() {
  const set = new Set(presetTags);
  state.opportunities.forEach((op) => {
    if (op.tag) set.add(op.tag);
    if (op.tags) op.tags.forEach((t) => set.add(t));
  });
  return Array.from(set);
}

export function getVisibleOpportunities() {
  let items = state.opportunities;
  if (state.organizationFilter) {
    items = items.filter((item) => item.organization.toLowerCase() === state.organizationFilter.toLowerCase());
  }
  if (state.view === "saved") {
    items = items.filter((item) => state.saved.includes(item.id));
  }
  if (state.view === "applied") {
    items = items.filter((item) => state.applied.includes(item.id));
  }
  if (state.age !== "Any age") {
    items = items.filter((item) =>
      item.age.includes(state.age.replace("+", "")),
    );
  }
  if (state.access) {
    items = items.filter((item) => !item.accessibility.includes("required"));
  }
  if (state.locationFilter !== "All locations") {
    items = items.filter((item) =>
      item.location.toLowerCase().includes(state.locationFilter.toLowerCase()),
    );
  }
  if (state.selectedTags.length > 0) {
    items = items.filter(
      (item) =>
        (item.tags && item.tags.some((t) => state.selectedTags.includes(t))) ||
        state.selectedTags.includes(item.tag),
    );
  }
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.trim().toLowerCase();
    items = items.filter(
      (item) => {
        const registeredOrg = state.organizations.find((org) =>
          item.createdBy != null && String(org.id) === String(item.createdBy)
        )?.name;
        return [item.title, item.organization, registeredOrg]
          .some((value) => String(value || '').toLowerCase().includes(q));
      },
    );
  }
  return items;
}

export function initEventDraft(selectedId) {
  const isEdit = Boolean(selectedId);
  const selectedItem = isEdit ? getSelectedOpportunity() : null;
  const actualIsEdit = Boolean(isEdit && selectedItem);

  state.eventDraft = {
    isEdit: actualIsEdit,
    id: actualIsEdit ? selectedItem.id : undefined,
    title: actualIsEdit ? selectedItem.title : "",
    organization:
      actualIsEdit
        ? selectedItem.organization
        : state.user?.profile?.orgName || "Organization",
    location:
      actualIsEdit ? selectedItem.location : locationOptions[0],
    age: actualIsEdit ? selectedItem.age : ageOptions[2],
    accessibility:
      actualIsEdit
        ? selectedItem.accessibility
        : accessibilityOptions[0],
    description: actualIsEdit ? selectedItem.description : "",
    requirements:
      actualIsEdit
        ? selectedItem.requirements || "Dependable, team-oriented, comfortable working with people."
        : "",
    date: actualIsEdit && selectedItem?.date ? selectedItem.date : "2025-06-21",
    startTime:
      actualIsEdit && selectedItem?.startTime ? selectedItem.startTime : "09:00",
    endTime: actualIsEdit && selectedItem?.endTime ? selectedItem.endTime : "13:00",
    isRepeating:
      actualIsEdit && selectedItem?.isRepeating !== undefined
        ? selectedItem.isRepeating
        : false,
    repeatFrequency:
      actualIsEdit && selectedItem?.repeatFrequency
        ? selectedItem.repeatFrequency
        : "Weekly",
    tags:
      actualIsEdit && selectedItem?.tags
        ? [...selectedItem.tags]
        : ["Community"],
    customTagInput: "",
  };
}

export function syncEventDraftFromDom() {
  if (!state.eventDraft) return;
  const d = state.eventDraft;
  const getVal = (id) => document.getElementById(id)?.value;
  if (getVal("event-title") !== undefined) d.title = getVal("event-title");
  if (getVal("event-location") !== undefined)
    d.location = getVal("event-location");
  if (getVal("event-age") !== undefined) d.age = getVal("event-age");
  if (getVal("event-accessibility") !== undefined)
    d.accessibility = getVal("event-accessibility");
  if (getVal("event-date") !== undefined) d.date = getVal("event-date");
  if (getVal("event-start") !== undefined) d.startTime = getVal("event-start");
  if (getVal("event-end") !== undefined) d.endTime = getVal("event-end");
  if (getVal("event-frequency") !== undefined)
    d.repeatFrequency = getVal("event-frequency");
  if (getVal("event-description") !== undefined)
    d.description = getVal("event-description");
  if (getVal("event-requirements") !== undefined)
    d.requirements = getVal("event-requirements");
  if (getVal("custom-tag-input") !== undefined)
    d.customTagInput = getVal("custom-tag-input");
}

export function go(nextPage) {
  state.page = nextPage;
  state.menuOpen = false;
  if (nextPage === "event" && !state.eventDraft) {
    initEventDraft(state.selectedId);
  }
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function notify(message) {
  state.toast = message;
  if (state.toastTimer) window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    state.toast = "";
    renderToastOnly("");
  }, 2600);
  renderToastOnly(message);
}

// ---------------------------------------------------------------------------
// User helpers — derive display values from state.user
// ---------------------------------------------------------------------------

/** Full display name for the logged-in user. */
export function getUserDisplayName() {
  if (!state.user) return "";
  if (state.user.role === "admin") return "Administrator";
  const p = state.user.profile;
  if (state.user.role === "organization") return p.orgName || "Organization";
  return [p.firstName, p.lastName].filter(Boolean).join(" ") || "Volunteer";
}

/** Two-letter initials for the avatar bubble. */
export function getUserInitials() {
  if (!state.user) return "";
  if (state.user.role === "admin") return "AD";
  const p = state.user.profile;
  if (state.user.role === "organization") {
    return (p.orgName || "O").substring(0, 2).toUpperCase();
  }
  return (
    ((p.firstName?.[0] || "") + (p.lastName?.[0] || "")).toUpperCase() || "V"
  );
}

/** Sync events list for organizations based on loaded opportunities. */
export function syncEvents() {
  if (state.role === "organization" && state.user) {
    const orgName = (state.user.profile?.orgName || "").toLowerCase();
    state.events = state.opportunities.filter(
      (op) =>
        (op.createdBy && op.createdBy === state.user.id) ||
        (orgName && op.organization && op.organization.toLowerCase() === orgName)
    );
  }
}

/** Set loaded opportunities from server and refresh events. */
export function setOpportunities(ops) {
  if (Array.isArray(ops)) {
    state.opportunities = ops.map((op) => ({
      ...op,
      tags: Array.isArray(op.tags) ? [...op.tags] : [],
    }));
  }
  if (!getSelectedOpportunity() && state.opportunities.length > 0) {
    state.selectedId = state.opportunities[0].id;
  }
  syncEvents();
}

/** Set the full user object returned by the API and sync convenience flags. */
export function setUser(apiUser) {
  state.user = apiUser;
  state.signedIn = Boolean(apiUser);
  state.role = apiUser ? apiUser.role : "volunteer";
  if (apiUser) {
    if (Array.isArray(apiUser.saved)) state.saved = [...apiUser.saved];
    if (Array.isArray(apiUser.applied)) state.applied = [...apiUser.applied];
  }
  syncEvents();
}

/** Clear user state (logout). */
export function clearUser() {
  state.user = null;
  state.signedIn = false;
  state.role = "volunteer";
  state.saved = [];
  state.applied = [];
  state.userApplications = [];
  state.eventApplicants = {};
  state.reviewApplicationId = null;
  syncEvents();
}
