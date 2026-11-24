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
  OrganizationsPage,
  EventPage,
  PlaceholderPage,
  AdminPage,
} from './index.js';
import {
  state,
  setRenderCallback,
  go,
  notify,
  initEventDraft,
  syncEventDraftFromDom,
  getSelectedOpportunity,
  setUser,
  clearUser,
  setOpportunities,
  syncEvents,
} from '../state.js';
import { formatDateString, formatTimeString } from '../utils.js';
import { api } from '../api.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Read all named inputs/textareas from a form into a plain object. */
function formData(formEl) {
  const data = {};
  for (const el of formEl.elements) {
    if (el.name && el.type !== 'file') data[el.name] = el.value;
  }
  formEl.querySelectorAll('textarea[name]').forEach((ta) => {
    data[ta.name] = ta.value;
  });
  return data;
}

/** Show an inline error message on a form. */
function showFormError(id, message) {
  const el = document.getElementById(id);
  if (el) { el.textContent = message; el.hidden = false; }
}

let changeRefreshTimer;
const changeStream = new EventSource('/api/changes');
changeStream.addEventListener('data-change', () => {
  clearTimeout(changeRefreshTimer);
  changeRefreshTimer = setTimeout(async () => {
    try {
      const [opportunities, organizations] = await Promise.all([
        api.getOpportunities(),
        api.getOrganizations(),
      ]);
      setOpportunities(opportunities);
      state.organizations = organizations;
      if (state.role === 'admin') {
        await loadAdmin();
      } else {
        render();
        if (state.role === 'organization') {
          loadOrganizationApplications().catch((err) => console.error('Application refresh error:', err));
        }
      }
    } catch (err) {
      console.error('Live data refresh error:', err);
    }
  }, 120);
});

async function loadAdmin() {
  const [users, opportunities] = await Promise.all([api.getAdminUsers(), api.getAdminOpportunities()]);
  state.adminUsers = users;
  state.adminOpportunities = opportunities;
  render();
}

async function loadOrganizationApplications() {
  if (state.role !== 'organization' || !state.events.length) {
    state.eventApplicants = {};
    return;
  }
  const rows = await Promise.all(state.events.map(async (item) => [
    item.id,
    await api.getOpportunityApplicants(item.id),
  ]));
  state.eventApplicants = Object.fromEntries(rows);
  render();
}

async function loadVolunteerApplications() {
  if (state.role !== 'volunteer' || !state.signedIn) {
    state.userApplications = [];
    return;
  }
  state.userApplications = await api.getMyApplications();
  render();
}

