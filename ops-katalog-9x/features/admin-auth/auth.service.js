const SESSION_KEY = 'ucapan_ops_authed_v1';
const ADMIN_PIN = '2026'; // Ganti sebelum deploy

export function isDesktopViewport() {
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function isAdminAuthenticated() {
  return sessionStorage.getItem(SESSION_KEY) === '1';
}

export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function renderAuthGate(container, onSuccess) {
  container.innerHTML = `
    <div class="auth-wrap">
      <form class="auth-card" id="ops-pin-form">
        <h2>Akses Admin</h2>
        <p>Masukkan PIN sesi untuk mengelola katalog dan draft JSON.</p>
        <input type="password" id="ops-pin-input" placeholder="PIN Admin" autocomplete="current-password" required />
        <div class="auth-error" id="ops-pin-error" hidden>PIN tidak valid.</div>
        <button type="submit" class="btn btn--primary auth-submit">Masuk Workspace</button>
      </form>
    </div>
  `;

  const form = container.querySelector('#ops-pin-form');
  const input = container.querySelector('#ops-pin-input');
  const errorEl = container.querySelector('#ops-pin-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value === ADMIN_PIN) {
      sessionStorage.setItem(SESSION_KEY, '1');
      errorEl.hidden = true;
      onSuccess?.();
    } else {
      errorEl.hidden = false;
      input.select();
    }
  });
}