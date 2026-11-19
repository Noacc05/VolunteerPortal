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
  saved: [1],
  applied: [2],
  selectedId: 1,
  toast: "",
  toastTimer: null,
  logoutOpen: false,
  menuOpen: false,
  opportunities: initialOpportunities.map((op) => ({ ...op, tags: [...op.tags] })),
  events: [{ ...initialOpportunities[1], tags: [...initialOpportunities[1].tags] }],
  eventDraft: null,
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
    state.opportunities[0]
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
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }
  return items;
}

export function initEventDraft(selectedId) {
  const isEdit = Boolean(selectedId);
  const selectedItem = isEdit ? getSelectedOpportunity() : null;
  state.eventDraft = {
    isEdit,
    id: isEdit && selectedItem ? selectedItem.id : undefined,
    title: isEdit && selectedItem ? selectedItem.title : "",
    organization:
      isEdit && selectedItem ? selectedItem.organization : "Hope House",
    location:
      isEdit && selectedItem ? selectedItem.location : locationOptions[0],
    age: isEdit && selectedItem ? selectedItem.age : ageOptions[2],
    accessibility:
      isEdit && selectedItem
        ? selectedItem.accessibility
        : accessibilityOptions[0],
    description: isEdit && selectedItem ? selectedItem.description : "",
    requirements:
      isEdit && selectedItem
        ? "Dependable, team-oriented, comfortable working with people."
        : "",
    date: isEdit && selectedItem?.date ? selectedItem.date : "2025-06-21",
    startTime:
      isEdit && selectedItem?.startTime ? selectedItem.startTime : "09:00",
    endTime: isEdit && selectedItem?.endTime ? selectedItem.endTime : "13:00",
    isRepeating:
      isEdit && selectedItem?.isRepeating !== undefined
        ? selectedItem.isRepeating
        : false,
    repeatFrequency:
      isEdit && selectedItem?.repeatFrequency
        ? selectedItem.repeatFrequency
        : "Weekly",
    tags:
      isEdit && selectedItem?.tags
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
  const p = state.user.profile;
  if (state.user.role === "organization") return p.orgName || "Organization";
  return [p.firstName, p.lastName].filter(Boolean).join(" ") || "Volunteer";
}

/** Two-letter initials for the avatar bubble. */
export function getUserInitials() {
  if (!state.user) return "";
  const p = state.user.profile;
  if (state.user.role === "organization") {
    return (p.orgName || "O").substring(0, 2).toUpperCase();
  }
  return (
    ((p.firstName?.[0] || "") + (p.lastName?.[0] || "")).toUpperCase() || "V"
  );
}

/** Set the full user object returned by the API and sync convenience flags. */
export function setUser(apiUser) {
  state.user = apiUser;
  state.signedIn = Boolean(apiUser);
  state.role = apiUser ? apiUser.role : "volunteer";
}

/** Clear user state (logout). */
export function clearUser() {
  state.user = null;
  state.signedIn = false;
  state.role = "volunteer";
}