function imageFromForm(form, field = 'avatar') {
  const file = form.elements.namedItem(field)?.files?.[0];
  if (!file) return Promise.resolve(undefined);
  if (!file.type.startsWith('image/')) return Promise.reject(new Error('Choose an image file'));
  if (file.size > 2 * 1024 * 1024) return Promise.reject(new Error('Image must be 2 MB or smaller'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.readAsDataURL(file);
  });
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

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
  else if (state.page === "organizations") mainHtml = OrganizationsPage();
  else if (["about", "contact"].includes(state.page))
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
  else if (state.page === "admin") mainHtml = AdminPage();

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

// ---------------------------------------------------------------------------
// Global click handler
// ---------------------------------------------------------------------------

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
    if (target.dataset.nav === 'opportunities') state.organizationFilter = '';
    go(target.dataset.nav);
    return;
  }

  if (target.dataset.selectOrganization) {
    state.organizationFilter = target.dataset.selectOrganization;
    state.view = 'all';
    state.searchQuery = '';
    go('opportunities');
    return;
  }

  if (target.hasAttribute('data-clear-organization-filter')) {
    state.organizationFilter = '';
    render();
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
    const wasSaved = state.saved.includes(id);
    state.saved = wasSaved
      ? state.saved.filter((x) => x !== id)
      : [...state.saved, id];
    render();

    if (state.signedIn) {
      api.toggleSavedOpportunity(id)
        .then((res) => {
          if (res?.saved) {
            state.saved = res.saved;
            render();
          }
        })
        .catch((err) => console.error("Toggle save error:", err));
    }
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

    if (state.signedIn) {
      api.toggleSavedOpportunity(id)
        .then((res) => {
          if (res?.saved) {
            state.saved = res.saved;
            render();
          }
        })
        .catch((err) => console.error("Toggle save detail error:", err));
    }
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

    if (state.signedIn) {
      api.deleteApplication(id)
        .then((res) => {
          if (res?.applied) {
            state.applied = res.applied;
            state.userApplications = state.userApplications.filter((entry) => entry.opportunityId !== id);
            render();
          }
        })
        .catch((err) => console.error("Delete application error:", err));
    }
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

    if (state.signedIn) {
      api.deleteOpportunity(id).catch((err) => console.error("Delete opportunity error:", err));
    }
    return;
  }

  if (target.dataset.adminDeleteUser) {
    api.deleteAdminUser(Number(target.dataset.adminDeleteUser)).then(() => loadAdmin()).then(() => notify('Account deleted')).catch((err) => notify(err.message));
    return;
  }
  if (target.dataset.adminEditUser) {
    const id = Number(target.dataset.adminEditUser);
    state.adminEditingUserId = state.adminEditingUserId === id ? null : id;
    render();
    return;
  }
  if (target.hasAttribute('data-admin-cancel-edit')) {
    state.adminEditingUserId = null;
    render();
    return;
  }
  if (target.dataset.adminDeleteOp) {
    const id = Number(target.dataset.adminDeleteOp);
    api.deleteOpportunity(id).then(() => {
      state.opportunities = state.opportunities.filter((op) => op.id !== id);
      return loadAdmin();
    }).then(() => notify('Opportunity deleted')).catch((err) => notify(err.message));
    return;
  }
  if (target.dataset.adminEditOp) {
    state.selectedId = Number(target.dataset.adminEditOp);
    initEventDraft(state.selectedId);
    go('event');
    return;
  }
  if (target.dataset.viewApplicant) {
    state.reviewApplicationId = Number(target.dataset.viewApplicant);
    render();
    return;
  }
  if (target.dataset.reviewApplication) {
    const id = Number(target.dataset.reviewApplication);
    const opportunityId = Number(target.dataset.opportunityId);
    const status = target.dataset.reviewStatus;
    api.updateApplicationStatus(id, status)
      .then(() => api.getOpportunityApplicants(opportunityId))
      .then((applicants) => {
        state.eventApplicants[opportunityId] = applicants;
        state.reviewApplicationId = null;
        render();
        notify(status === 'approved' ? 'Application approved' : 'Application denied');
      })
      .catch((err) => notify(err.message));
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
      go(state.role === "admin" ? "admin" : state.role === "organization" ? "organization" : "profile");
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
      api.logout().catch(() => {});        // server-side session cleanup
      clearUser();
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
      if (state.signedIn && ["organization", "admin"].includes(state.role)) {
        notify("Only volunteer accounts can apply to opportunities");
        return;
      }
      go(state.signedIn ? "application" : "login");
      break;
    case "view-saved":
      state.menuOpen = false;
      state.view = "saved";
      state.organizationFilter = "";
      go("opportunities");
      break;
    case "view-applications":
      state.menuOpen = false;
      state.view = "applied";
      go("applications");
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
      clearUser();
      go("login");
      break;
  }
});

// ---------------------------------------------------------------------------
// Change / keydown / input handlers
// ---------------------------------------------------------------------------

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!target.matches('[data-admin-search]')) return;
  const section = target.dataset.adminSearch;
  const cursor = target.selectionStart;
  if (section === 'users') state.adminUserQuery = target.value;
  else state.adminOpportunityQuery = target.value;
  render();
  const replacement = document.querySelector(`[data-admin-search="${section}"]`);
  replacement?.focus();
  if (cursor !== null) replacement?.setSelectionRange(cursor, cursor);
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

