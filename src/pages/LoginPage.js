import { Field } from '../components/Field.js';

export function LoginPage() {
  return `
    <main class="auth-page">
      <form class="auth-card" id="login-form">
        <p class="eyebrow">Welcome back</p>
        <h1>Log In</h1>
        ${Field({ label: "Username/Email", name: "email", type: "email", placeholder: "you@example.com" })}
        ${Field({ label: "Password", name: "password", type: "password", placeholder: "Enter your password" })}
        <button type="button" class="text-link">Forgot password?</button>
        <p class="form-error" id="login-error" hidden></p>
        <button type="submit" class="button button--primary full-width">Log in</button>
      </form>
      <p class="auth-switch">Don't have an account? <button type="button" data-go="role">Sign up</button></p>
    </main>
  `;
}

export const loginPageHtml = LoginPage;
