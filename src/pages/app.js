const locationOptions = [
  "Guelph, ON",
  "Downtown Guelph",
  "Wellington County",
  "Dufferin County",
  "Fergus, ON",
  "Hybrid",
  "Remote",
];

const accessibilityOptions = [
  "Wheelchair accessible",
  "Seated roles available",
  "Standing required",
  "Low physical demand",
  "Remote option",
  "Sensory-friendly environment",
];

const ageOptions = [
  "All ages",
  "14+ with adult",
  "14+",
  "16+",
  "18+",
  "21+",
];

const presetTags = [
  "Animal rights",
  "Food shelter",
  "Couple",
  "Group",
  "Environment",
  "Food security",
  "Education",
  "Community",
  "Youth",
  "Seniors",
  "Arts & culture",
];

const navItems = ["Opportunities", "Organizations", "About", "Contact"];

const initialOpportunities = [
  {
    id: 1,
    title: "Community Garden Helper",
    organization: "Guelph Neighbourhood Support",
    location: "Guelph, ON",
    schedule: "Saturdays · 9:00 AM–1:00 PM",
    date: "2025-06-14",
    startTime: "09:00",
    endTime: "13:00",
    isRepeating: true,
    repeatFrequency: "Weekly",
    age: "16+",
    accessibility: "Wheelchair accessible",
    description:
      "Help prepare garden beds, welcome neighbours, and share fresh produce with local families.",
    tag: "Environment",
    tags: ["Environment", "Community", "Group"],
  },
  {
    id: 2,
    title: "Meal Program Volunteer",
    organization: "Hope House",
    location: "Downtown Guelph",
    schedule: "Weekdays · Flexible shifts",
    date: "2025-06-16",
    startTime: "11:00",
    endTime: "14:00",
    isRepeating: true,
    repeatFrequency: "Weekdays",
    age: "18+",
    accessibility: "Standing required",
    description:
      "Join a friendly team preparing and serving nourishing meals in a welcoming community space.",
    tag: "Food shelter",
    tags: ["Food shelter", "Group", "Couple"],
  },
  {
    id: 3,
    title: "Youth Reading Buddy",
    organization: "Literacy Together",
    location: "Hybrid",
    schedule: "Tuesdays · 4:00–6:00 PM",
    date: "2025-06-17",
    startTime: "16:00",
    endTime: "18:00",
    isRepeating: true,
    repeatFrequency: "Weekly",
    age: "16+",
    accessibility: "Remote option",
    description:
      "Meet weekly with a young reader to build confidence through stories, activities, and conversation.",
    tag: "Education",
    tags: ["Education", "Youth"],
  },
  {
    id: 4,
    title: "Event Welcome Team",
    organization: "United Way GWD",
    location: "Fergus, ON",
    schedule: "June 21 · 10:00 AM–3:00 PM",
    date: "2025-06-21",
    startTime: "10:00",
    endTime: "15:00",
    isRepeating: false,
    age: "14+ with adult",
    accessibility: "Seated roles available",
    description:
      "Greet guests, provide directions, and help create a warm and inclusive community event.",
    tag: "Community",
    tags: ["Community", "Couple", "Group"],
  },
  {
    id: 5,
    title: "Animal Care & Dog Walking",
    organization: "Guelph Humane Society",
    location: "Guelph, ON",
    schedule: "Repeats Bi-weekly · 1:00 PM–4:00 PM",
    date: "2025-06-22",
    startTime: "13:00",
    endTime: "16:00",
    isRepeating: true,
    repeatFrequency: "Bi-weekly",
    age: "18+",
    accessibility: "Low physical demand",
    description:
      "Provide enrichment, exercise, and companionship for rescue dogs and cats awaiting adoption.",
    tag: "Animal rights",
    tags: ["Animal rights", "Couple"],
  },
  {
    id: 6,
    title: "Food Shelter Distribution Crew",
    organization: "Guelph Food Bank",
    location: "Downtown Guelph",
    schedule: "Thursdays · 5:30 PM–8:00 PM",
    date: "2025-06-19",
    startTime: "17:30",
    endTime: "20:00",
    isRepeating: true,
    repeatFrequency: "Weekly",
    age: "16+",
    accessibility: "Wheelchair accessible",
    description:
      "Sort donated groceries and distribute essential food supplies to local households.",
    tag: "Food shelter",
    tags: ["Food shelter", "Group"],
  },
];

