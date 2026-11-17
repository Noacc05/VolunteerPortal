import { Field } from '../components/Field.js';
import { state } from '../state.js';

export function ProfilePage() {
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
                ${Field({ label: "Organization name", defaultValue: "Hope House", wide: true })}
                ${Field({ label: "Contact email", type: "email", defaultValue: "hello@hopehouse.ca" })}
                ${Field({ label: "Location", defaultValue: "Guelph, ON" })}
                <label class="field field--wide">
                  <span>Mission</span>
                  <textarea>We provide a welcoming space and practical support that helps people and families build stability and community.</textarea>
                </label>
                <label class="field field--wide">
                  <span>Volunteer requirements and constraints</span>
                  <textarea>Requirements vary by role. Some programs require volunteers to be 18+, complete an orientation, or provide a vulnerable sector check.</textarea>
                </label>
                ${Field({ label: "Organization logo", type: "file", wide: true })}
              `
              : `
                ${Field({ label: "First name", defaultValue: "Maya" })}
                ${Field({ label: "Last name", defaultValue: "Chen" })}
                ${Field({ label: "Email", type: "email", defaultValue: "maya.chen@example.com" })}
                ${Field({ label: "Location", defaultValue: "Guelph, ON" })}
                <label class="field field--wide">
                  <span>About me</span>
                  <textarea>Community-minded volunteer interested in food security, youth programs, and outdoor projects.</textarea>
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
