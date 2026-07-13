// Logic for the student/faculty dashboard page

const currentUser = guardPage(['student', 'faculty']);

if (currentUser) {
  document.getElementById('welcomeHeading').textContent = `Welcome, ${currentUser.name.split(' ')[0]}`;
  loadDashboard();
}

async function loadDashboard() {
  try {
    const issues = await apiRequest('/issues/my', 'GET');

    document.getElementById('statTotal').textContent = issues.length;
    document.getElementById('statPending').textContent = issues.filter(i => i.status === 'Pending').length;
    document.getElementById('statProgress').textContent = issues.filter(i => i.status === 'In Progress').length;
    document.getElementById('statResolved').textContent = issues.filter(i => i.status === 'Resolved').length;

    const recentList = document.getElementById('recentList');
    const recent = issues.slice(0, 5);

    if (recent.length === 0) {
      recentList.innerHTML = `<div class="empty-state">You haven't reported any issues yet. <a href="report-issue.html">Report your first issue</a>.</div>`;
      return;
    }

    recentList.innerHTML = recent.map(issue => `
      <div class="card issue-card">
        <div class="issue-top">
          <h3 style="margin:0;">${escapeHtml(issue.title)}</h3>
          <span class="badge ${statusBadgeClass(issue.status)}">${issue.status}</span>
        </div>
        <div class="meta">${issue.category} &middot; ${issue.location} &middot; Reported ${formatDate(issue.createdDate)}</div>
      </div>
    `).join('');
  } catch (err) {
    document.getElementById('recentList').innerHTML = `<div class="alert alert-error show">${err.message}</div>`;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