const state = {
  page: "opportunities",
  role: "volunteer",
  signedIn: false,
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

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function icon(name, size = 20) {
  const paths = {
    heart:
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" />',
    arrow: '<path d="m9 18 6-6-6-6" />',
    trash:
      '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6" />',
    edit: '<path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />',
    user: '<circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />',
    search: '<circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />',
    plus: '<path d="M12 5v14M5 12h14" />',
  };
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ""}</svg>`;
}

function formatDateString(isoDate) {
  if (!isoDate) return "Upcoming Date";
  try {
    const [year, month, day] = isoDate.split("-").map(Number);
    if (!year || !month || !day) return isoDate;
    const dateObj = new Date(year, month - 1, day);
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return isoDate;
  }
}

function formatTimeString(timeStr) {
  if (!timeStr) return "12:00 PM";
  try {
    const [hourStr, minuteStr] = timeStr.split(":");
    let hour = parseInt(hourStr, 10);
    const minute = minuteStr || "00";
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  } catch {
    return timeStr;
  }
}

function getSelectedOpportunity() {
  return (
    state.opportunities.find((item) => item.id === state.selectedId) ||
    state.events.find((item) => item.id === state.selectedId) ||
    state.opportunities[0]
  );
}

function getAllAvailableTags() {
  const set = new Set(presetTags);
  state.opportunities.forEach((op) => {
    if (op.tag) set.add(op.tag);
    if (op.tags) op.tags.forEach((t) => set.add(t));
  });
  return Array.from(set);
}

function getVisibleOpportunities() {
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

function initEventDraft(selectedId) {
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

function go(nextPage) {
  state.page = nextPage;
  state.menuOpen = false;
  if (nextPage === "event" && !state.eventDraft) {
    initEventDraft(state.selectedId);
  }
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function notify(message) {
  state.toast = message;
  if (state.toastTimer) window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    state.toast = "";
    renderToastOnly();
  }, 2600);
  renderToastOnly();
}

function renderToastOnly() {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  if (state.toast) {
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.textContent = state.toast;
    document.querySelector(".app-shell")?.appendChild(el);
  }
}

function fieldHtml({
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

function headerHtml() {
  const navHtml = navItems
    .map((item) => {
      const isActive =
        (item === "Opportunities" &&
          ["opportunities", "detail", "saved"].includes(state.page)) ||
        (item === "Organizations" && state.page === "organizations") ||
        (item === "About" && state.page === "about") ||
        (item === "Contact" && state.page === "contact");
      const targetPage =
        item === "Opportunities" ? "opportunities" : item.toLowerCase();
      return `<button type="button" class="${isActive ? "active" : ""}" data-nav="${targetPage}">${escapeHtml(item)}</button>`;
    })
    .join("");

  const accountHtml = state.signedIn
    ? `
      <div class="account-menu" id="account-menu">
        <button
          type="button"
          class="account-button"
          id="account-button"
          aria-expanded="${state.menuOpen ? "true" : "false"}"
          aria-haspopup="menu"
        >
          <span class="avatar">${icon("user", 18)}</span>
          <span>${state.role === "organization" ? "Hope House" : "Maya Chen"}</span>
        </button>
        ${
          state.menuOpen
            ? `
          <div class="account-dropdown" role="menu">
            <button type="button" role="menuitem" data-action="my-profile">My Profile</button>
            <button type="button" role="menuitem" data-action="open-logout">Log Out</button>
          </div>
        `
            : ""
        }
      </div>
    `
    : `<button type="button" class="button button--primary" data-go="login">Log In</button>`;

  return `
    <header class="site-header">
      <button type="button" class="logo-button" data-go="opportunities">
        <img src="src/assets/51a87.png" alt="United Way Guelph Wellington Dufferin" />
      </button>
      <nav aria-label="Main navigation">${navHtml}</nav>
      ${accountHtml}
    </header>
  `;
}

function opportunityCardHtml(item) {
  const saved = state.saved.includes(item.id);
  const tagsHtml =
    item.tags && item.tags.length
      ? `<div class="tags-container">${item.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
      : "";

  return `
    <article class="opportunity-card">
      <div class="card-accent">
        <span>${escapeHtml(item.tag)}</span>
        ${
          item.isRepeating
            ? `<span class="repeat-badge">${icon("calendar", 13)} Repeating</span>`
            : ""
        }
      </div>
      <div class="card-content">
        <div class="card-heading">
          <div>
            <p class="eyebrow">${escapeHtml(item.organization)}</p>
            <h3>${escapeHtml(item.title)}</h3>
          </div>
          <button
            type="button"
            class="icon-button ${saved ? "is-saved" : ""}"
            data-save-id="${item.id}"
            aria-label="Save opportunity"
          >
            ${icon("heart")}
          </button>
        </div>
        <p>${escapeHtml(item.description)}</p>
        ${tagsHtml}
        <div class="metadata">
          <span>${icon("pin", 17)} ${escapeHtml(item.location)}</span>
          <span>${icon("calendar", 17)} ${escapeHtml(item.schedule)}</span>
        </div>
        <button type="button" class="text-link" data-view-id="${item.id}">
          View opportunity ${icon("arrow", 17)}
        </button>
      </div>
    </article>
  `;
}

function filtersHtml(allTags) {
  const viewChoices = [
    ["all", "All opportunities"],
    ["saved", "Saved"],
    ["applied", "Applied to"],
  ]
    .map(
      ([value, label]) => `
      <label class="choice">
        <input type="radio" name="view" value="${value}" ${state.view === value ? "checked" : ""} />
        <span>${escapeHtml(label)}</span>
      </label>
    `,
    )
    .join("");

  const tagChoices = allTags
    .map((tag) => {
      const checked = state.selectedTags.includes(tag);
      return `
        <label class="choice">
          <input type="checkbox" data-filter-tag="${escapeHtml(tag)}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(tag)}</span>
        </label>
      `;
    })
    .join("");

  const filterLocations = [
    "All locations",
    "Guelph, ON",
    "Downtown Guelph",
    "Wellington County",
    "Dufferin County",
    "Fergus, ON",
    "Remote",
  ];

  return `
    <aside class="filters">
      <div class="filter-heading">
        <h2>Filter</h2>
        <button type="button" data-action="clear-filters">Clear all</button>
      </div>
      <fieldset>
        <legend>My opportunities</legend>
        ${viewChoices}
      </fieldset>
      <fieldset>
        <legend>Tags &amp; Categories ${state.selectedTags.length > 0 ? `(${state.selectedTags.length})` : ""}</legend>
        <div class="tags-filter-list">${tagChoices}</div>
      </fieldset>
      <fieldset>
        <legend>Age requirement</legend>
        <select id="filter-age">
          ${["Any age", "14+", "16+", "18+"]
            .map(
              (opt) =>
                `<option value="${opt}" ${state.age === opt ? "selected" : ""}>${opt}</option>`,
            )
            .join("")}
        </select>
      </fieldset>
      <fieldset>
        <legend>Accessibility</legend>
        <label class="choice">
          <input type="checkbox" id="filter-access" ${state.access ? "checked" : ""} />
          <span>Accessible options</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Location</legend>
        <select id="filter-location">
          ${filterLocations
            .map(
              (loc) =>
                `<option value="${escapeHtml(loc)}" ${state.locationFilter === loc ? "selected" : ""}>${escapeHtml(loc)}</option>`,
            )
            .join("")}
        </select>
      </fieldset>
    </aside>
  `;
}

function opportunitiesPageHtml() {
  const allTags = getAllAvailableTags();
  const visible = getVisibleOpportunities();
  const headingText =
    state.view === "saved"
      ? "Saved opportunities"
      : state.view === "applied"
        ? "Your applications"
        : "Explore opportunities";

  const activeTagBadges =
    state.selectedTags.length > 0
      ? `
      <div class="active-filter-chips">
        ${state.selectedTags
          .map(
            (tag) => `
          <span class="filter-badge">
            Tag: ${escapeHtml(tag)}
            <button type="button" aria-label="Remove tag filter ${escapeHtml(tag)}" data-remove-filter-tag="${escapeHtml(tag)}">×</button>
          </span>
        `,
          )
          .join("")}
        <button type="button" class="text-link" data-action="clear-tag-filters">Clear tag filters</button>
      </div>
    `
      : "";

  return `
    <main>
      <section class="page-hero">
        <p class="eyebrow">Make a difference close to home</p>
        <h1>Find your next opportunity</h1>
        <p>Discover meaningful ways to share your time and skills across Guelph, Wellington and Dufferin.</p>
        <form class="search-box" id="search-form">
          ${icon("search")}
          <input id="search-input" aria-label="Search opportunities" placeholder="Search by keyword or organization" value="${escapeHtml(state.searchQuery)}" />
          <button type="submit" class="button button--primary">Search</button>
        </form>
      </section>
      <div class="content-layout">
        ${filtersHtml(allTags)}
        <section class="results">
          <div class="results-header">
            <div>
              <p class="eyebrow">Volunteer opportunities</p>
              <h2>${headingText}</h2>
            </div>
            <span>${visible.length} results</span>
          </div>
          ${activeTagBadges}
          <div class="card-grid">
            ${visible.map(opportunityCardHtml).join("")}
          </div>
          ${
            visible.length === 0
              ? `
            <div class="empty-state">
              <h3>No opportunities match these filters</h3>
              <p>Clear a filter to see more ways to get involved.</p>
              <button type="button" class="button button--secondary" data-action="clear-filters">Clear filters</button>
            </div>
          `
              : ""
          }
        </section>
      </div>
    </main>
  `;
}

function placeholderPageHtml() {
  const label =
    state.page === "organizations"
      ? "Organization"
      : state.page === "about"
        ? "About"
        : "Contact";
  return `
    <main class="auth-page">
      <div class="intro-heading">
        <p class="eyebrow">${label}</p>
        <h1>Oops! This page is under construction.</h1>
        <p>Please head back to the homepage in the meantime.</p>
        <button type="button" class="button button--primary" data-go="opportunities">Back to opportunities</button>
      </div>
    </main>
  `;
}

function detailPageHtml() {
  const selected = getSelectedOpportunity();
  const isSaved = state.saved.includes(selected.id);
  const tagsHtml =
    selected.tags && selected.tags.length
      ? `<div class="tags-container tags-container--large">${selected.tags.map((t) => `<span class="tag-chip tag-chip--large">${escapeHtml(t)}</span>`).join("")}</div>`
      : "";

  return `
    <main class="detail-page">
      <button type="button" class="back-link" data-go="opportunities">← Back to opportunities</button>
      <div class="detail-layout">
        <article class="detail-main">
          <div class="detail-accent">${escapeHtml(selected.tag)}</div>
          <p class="eyebrow">${escapeHtml(selected.organization)}</p>
          <h1>${escapeHtml(selected.title)}</h1>
          ${tagsHtml}
          <div class="metadata metadata--large">
            <span>${icon("pin")} ${escapeHtml(selected.location)}</span>
            <span>
              ${icon("calendar")} ${escapeHtml(selected.schedule)}
              ${
                selected.isRepeating
                  ? `<span class="repeat-badge">${icon("calendar", 14)} Recurring (${escapeHtml(selected.repeatFrequency || "Weekly")})</span>`
                  : ""
              }
            </span>
          </div>
          <hr />
          <h2>About this opportunity</h2>
          <p>${escapeHtml(selected.description)} You’ll work alongside staff and other volunteers, receive an orientation, and have a dedicated contact throughout your experience.</p>
          <h2>What you’ll do</h2>
          <ul>
            <li>Welcome and support community members</li>
            <li>Collaborate with a small, friendly volunteer team</li>
            <li>Help keep the space organized, safe and inclusive</li>
          </ul>
          <h2>Good to know</h2>
          <div class="info-grid">
            <div><span>Age requirement</span><strong>${escapeHtml(selected.age)}</strong></div>
            <div><span>Accessibility</span><strong>${escapeHtml(selected.accessibility)}</strong></div>
            <div><span>Event type</span><strong>${selected.isRepeating ? `Repeating (${escapeHtml(selected.repeatFrequency || "Weekly")})` : "One-time event"}</strong></div>
            <div><span>Categories / Tags</span><strong>${escapeHtml((selected.tags && selected.tags.join(", ")) || selected.tag)}</strong></div>
          </div>
        </article>
        <aside class="action-card">
          <p class="eyebrow">Ready to help?</p>
          <h2>Join this opportunity</h2>
          <p>Your profile details can be included automatically.</p>
          <button type="button" class="button button--primary full-width" data-action="apply-now">Apply now</button>
          <button type="button" class="button button--secondary full-width" data-save-detail="${selected.id}">
            ${icon("heart", 18)} ${isSaved ? "Saved" : "Save for later"}
          </button>
        </aside>
      </div>
    </main>
  `;
}

function loginPageHtml() {
  return `
    <main class="auth-page">
      <form class="auth-card" id="login-form">
        <p class="eyebrow">Welcome back</p>
        <h1>Log In</h1>
        ${fieldHtml({ label: "Username/Email", type: "email", placeholder: "you@example.com" })}
        ${fieldHtml({ label: "Password", type: "password", placeholder: "Enter your password" })}
        <button type="button" class="text-link">Forgot password?</button>
        <button type="submit" class="button button--primary full-width">Log in</button>
      </form>
      <p class="auth-switch">Don’t have an account? <button type="button" data-go="role">Sign up</button></p>
    </main>
  `;
}

function rolePageHtml() {
  return `
    <main class="auth-page auth-page--wide">
      <div class="intro-heading">
        <p class="eyebrow">Create your account</p>
        <h1>How would you like to get involved?</h1>
        <p>Choose an account type first so we can ask for the right information.</p>
      </div>
      <div class="role-grid">
        <button type="button" data-choose-role="volunteer">
          <span class="role-icon">${icon("heart", 30)}</span>
          <h2>I want to volunteer</h2>
          <p>Find opportunities, save favourites, apply and track your applications.</p>
          <span class="text-link">Create volunteer account ${icon("arrow")}</span>
        </button>
        <button type="button" data-choose-role="organization">
          <span class="role-icon">${icon("user", 30)}</span>
          <h2>We’re an organization</h2>
          <p>Share opportunities, find volunteers, and manage your event postings.</p>
          <span class="text-link">Create organization account ${icon("arrow")}</span>
        </button>
      </div>
      <p class="auth-switch">Already have an account? <button type="button" data-go="login">Log in</button></p>
    </main>
  `;
}

function signupVolunteerPageHtml() {
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="role">← Account type</button>
        <p class="eyebrow">Volunteer account</p>
        <h1>Tell us about yourself</h1>
        <p>This helps organizations understand how you’d like to contribute. You can update it any time.</p>
      </div>
      <form class="profile-form" id="signup-volunteer-form">
        ${fieldHtml({ label: "First name", defaultValue: "Maya" })}
        ${fieldHtml({ label: "Last name", defaultValue: "Chen" })}
        ${fieldHtml({ label: "Email address", type: "email", placeholder: "maya@example.com", wide: true })}
        ${fieldHtml({ label: "Password", type: "password", placeholder: "At least 8 characters", wide: true })}
        ${fieldHtml({ label: "Location", placeholder: "City or postal code" })}
        ${fieldHtml({ label: "Phone number (optional)", placeholder: "(519) 555-0123" })}
        <label class="field field--wide">
          <span>About you</span>
          <textarea placeholder="Share your interests, experience, or what brings you here."></textarea>
        </label>
        ${fieldHtml({ label: "Resume (optional)", type: "file", wide: true })}
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create volunteer account</button>
        </div>
      </form>
    </main>
  `;
}

function signupOrganizationPageHtml() {
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="role">← Account type</button>
        <p class="eyebrow">Organization account</p>
        <h1>Introduce your organization</h1>
        <p>Set up your organization profile before creating volunteer opportunities.</p>
      </div>
      <form class="profile-form" id="signup-organization-form">
        ${fieldHtml({ label: "Organization name", defaultValue: "Hope House", wide: true })}
        ${fieldHtml({ label: "Contact first name", defaultValue: "Alex" })}
        ${fieldHtml({ label: "Contact last name", defaultValue: "Morgan" })}
        ${fieldHtml({ label: "Work email", type: "email", placeholder: "alex@organization.ca" })}
        ${fieldHtml({ label: "Password", type: "password", placeholder: "At least 8 characters" })}
        ${fieldHtml({ label: "Location", placeholder: "Street address or service area", wide: true })}
        <label class="field field--wide">
          <span>Mission</span>
          <textarea placeholder="What does your organization do?"></textarea>
        </label>
        <label class="field field--wide">
          <span>Typical volunteer requirements and constraints</span>
          <textarea placeholder="Screening, age, accessibility, training, scheduling..."></textarea>
        </label>
        <div class="form-actions">
          <button type="submit" class="button button--primary">Create organization account</button>
        </div>
      </form>
    </main>
  `;
}

function applicationPageHtml() {
  const selected = getSelectedOpportunity();
  const isApplied = state.applied.includes(selected.id);
  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="detail">← Opportunity</button>
        <p class="eyebrow">Application</p>
        <h1>${isApplied ? "Update your application" : `Apply for ${escapeHtml(selected.title)}`}</h1>
        <p>${escapeHtml(selected.organization)} · ${escapeHtml(selected.location)}</p>
      </div>
      <form class="profile-form" id="application-form">
        ${fieldHtml({ label: "Full name", defaultValue: "Maya Chen" })}
        ${fieldHtml({ label: "Email", type: "email", defaultValue: "maya.chen@example.com" })}
        <label class="field field--wide">
          <span>Why are you interested in this opportunity?</span>
          <textarea>I’m looking for a hands-on way to contribute to my community and meet people who care about the same issues.</textarea>
        </label>
        <label class="field field--wide">
          <span>Relevant skills or experience</span>
          <textarea>I’m dependable, comfortable working with the public, and have volunteered at community events.</textarea>
        </label>
        ${fieldHtml({ label: "Availability", defaultValue: "Saturdays and weekday evenings", wide: true })}
        <label class="choice field--wide consent">
          <input type="checkbox" checked />
          <span>I confirm that the information above is accurate.</span>
        </label>
        <div class="form-actions">
          ${
            isApplied
              ? `<button type="button" class="button button--danger" data-delete-application="${selected.id}">${icon("trash", 18)} Delete application</button>`
              : ""
          }
          <button type="submit" class="button button--primary">${isApplied ? "Save changes" : "Send application"}</button>
        </div>
      </form>
    </main>
  `;
}

function applicationsPageHtml() {
  const rowsHtml = state.applied
    .map((id) => {
      const item =
        state.opportunities.find((entry) => entry.id === id) ||
        initialOpportunities[0];
      return `
        <article class="application-row">
          <div>
            <span class="status">Submitted</span>
            <h2>${escapeHtml(item.title)}</h2>
            <p>${escapeHtml(item.organization)} · ${escapeHtml(item.location)}</p>
          </div>
          <div class="row-actions">
            <button type="button" class="button button--secondary" data-edit-application="${id}">
              ${icon("edit", 17)} Edit
            </button>
            <button type="button" class="icon-button" aria-label="Delete application" data-delete-application="${id}">
              ${icon("trash")}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <main class="dashboard-page">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">Volunteer dashboard</p>
          <h1>My applications</h1>
          <p>Review and update the opportunities you’ve applied to.</p>
        </div>
        <button type="button" class="button button--secondary" data-go="opportunities">Browse opportunities</button>
      </div>
      <div class="tabs">
        <button type="button" data-go="profile">Profile</button>
        <button type="button" class="active">Applications <span>${state.applied.length}</span></button>
        <button type="button" data-action="view-saved">Saved <span>${state.saved.length}</span></button>
      </div>
      <div class="list-panel">
        ${rowsHtml || '<div class="empty-state"><h3>No active applications</h3><p>Explore opportunities to start applying.</p></div>'}
      </div>
    </main>
  `;
}

function profilePageHtml() {
  const isOrg = state.role === "organization";
  return `
    <main class="dashboard-page">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">${isOrg ? "Organization dashboard" : "Volunteer dashboard"}</p>
          <h1>${isOrg ? "Organization profile" : "My profile"}</h1>
          <p>${
            isOrg
              ? "Keep your public information and volunteer requirements current."
              : "Keep your information current so applying is quick and easy."
          }</p>
        </div>
        ${
          !isOrg
            ? `<button type="button" class="button button--secondary" data-action="preview-org">Preview organization view</button>`
            : ""
        }
      </div>
      <div class="tabs">
        <button type="button" class="active">Profile</button>
        ${
          isOrg
            ? `<button type="button" data-go="organization">My postings <span>${state.events.length}</span></button>`
            : `
              <button type="button" data-go="applications">Applications <span>${state.applied.length}</span></button>
              <button type="button" data-action="view-saved">Saved <span>${state.saved.length}</span></button>
            `
        }
      </div>
      <div class="profile-layout">
        <aside class="profile-summary">
          <div class="large-avatar">${isOrg ? "HH" : "MC"}</div>
          <h2>${isOrg ? "Hope House" : "Maya Chen"}</h2>
          <p>Guelph, Ontario</p>
          <button type="button" class="text-link">Change ${isOrg ? "logo" : "profile photo"}</button>
        </aside>
        <form class="profile-form profile-form--embedded" id="profile-form">
          ${
            isOrg
              ? `
                ${fieldHtml({ label: "Organization name", defaultValue: "Hope House", wide: true })}
                ${fieldHtml({ label: "Contact email", type: "email", defaultValue: "hello@hopehouse.ca" })}
                ${fieldHtml({ label: "Location", defaultValue: "Guelph, ON" })}
                <label class="field field--wide">
                  <span>Mission</span>
                  <textarea>We provide a welcoming space and practical support that helps people and families build stability and community.</textarea>
                </label>
                <label class="field field--wide">
                  <span>Volunteer requirements and constraints</span>
                  <textarea>Requirements vary by role. Some programs require volunteers to be 18+, complete an orientation, or provide a vulnerable sector check.</textarea>
                </label>
                ${fieldHtml({ label: "Organization logo", type: "file", wide: true })}
              `
              : `
                ${fieldHtml({ label: "First name", defaultValue: "Maya" })}
                ${fieldHtml({ label: "Last name", defaultValue: "Chen" })}
                ${fieldHtml({ label: "Email", type: "email", defaultValue: "maya.chen@example.com" })}
                ${fieldHtml({ label: "Location", defaultValue: "Guelph, ON" })}
                <label class="field field--wide">
                  <span>About me</span>
                  <textarea>Community-minded volunteer interested in food security, youth programs, and outdoor projects.</textarea>
                </label>
                ${fieldHtml({ label: "Resume", type: "file", wide: true })}
              `
          }
          <div class="form-actions">
            <button type="submit" class="button button--primary">Save profile</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function organizationPageHtml() {
  const rowsHtml = state.events
    .map((item) => {
      const tagsHtml =
        item.tags && item.tags.length
          ? `<div class="tags-container tags-container--compact">${item.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
          : "";
      return `
        <article class="application-row">
          <div>
            <span class="status status--live">Live</span>
            <h2>${escapeHtml(item.title)}</h2>
            <p>${escapeHtml(item.location)} · ${escapeHtml(item.schedule)}</p>
            ${tagsHtml}
          </div>
          <div class="row-actions">
            <button type="button" class="button button--secondary" data-edit-event="${item.id}">
              ${icon("edit", 17)} Edit
            </button>
            <button type="button" class="icon-button" aria-label="Delete posting" data-delete-event="${item.id}">
              ${icon("trash")}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <main class="dashboard-page">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">Organization dashboard</p>
          <h1>Welcome, Hope House</h1>
          <p>Create and manage opportunities for your volunteer community.</p>
        </div>
        <button type="button" class="button button--primary" data-action="create-event">
          ${icon("plus", 18)} Create opportunity
        </button>
      </div>
      <div class="tabs">
        <button type="button" class="active">My postings <span>${state.events.length}</span></button>
        <button type="button" data-go="profile">Organization profile</button>
        <button type="button" data-action="volunteer-view">Volunteer view</button>
      </div>
      <div class="list-panel">
        ${
          rowsHtml ||
          `
          <div class="empty-state">
            <h3>No active postings</h3>
            <p>Create an opportunity to begin finding volunteers.</p>
          </div>
        `
        }
      </div>
    </main>
  `;
}

function eventPageHtml() {
  if (!state.eventDraft) initEventDraft(state.selectedId);
  const d = state.eventDraft;
  const frequencies = [
    ["Weekly", "Repeats Weekly"],
    ["Bi-weekly", "Repeats Bi-weekly"],
    ["Monthly", "Repeats Monthly"],
    ["Weekdays", "Repeats Weekdays"],
    ["Saturdays", "Repeats Saturdays"],
    ["Sundays", "Repeats Sundays"],
  ];

  return `
    <main class="form-page">
      <div class="form-heading">
        <button type="button" class="back-link" data-go="organization">← My postings</button>
        <p class="eyebrow">Organization dashboard</p>
        <h1>${d.isEdit ? "Edit opportunity" : "Create an opportunity"}</h1>
        <p>Give volunteers the details they need to decide if this is a good fit.</p>
      </div>
      <form class="profile-form" id="event-form">
        <label class="field field--wide">
          <span>Opportunity title</span>
          <input id="event-title" required type="text" placeholder="e.g. Animal Care Companion, Food Hamper Distribution" value="${escapeHtml(d.title)}" />
        </label>

        <label class="field">
          <span>Location</span>
          <select id="event-location">
            ${locationOptions.map((loc) => `<option value="${escapeHtml(loc)}" ${d.location === loc ? "selected" : ""}>${escapeHtml(loc)}</option>`).join("")}
          </select>
        </label>

        <label class="field">
          <span>Minimum age requirement</span>
          <select id="event-age">
            ${ageOptions.map((a) => `<option value="${escapeHtml(a)}" ${d.age === a ? "selected" : ""}>${escapeHtml(a)}</option>`).join("")}
          </select>
        </label>

        <label class="field field--wide">
          <span>Accessibility information</span>
          <select id="event-accessibility">
            ${accessibilityOptions.map((acc) => `<option value="${escapeHtml(acc)}" ${d.accessibility === acc ? "selected" : ""}>${escapeHtml(acc)}</option>`).join("")}
          </select>
        </label>

        <div class="form-section field--wide">
          <h3>Date &amp; Time</h3>
          <p class="section-hint">Select the event date and shift hours. Toggle repeat event if this is an ongoing volunteer role.</p>
          <div class="datetime-grid">
            <label class="field">
              <span>Event date</span>
              <input id="event-date" type="date" value="${escapeHtml(d.date)}" />
            </label>
            <label class="field">
              <span>Start time</span>
              <input id="event-start" type="time" value="${escapeHtml(d.startTime)}" />
            </label>
            <label class="field">
              <span>End time</span>
              <input id="event-end" type="time" value="${escapeHtml(d.endTime)}" />
            </label>
          </div>
          <div class="repeat-toggle-row">
            <label class="toggle-switch">
              <input id="event-repeating" type="checkbox" ${d.isRepeating ? "checked" : ""} />
              <span class="toggle-slider"></span>
              <span class="toggle-label">Repeat event (Recurring)</span>
            </label>
            ${
              d.isRepeating
                ? `
              <div class="repeat-frequency-select">
                <label class="field">
                  <span>Recurrence frequency</span>
                  <select id="event-frequency">
                    ${frequencies
                      .map(
                        ([val, label]) =>
                          `<option value="${val}" ${d.repeatFrequency === val ? "selected" : ""}>${label}</option>`,
                      )
                      .join("")}
                  </select>
                </label>
              </div>
            `
                : ""
            }
          </div>
        </div>

        <div class="form-section field--wide">
          <h3>Opportunity Tags</h3>
          <p class="section-hint">Add tags to help volunteers find this posting (e.g. animal rights, food shelter, couple, group).</p>
          <div class="tag-picker">
            <div class="suggested-tags">
              ${presetTags
                .map((tag) => {
                  const isSelected = d.tags.includes(tag);
                  return `<button type="button" class="tag-picker-chip ${isSelected ? "is-selected" : ""}" data-toggle-draft-tag="${escapeHtml(tag)}">${isSelected ? "✓ " : "+ "}${escapeHtml(tag)}</button>`;
                })
                .join("")}
            </div>
            <div class="custom-tag-input">
              <input id="custom-tag-input" type="text" placeholder="Add another tag (e.g. Animal rights, Couple, Group)" value="${escapeHtml(d.customTagInput)}" />
              <button type="button" class="button button--secondary" data-action="add-custom-tag">Add tag</button>
            </div>
            ${
              d.tags.length > 0
                ? `
              <div class="active-tags-list">
                <span>Selected tags:</span>
                ${d.tags
                  .map(
                    (tag) => `
                  <span class="tag-chip active-chip">
                    ${escapeHtml(tag)}
                    <button type="button" aria-label="Remove tag ${escapeHtml(tag)}" data-remove-draft-tag="${escapeHtml(tag)}">×</button>
                  </span>
                `,
                  )
                  .join("")}
              </div>
            `
                : ""
            }
          </div>
        </div>

        <label class="field field--wide">
          <span>Opportunity description</span>
          <textarea id="event-description" rows="4" placeholder="Describe the opportunity, daily activities, and community impact.">${escapeHtml(d.description)}</textarea>
        </label>

        <label class="field field--wide">
          <span>Volunteer requirements &amp; constraints</span>
          <textarea id="event-requirements" rows="3" placeholder="Skills, screening, clothing, orientation, or other constraints.">${escapeHtml(d.requirements)}</textarea>
        </label>

        <div class="form-actions">
          <button type="button" class="button button--secondary" data-go="organization">Cancel</button>
          <button type="submit" class="button button--primary">${d.isEdit ? "Save changes" : "Publish opportunity"}</button>
        </div>
      </form>
    </main>
  `;
}

function footerHtml() {
  return `
    <footer>
      <img src="src/assets/51a87.png" alt="United Way Guelph Wellington Dufferin" />
      <p>Connecting people and purpose across Guelph, Wellington and Dufferin.</p>
      <button type="button" data-action="footer-auth">${state.signedIn ? "Log out" : "Log in"}</button>
    </footer>
  `;
}

function logoutModalHtml() {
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

function render() {
  const root = document.getElementById("app");
  if (!root) return;

  const authPage = [
    "login",
    "role",
    "signup-volunteer",
    "signup-organization",
  ].includes(state.page);

  let mainHtml = "";
  if (state.page === "opportunities") mainHtml = opportunitiesPageHtml();
  else if (["organizations", "about", "contact"].includes(state.page))
    mainHtml = placeholderPageHtml();
  else if (state.page === "detail") mainHtml = detailPageHtml();
  else if (state.page === "login") mainHtml = loginPageHtml();
  else if (state.page === "role") mainHtml = rolePageHtml();
  else if (state.page === "signup-volunteer")
    mainHtml = signupVolunteerPageHtml();
  else if (state.page === "signup-organization")
    mainHtml = signupOrganizationPageHtml();
  else if (state.page === "application") mainHtml = applicationPageHtml();
  else if (state.page === "applications") mainHtml = applicationsPageHtml();
  else if (state.page === "profile") mainHtml = profilePageHtml();
  else if (state.page === "organization") mainHtml = organizationPageHtml();
  else if (state.page === "event") mainHtml = eventPageHtml();

  root.innerHTML = `
    <div class="app-shell">
      ${headerHtml()}
      ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ""}
      ${logoutModalHtml()}
      ${mainHtml}
      ${authPage ? "" : footerHtml()}
    </div>
  `;
}

function syncEventDraftFromDom() {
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
