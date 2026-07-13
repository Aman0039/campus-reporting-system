// Renders the shared navigation bar into <div id="navbarContainer"></div>
// The current page should set window.CURRENT_PAGE = 'home' | 'about' | 'dashboard' | etc.

function renderNavbar() {
  const container = document.getElementById('navbarContainer');
  if (!container) return;

  const user = getCurrentUser();
  const page = window.CURRENT_PAGE || '';

  let links = '';

  if (!user) {
    links = `
      <a href="index.html" class="${page === 'home' ? 'active' : ''}">Home</a>
      <a href="about.html" class="${page === 'about' ? 'active' : ''}">About</a>
      <a href="login.html" class="${page === 'login' ? 'active' : ''}">Login</a>
      <a href="register.html" class="btn btn-primary btn-sm">Register</a>
    `;
  } else if (user.role === 'admin') {
    links = `
      <a href="admin-dashboard.html" class="${page === 'admin-dashboard' ? 'active' : ''}">Dashboard</a>
      <a href="admin-issues.html" class="${page === 'admin-issues' ? 'active' : ''}">Issues</a>
      <a href="admin-users.html" class="${page === 'admin-users' ? 'active' : ''}">Users</a>
      <a href="admin-reports.html" class="${page === 'admin-reports' ? 'active' : ''}">Reports</a>
    `;
  } else {
    links = `
      <a href="dashboard.html" class="${page === 'dashboard' ? 'active' : ''}">Dashboard</a>
      <a href="report-issue.html" class="${page === 'report-issue' ? 'active' : ''}">Report Issue</a>
      <a href="my-complaints.html" class="${page === 'my-complaints' ? 'active' : ''}">My Complaints</a>
      <a href="profile.html" class="${page === 'profile' ? 'active' : ''}">Profile</a>
    `;
  }

  const userBox = user
    ? `<div id="navUserBox">
         <span id="navUserName">Hi, ${user.name.split(' ')[0]}</span>
         <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
       </div>`
    : '';

  container.innerHTML = `
    <div class="crest-strip">Kurukshetra University &mdash; Smart Campus Issue Reporting &amp; Tracking System</div>
    <nav class="navbar">
      <div class="container">
        <a href="${user ? (user.role === 'admin' ? 'admin-dashboard.html' : 'dashboard.html') : 'index.html'}" class="brand">
          <span class="crest">KU</span> Campus Issue Tracker
        </a>
        <div class="nav-links">
          ${links}
        </div>
        ${userBox}
      </div>
    </nav>
  `;
}

document.addEventListener('DOMContentLoaded', renderNavbar);