// ---------------------------------------------------------------------------
// Form submissions — auth, applications, opportunities
// ---------------------------------------------------------------------------

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const formId = event.target.id;

  if (event.target.matches('[data-admin-user-form]')) {
    const id = Number(event.target.dataset.adminUserForm);
    const user = state.adminUsers.find((entry) => entry.id === id);
    if (!user) return;
    const values = formData(event.target);
    const profile = { ...user.profile };
    delete values.email;
    const role = values.role || user.role;
    delete values.role;
    Object.assign(profile, values);
    api.updateAdminUser(id, event.target.elements.email.value, profile, role)
      .then(() => { state.adminEditingUserId = null; return loadAdmin(); })
      .then(() => notify('Account updated'))
      .catch((err) => notify(err.message));
    return;
  }

  if (formId === "search-form") {
    state.searchQuery = (document.getElementById("search-input")?.value || "").trim();
    render();
    return;
  }

  // ---- Login ---------------------------------------------------------------
  if (formId === "login-form") {
    const d = formData(event.target);
    api.login(d.email, d.password)
      .then((user) => {
        setUser(user);
        if (user.role === 'admin') loadAdmin().catch((err) => notify(err.message));
        if (user.role === 'organization') loadOrganizationApplications().catch((err) => console.error('Application load error:', err));
        if (user.role === 'volunteer') loadVolunteerApplications().catch((err) => console.error('Application load error:', err));
        go(user.role === "organization" ? "organization" : user.role === 'admin' ? 'admin' : "opportunities");
        notify("Welcome back");
      })
      .catch((err) => showFormError("login-error", err.message));
    return;
  }

  // ---- Volunteer signup ----------------------------------------------------
  if (formId === "signup-volunteer-form") {
    const d = formData(event.target);
    if (d.password !== d.confirmPassword) { showFormError('signup-error', 'Passwords do not match'); return; }
    const profile = {
      firstName: d.firstName,
      lastName:  d.lastName,
      location:  d.location,
      phone:     d.phone,
      aboutMe:   d.aboutMe,
    };
    imageFromForm(event.target).then((avatar) => {
      if (avatar) profile.avatar = avatar;
      return api.signup(d.email, d.password, d.confirmPassword, "volunteer", profile);
    })
      .then((user) => {
        setUser(user);
        go("opportunities");
        notify("Your volunteer account is ready");
      })
      .catch((err) => showFormError("signup-error", err.message));
    return;
  }

  // ---- Organization signup -------------------------------------------------
  if (formId === "signup-organization-form") {
    const d = formData(event.target);
    if (d.password !== d.confirmPassword) { showFormError('signup-error', 'Passwords do not match'); return; }
    const profile = {
      orgName:      d.orgName,
      contactFirst: d.contactFirst,
      contactLast:  d.contactLast,
      location:     d.location,
      mission:      d.mission,
      requirements: d.requirements,
    };
    imageFromForm(event.target).then((avatar) => {
      if (avatar) profile.avatar = avatar;
      return api.signup(d.email, d.password, d.confirmPassword, "organization", profile);
    })
      .then((user) => {
        setUser(user);
        api.getOrganizations().then((organizations) => { state.organizations = organizations; }).catch(() => {});
        loadOrganizationApplications().catch((err) => console.error('Application load error:', err));
        go("organization");
        notify("Your organization account is ready");
      })
      .catch((err) => showFormError("signup-error", err.message));
    return;
  }

  // ---- Application form — stores to user's applied data on server ----------
  if (formId === "application-form") {
    if (state.signedIn && ["organization", "admin"].includes(state.role)) {
      notify("Only volunteer accounts can submit applications");
      return;
    }
    const selected = getSelectedOpportunity();
    if (!selected) {
      notify("Please select an opportunity first");
      go("opportunities");
      return;
    }
    const wasApplied = state.applied.includes(selected.id);
    if (!wasApplied) state.applied = [...state.applied, selected.id];
    const applicationData = formData(event.target);
    go("applications");
    notify(wasApplied ? "Application updated" : "Application sent");

    if (state.signedIn) {
      api.applyOpportunity(selected.id, applicationData)
        .then((res) => {
          if (res?.applied) {
            state.applied = res.applied;
            loadVolunteerApplications().catch((err) => console.error('Application load error:', err));
          }
        })
        .catch((err) => console.error("Apply opportunity error:", err));
    }
    return;
  }

  // ---- Profile update ------------------------------------------------------
  if (formId === "profile-form") {
    const d = formData(event.target);
    if ((d.password || d.confirmPassword) && d.password !== d.confirmPassword) { notify('Passwords do not match'); return; }
    const profile = { ...state.user?.profile };
    for (const [key, val] of Object.entries(d)) {
      if (!['contactEmail', 'password', 'confirmPassword'].includes(key)) profile[key] = val;
    }
    imageFromForm(event.target).then((avatar) => {
      if (avatar) profile.avatar = avatar;
      return api.updateProfile(profile, d.password, d.confirmPassword);
    })
      .then((user) => {
        setUser(user);
        go("profile");
        notify("Profile updated");
      })
      .catch((err) => notify("Error: " + err.message));
    return;
  }

  // ---- Event form — post or update opportunity to server -------------------
  if (formId === "event-form" && state.eventDraft) {
    syncEventDraftFromDom();
    const d = state.eventDraft;
    const timeRange = `${formatTimeString(d.startTime)}–${formatTimeString(d.endTime)}`;
    const formattedSchedule = d.isRepeating
      ? `Repeats ${d.repeatFrequency} · ${timeRange}`
      : `${formatDateString(d.date)} · ${timeRange}`;

    const payload = {
      title:
        d.title.trim() ||
        (d.isEdit ? "Untitled Opportunity" : "New Community Opportunity"),
      organization: d.organization || state.user?.profile?.orgName || "Organization",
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
      isRepeating: Boolean(d.isRepeating),
      repeatFrequency: d.isRepeating ? d.repeatFrequency : null,
    };

    if (d.isEdit && d.id) {
      api.updateOpportunity(d.id, payload)
        .then((updated) => {
          state.opportunities = state.opportunities.map((item) =>
            item.id === updated.id ? updated : item,
          );
          state.events = state.events.map((item) =>
            item.id === updated.id ? updated : item,
          );
          state.eventDraft = null;
          go(state.role === 'admin' ? 'admin' : 'organization');
          if (state.role === 'admin') loadAdmin().catch((err) => notify(err.message));
          notify("Opportunity updated");
        })
        .catch((err) => {
          console.error("Update opportunity API error:", err);
          // Fallback update to local state
          const localUpdated = { ...payload, id: d.id };
          state.opportunities = state.opportunities.map((item) =>
            item.id === d.id ? localUpdated : item,
          );
          state.events = state.events.map((item) =>
            item.id === d.id ? localUpdated : item,
          );
          state.eventDraft = null;
          go(state.role === 'admin' ? 'admin' : 'organization');
          if (state.role === 'admin') loadAdmin().catch((err) => notify(err.message));
          notify("Opportunity updated");
        });
    } else {
      api.createOpportunity(payload)
        .then((created) => {
          state.opportunities = [created, ...state.opportunities];
          state.events = [created, ...state.events];
          state.eventDraft = null;
          go(state.role === 'admin' ? 'admin' : 'organization');
          if (state.role === 'admin') loadAdmin().catch((err) => notify(err.message));
          notify("Opportunity published");
        })
        .catch((err) => {
          console.error("Create opportunity API error:", err);
          // Fallback create in local state
          const localCreated = { ...payload, id: Date.now() };
          state.opportunities = [localCreated, ...state.opportunities];
          state.events = [localCreated, ...state.events];
          state.eventDraft = null;
          go(state.role === 'admin' ? 'admin' : 'organization');
          if (state.role === 'admin') loadAdmin().catch((err) => notify(err.message));
          notify("Opportunity published");
        });
    }
  }
});

// ---------------------------------------------------------------------------
// Initial render + session restoration & data loading
// ---------------------------------------------------------------------------
render();

// Check whether the browser already holds a valid session cookie
api.getMe()
  .then((user) => {
    setUser(user);
    if (user.role === 'admin') loadAdmin().catch((err) => console.error('Admin data load error:', err));
    if (user.role === 'organization') loadOrganizationApplications().catch((err) => console.error('Application load error:', err));
    if (user.role === 'volunteer') loadVolunteerApplications().catch((err) => console.error('Application load error:', err));
    render();
  })
  .catch(() => {
    // No existing session — stay logged out
  });

// Load live opportunities from SQLite database
api.getOpportunities()
  .then((items) => {
    setOpportunities(items);
    if (state.role === 'organization') loadOrganizationApplications().catch((err) => console.error('Application load error:', err));
    render();
  })
  .catch((err) => {
    console.warn("Could not load opportunities from server, fallback to default:", err);
  });

api.getOrganizations()
  .then((organizations) => {
    state.organizations = organizations;
    if (state.page === 'organizations') render();
  })
  .catch((err) => console.warn('Could not load organization directory:', err));
