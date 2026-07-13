// Logic for the admin dashboard (statistics overview)

guardPage(['admin']);

async function loadAdminDashboard() {
  try {
    const stats = await apiRequest('/issues/stats', 'GET');

    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statPending').textContent = stats.pending;
    document.getElementById('statProgress').textContent = stats.inProgress;
    document.getElementById('statResolved').textContent = stats.resolved;

    const categoryBox = document.getElementById('categoryStats');
    if (stats.categoryStats.length === 0) {
      categoryBox.innerHTML = `<p class="empty-state">No data yet.</p>`;
    } else {
      const maxCount = Math.max(...stats.categoryStats.map(c => c.count));
      categoryBox.innerHTML = stats.categoryStats.map(c => `
        <div style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:4px;">
            <span>${c._id}</span><span>${c.count}</span>
          </div>
          <div style="background:var(--color-cream); border-radius:4px; height:8px;">
            <div style="background:var(--color-maroon); width:${(c.count / maxCount) * 100}%; height:8px; border-radius:4px;"></div>
          </div>
        </div>
      `).join('');
    }

    const recentBox = document.getElementById('recentList');
    if (stats.recentIssues.length === 0) {
      recentBox.innerHTML = `<p class="empty-state">No complaints reported yet.</p>`;
    } else {
      recentBox.innerHTML = stats.recentIssues.map(issue => `
        <div style="padding:10px 0; border-bottom:1px solid var(--color-border);">
          <div style="display:flex; justify-content:space-between;">
            <strong style="font-size:14px;">${escapeHtml(issue.title)}</strong>
            <span class="badge ${statusBadgeClass(issue.status)}">${issue.status}</span>
          </div>
          <div class="meta">By ${issue.user ? escapeHtml(issue.user.name) : 'Unknown'} &middot; ${formatDate(issue.createdDate)}</div>
        </div>
      `).join('');
    }
  } catch (err) {
    document.getElementById('recentList').innerHTML = `<div class="alert alert-error show">${err.message}</div>`;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadAdminDashboard();
