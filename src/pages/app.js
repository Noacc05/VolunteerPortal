import {
  Header,
  Footer,
  LogoutModal,
  Toast,
} from '../components/index.js';
import {
  OpportunitiesPage,
  DetailPage,
  LoginPage,
  RolePage,
  SignupVolunteerPage,
  SignupOrganizationPage,
  ApplicationPage,
  ApplicationsPage,
  ProfilePage,
  OrganizationPage,
  EventPage,
  PlaceholderPage,
} from './index.js';
import {
  state,
  setRenderCallback,
  go,
  notify,
  initEventDraft,
  syncEventDraftFromDom,
  getSelectedOpportunity,
} from '../state.js';
import { formatDateString, formatTimeString } from '../utils.js';

export function render() {
  const root = document.getElementById("app");
  if (!root) return;

  const authPage = [
    "login",
    "role",
    "signup-volunteer",
    "signup-organization",
  ].includes(state.page);

  let mainHtml = "";
  if (state.page === "opportunities") mainHtml = OpportunitiesPage();
  else if (["organizations", "about", "contact"].includes(state.page))
    mainHtml = PlaceholderPage();
  else if (state.page === "detail") mainHtml = DetailPage();
  else if (state.page === "login") mainHtml = LoginPage();
  else if (state.page === "role") mainHtml = RolePage();
  else if (state.page === "signup-volunteer")
    mainHtml = SignupVolunteerPage();
  else if (state.page === "signup-organization")
    mainHtml = SignupOrganizationPage();
  else if (state.page === "application") mainHtml = ApplicationPage();
  else if (state.page === "applications") mainHtml = ApplicationsPage();
  else if (state.page === "profile") mainHtml = ProfilePage();
  else if (state.page === "organization") mainHtml = OrganizationPage();
  else if (state.page === "event") mainHtml = EventPage();

  root.innerHTML = `
    <div class="app-shell">
      ${Header()}
      ${Toast(state.toast)}
      ${LogoutModal()}
      ${mainHtml}
      ${authPage ? "" : Footer()}
    </div>
  `;
}

setRenderCallback(render);

