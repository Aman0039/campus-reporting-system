// Shared helper functions used across all pages

// Wraps fetch() and automatically attaches the JWT token if present
async function apiRequest(endpoint, method = 'GET', body = null, isFormData = false) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);

  const response = await fetch(API_BASE + endpoint, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}

// Shows a message inside an alert box element
function showAlert(elementId, message, type = 'error') {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.className = `alert show alert-${type}`;
}

function hideAlert(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.className = 'alert';
}

// Returns the logged-in user object from localStorage, or null
function getCurrentUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function isLoggedIn() {
  return !!localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// Guards a page so only logged-in users of the right role(s) can view it.
// allowedRoles = array like ['student','faculty'] or ['admin']. Pass null to just require login.
function guardPage(allowedRoles = null) {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return null;
  }
  const user = getCurrentUser();
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusBadgeClass(status) {
  if (status === 'Pending') return 'badge-pending';
  if (status === 'In Progress') return 'badge-progress';
  return 'badge-resolved';
}

function priorityBadgeClass(priority) {
  if (priority === 'High') return 'badge-high';
  if (priority === 'Medium') return 'badge-medium';
  return 'badge-low';
}

// Renders the 3-step status timeline (Pending -> In Progress -> Resolved)
function renderStatusTrack(status) {
  const steps = ['Pending', 'In Progress', 'Resolved'];
  const currentIndex = steps.indexOf(status);
  return `
    <div class="status-track">
      ${steps.map((step, i) => {
        let cls = '';
        if (i < currentIndex) cls = 'done';
        else if (i === currentIndex) cls = 'current';
        return `
          <div class="step ${cls}">
            <div class="line"></div>
            <div class="dot"></div>
            <div class="step-label">${step}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const nowVisible = input.type === 'password';
      input.type = nowVisible ? 'text' : 'password';
      btn.textContent = nowVisible ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', nowVisible ? 'Hide password' : 'Show password');
    });
  });
}
document.addEventListener('DOMContentLoaded', initPasswordToggles);