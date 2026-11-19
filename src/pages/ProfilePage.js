import { Field } from '../components/Field.js';
import { state, getUserDisplayName, getUserInitials } from '../state.js';

export function ProfilePage() {
  const isOrg = state.role === "organization";
  const p = state.user?.profile || {};

  // Derive display values from the user object (falls back to empty strings)
  const displayName = getUserDisplayName() || (isOrg ? "Organization" : "Volunteer");
  const initials    = getUserInitials()    || (isOrg ? "O" : "V");
  const email       = state.user?.email    || "";
  const location    = p.location           || "";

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
          <div class="large-avatar">${initials}</div>
          <h2>${displayName}</h2>
          <p>${location || "Location not set"}</p>
          <button type="button" class="text-link">Change ${isOrg ? "logo" : "profile photo"}</button>
        </aside>
        <form class="profile-form profile-form--embedded" id="profile-form">
          ${
            isOrg
              ? `
                ${Field({ label: "Organization name", name: "orgName", defaultValue: p.orgName || "", wide: true })}
                ${Field({ label: "Contact email", name: "contactEmail", type: "email", defaultValue: email })}
                ${Field({ label: "Location", name: "location", defaultValue: location })}
                <label class="field field--wide">
                  <span>Mission</span>
                  <textarea name="mission">${p.mission || ""}</textarea>
                </label>
                <label class="field field--wide">
                  <span>Volunteer requirements and constraints</span>
                  <textarea name="requirements">${p.requirements || ""}</textarea>
                </label>
                ${Field({ label: "Organization logo", type: "file", wide: true })}
              `
              : `
                ${Field({ label: "First name", name: "firstName", defaultValue: p.firstName || "" })}
                ${Field({ label: "Last name", name: "lastName", defaultValue: p.lastName || "" })}
                ${Field({ label: "Email", name: "contactEmail", type: "email", defaultValue: email })}
                ${Field({ label: "Location", name: "location", defaultValue: location })}
                <label class="field field--wide">
                  <span>About me</span>
                  <textarea name="aboutMe">${p.aboutMe || ""}</textarea>
                </label>
                ${Field({ label: "Resume", type: "file", wide: true })}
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

export const profilePageHtml = ProfilePage;
