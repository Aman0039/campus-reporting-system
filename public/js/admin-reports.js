// Admin: system-wide analytics and printable summary

guardPage(['admin']);

async function loadReports() {
  try {
    const stats = await apiRequest('/issues/stats', 'GET');

    document.getElementById('rTotal').textContent = stats.total;
    const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
    document.getElementById('rResolutionRate').textContent = resolutionRate + '%';
    document.getElementById('rOpen').textContent = stats.pending + stats.inProgress;

    const catBox = document.getElementById('categoryBreakdown');
    if (stats.categoryStats.length === 0) {
      catBox.innerHTML = `<p class="empty-state">No data yet.</p>`;
    } else {
      const maxCount = Math.max(...stats.categoryStats.map(c => c.count));
      catBox.innerHTML = stats.categoryStats
        .sort((a, b) => b.count - a.count)
        .map(c => `
          <div style="margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:4px;">
              <span>${c._id}</span><span>${c.count} issue(s)</span>
            </div>
            <div style="background:var(--color-cream); border-radius:4px; height:10px;">
              <div style="background:var(--color-gold); width:${(c.count / maxCount) * 100}%; height:10px; border-radius:4px;"></div>
            </div>
          </div>
        `).join('');
    }

    const statusBox = document.getElementById('statusBreakdown');
    const statusData = [
      { label: 'Pending', count: stats.pending, color: 'var(--color-pending)' },
      { label: 'In Progress', count: stats.inProgress, color: 'var(--color-progress)' },
      { label: 'Resolved', count: stats.resolved, color: 'var(--color-resolved)' }
    ];
    const maxStatus = Math.max(...statusData.map(s => s.count), 1);
    statusBox.innerHTML = statusData.map(s => `
      <div style="margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:4px;">
          <span>${s.label}</span><span>${s.count}</span>
        </div>
        <div style="background:var(--color-cream); border-radius:4px; height:10px;">
          <div style="background:${s.color}; width:${(s.count / maxStatus) * 100}%; height:10px; border-radius:4px;"></div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    document.getElementById('categoryBreakdown').innerHTML = `<div class="alert alert-error show">${err.message}</div>`;
  }
}

loadReports();
