// Displays and filters the logged-in user's own complaints

guardPage(['student', 'faculty']);

let allIssues = [];

async function loadMyComplaints() {
  try {
    allIssues = await apiRequest('/issues/my', 'GET');
    renderComplaints();
  } catch (err) {
    document.getElementById('complaintsList').innerHTML = `<div class="alert alert-error show">${err.message}</div>`;
  }
}

function renderComplaints() {
  const filter = document.getElementById('filterStatus').value;
  const filtered = filter === 'All' ? allIssues : allIssues.filter(i => i.status === filter);
  const list = document.getElementById('complaintsList');

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">No complaints found for this filter.</div>`;
    return;
  }

  list.innerHTML = filtered.map(issue => `
    <div class="card issue-card">
      <div class="issue-top">
        <h3 style="margin:0;">${escapeHtml(issue.title)}</h3>
        <div class="flex gap-2">
          <span class="badge ${statusBadgeClass(issue.status)}">${issue.status}</span>
          <span class="badge ${priorityBadgeClass(issue.priority)}">${issue.priority} Priority</span>
        </div>
      </div>
      <div class="meta">${issue.category} &middot; ${escapeHtml(issue.location)} &middot; Reported ${formatDate(issue.createdDate)}</div>
      <div class="desc">${escapeHtml(issue.description)}</div>
      ${renderStatusTrack(issue.status)}
      ${issue.adminResponse ? `<div class="response-box"><strong>Admin Response:</strong> ${escapeHtml(issue.adminResponse)}</div>` : ''}
      <div class="mt-2">
        <button class="btn btn-danger btn-sm" onclick="deleteIssue('${issue._id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

async function deleteIssue(id) {
  if (!confirm('Are you sure you want to delete this complaint?')) return;
  try {
    await apiRequest(`/issues/${id}`, 'DELETE');
    allIssues = allIssues.filter(i => i._id !== id);
    renderComplaints();
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.getElementById('filterStatus').addEventListener('change', renderComplaints);
loadMyComplaints();