document.addEventListener("mousedown", (event) => {
  if (state.menuOpen) {
    const accountMenu = document.getElementById("account-menu");
    if (accountMenu && !accountMenu.contains(event.target)) {
      state.menuOpen = false;
      render();
    }
  }
  if (state.logoutOpen && event.target.id === "logout-backdrop") {
    state.logoutOpen = false;
    render();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, [data-go], [data-nav]");
  if (!target) return;

  if (target.id === "account-button") {
    state.menuOpen = !state.menuOpen;
    render();
    return;
  }

  if (target.dataset.nav) {
    state.eventDraft = null;
    go(target.dataset.nav);
    return;
  }

  if (target.dataset.go) {
    state.eventDraft = null;
    go(target.dataset.go);
    return;
  }

  if (target.dataset.chooseRole) {
    state.role = target.dataset.chooseRole;
    go(
      state.role === "organization"
        ? "signup-organization"
        : "signup-volunteer",
    );
    return;
  }

  if (target.dataset.saveId) {
    const id = Number(target.dataset.saveId);
    state.saved = state.saved.includes(id)
      ? state.saved.filter((x) => x !== id)
      : [...state.saved, id];
    render();
    return;
  }

  if (target.dataset.saveDetail) {
    const id = Number(target.dataset.saveDetail);
    const wasSaved = state.saved.includes(id);
    state.saved = wasSaved
      ? state.saved.filter((x) => x !== id)
      : [...state.saved, id];
    render();
    notify(wasSaved ? "Removed from saved opportunities" : "Opportunity saved");
    return;
  }

  if (target.dataset.viewId) {
    state.selectedId = Number(target.dataset.viewId);
    go("detail");
    return;
  }

  if (target.dataset.removeFilterTag) {
    const tag = target.dataset.removeFilterTag;
    state.selectedTags = state.selectedTags.filter((t) => t !== tag);
    render();
    return;
  }

  if (target.dataset.editApplication) {
    state.selectedId = Number(target.dataset.editApplication);
    go("application");
    return;
  }

  if (target.dataset.deleteApplication) {
    const id = Number(target.dataset.deleteApplication);
    state.applied = state.applied.filter((x) => x !== id);
    go("applications");
    notify("Application deleted");
    return;
  }

  if (target.dataset.editEvent) {
    state.selectedId = Number(target.dataset.editEvent);
    initEventDraft(state.selectedId);
    go("event");
    return;
  }

  if (target.dataset.deleteEvent) {
    const id = Number(target.dataset.deleteEvent);
    state.events = state.events.filter((ev) => ev.id !== id);
    state.opportunities = state.opportunities.filter((op) => op.id !== id);
    render();
    notify("Posting deleted");
    return;
  }

  if (target.dataset.toggleDraftTag && state.eventDraft) {
    syncEventDraftFromDom();
    const tag = target.dataset.toggleDraftTag;
    state.eventDraft.tags = state.eventDraft.tags.includes(tag)
      ? state.eventDraft.tags.filter((t) => t !== tag)
      : [...state.eventDraft.tags, tag];
    render();
    return;
  }

  if (target.dataset.removeDraftTag && state.eventDraft) {
    syncEventDraftFromDom();
    const tag = target.dataset.removeDraftTag;
    state.eventDraft.tags = state.eventDraft.tags.filter((t) => t !== tag);
    render();
    return;
  }

  switch (target.dataset.action) {
    case "my-profile":
      state.menuOpen = false;
      go(state.role === "organization" ? "organization" : "profile");
      break;
    case "open-logout":
      state.menuOpen = false;
      state.logoutOpen = true;
      render();
      break;
    case "close-logout":
      state.logoutOpen = false;
      render();
      break;
    case "confirm-logout":
      state.logoutOpen = false;
      state.signedIn = false;
      state.role = "volunteer";
      go("opportunities");
      notify("You've been logged out");
      break;
    case "clear-filters":
      state.view = "all";
      state.age = "Any age";
      state.access = false;
      state.locationFilter = "All locations";
      state.selectedTags = [];
      state.searchQuery = "";
      render();
      break;
    case "clear-tag-filters":
      state.selectedTags = [];
      render();
      break;
    case "apply-now":
      go(state.signedIn ? "application" : "login");
      break;
    case "view-saved":
      state.view = "saved";
      go("opportunities");
      break;
    case "preview-org":
      state.role = "organization";
      state.signedIn = true;
      go("organization");
      break;
    case "volunteer-view":
      state.role = "volunteer";
      go("opportunities");
      break;
    case "create-event":
      state.selectedId = 0;
      initEventDraft(0);
      go("event");
      break;
    case "add-custom-tag":
      if (state.eventDraft) {
        syncEventDraftFromDom();
        const trimmed = state.eventDraft.customTagInput.trim();
        if (trimmed && !state.eventDraft.tags.includes(trimmed)) {
          state.eventDraft.tags.push(trimmed);
        }
        state.eventDraft.customTagInput = "";
        render();
      }
      break;
    case "footer-auth":
      state.signedIn = false;
      state.role = "volunteer";
      go("login");
      break;
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.name === "view") {
    state.view = target.value;
    render();
  } else if (target.dataset.filterTag) {
    const tag = target.dataset.filterTag;
    state.selectedTags = target.checked
      ? [...state.selectedTags, tag]
      : state.selectedTags.filter((t) => t !== tag);
    render();
  } else if (target.id === "filter-age") {
    state.age = target.value;
    render();
  } else if (target.id === "filter-access") {
    state.access = target.checked;
    render();
  } else if (target.id === "filter-location") {
    state.locationFilter = target.value;
    render();
  } else if (target.id === "event-repeating" && state.eventDraft) {
    syncEventDraftFromDom();
    state.eventDraft.isRepeating = target.checked;
    render();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Enter" &&
    event.target &&
    event.target.id === "custom-tag-input" &&
    state.eventDraft
  ) {
    event.preventDefault();
    syncEventDraftFromDom();
    const trimmed = state.eventDraft.customTagInput.trim();
    if (trimmed && !state.eventDraft.tags.includes(trimmed)) {
      state.eventDraft.tags.push(trimmed);
    }
    state.eventDraft.customTagInput = "";
    render();
  }
});

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const formId = event.target.id;

  if (formId === "search-form") {
    state.searchQuery = document.getElementById("search-input")?.value || "";
    render();
    return;
  }

  if (formId === "login-form") {
    state.signedIn = true;
    go(state.role === "organization" ? "organization" : "opportunities");
    notify("Welcome back");
    return;
  }

  if (formId === "signup-volunteer-form") {
    state.role = "volunteer";
    state.signedIn = true;
    go("opportunities");
    notify("Your volunteer account is ready");
    return;
  }

  if (formId === "signup-organization-form") {
    state.role = "organization";
    state.signedIn = true;
    go("organization");
    notify("Your organization account is ready");
    return;
  }

  if (formId === "application-form") {
    const selected = getSelectedOpportunity();
    const wasApplied = state.applied.includes(selected.id);
    if (!wasApplied) state.applied = [...state.applied, selected.id];
    go("applications");
    notify(wasApplied ? "Application updated" : "Application sent");
    return;
  }

  if (formId === "profile-form") {
    go("profile");
    notify("Profile updated");
    return;
  }

  if (formId === "event-form" && state.eventDraft) {
    syncEventDraftFromDom();
    const d = state.eventDraft;
    const timeRange = `${formatTimeString(d.startTime)}–${formatTimeString(d.endTime)}`;
    const formattedSchedule = d.isRepeating
      ? `Repeats ${d.repeatFrequency} · ${timeRange}`
      : `${formatDateString(d.date)} · ${timeRange}`;

    const payload = {
      id: d.id || Date.now(),
      title:
        d.title.trim() ||
        (d.isEdit ? "Untitled Opportunity" : "New Community Opportunity"),
      organization: d.organization,
      location: d.location,
      age: d.age,
      accessibility: d.accessibility,
      description:
        d.description.trim() ||
        "Join our team to make a positive impact in the community.",
      tag: d.tags[0] || "Community",
      tags: d.tags.length > 0 ? [...d.tags] : ["Community"],
      schedule: formattedSchedule,
      date: d.date,
      startTime: d.startTime,
      endTime: d.endTime,
      isRepeating: d.isRepeating,
      repeatFrequency: d.isRepeating ? d.repeatFrequency : undefined,
    };

    if (d.id) {
      state.opportunities = state.opportunities.map((item) =>
        item.id === payload.id ? payload : item,
      );
      state.events = state.events.map((item) =>
        item.id === payload.id ? payload : item,
      );
      state.eventDraft = null;
      go("organization");
      notify("Opportunity updated");
    } else {
      state.opportunities = [payload, ...state.opportunities];
      state.events = [payload, ...state.events];
      state.eventDraft = null;
      go("organization");
      notify("Opportunity published");
    }
  }
});

render();
