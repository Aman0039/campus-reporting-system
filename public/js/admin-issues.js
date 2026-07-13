// Admin: view, filter, and update all campus issues

guardPage(['admin']);

async function loadIssues() {
  const list = document.getElementById('issuesList');
  list.innerHTML = `<p class="spinner-text">Loading issues...</p>`;

  try {
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    const date = document.getElementById('filterDate').value;
    const search = document.getElementById('filterSearch').value.trim();

    const params = new URLSearchParams();
    if (category !== 'All') params.append('category', category);
    if (status !== 'All') params.append('status', status);
    if (date) params.append('date', date);
    if (search) params.append('search', search);

    const issues = await apiRequest('/issues?' + params.toString(), 'GET');

    if (issues.length === 0) {
      list.innerHTML = `<div class="empty-state">No issues match these filters.</div>`;
      return;
    }

    list.innerHTML = issues.map(issue => `
      <div class="card issue-card">
        <div class="issue-top">
          <h3 style="margin:0;">${escapeHtml(issue.title)}</h3>
          <div class="flex gap-2">
            <span class="badge ${statusBadgeClass(issue.status)}">${issue.status}</span>
            <span class="badge ${priorityBadgeClass(issue.priority)}">${issue.priority}</span>
          </div>
        </div>
        <div class="meta">
          Reported by ${issue.user ? escapeHtml(issue.user.name) + ' (' + issue.user.role + ')' : 'Unknown'}
          &middot; ${issue.category} &middot; ${escapeHtml(issue.location)} &middot; ${formatDate(issue.createdDate)}
        </div>
        <div class="desc">${escapeHtml(issue.description)}</div>
        ${issue.adminResponse ? `<div class="response-box"><strong>Your Response:</strong> ${escapeHtml(issue.adminResponse)}</div>` : ''}
        <div class="mt-2 flex gap-2">
          <button class="btn btn-primary btn-sm" onclick="openEditModal('${issue._id}', '${issue.status}', '${issue.priority}', ${JSON.stringify(issue.adminResponse || '')})">Update</button>
          <button class="btn btn-danger btn-sm" onclick="deleteIssue('${issue._id}')">Delete</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    list.innerHTML = `<div class="alert alert-error show">${err.message}</div>`;
  }
}

function openEditModal(id, status, priority, response) {
  document.getElementById('editIssueId').value = id;
  document.getElementById('editStatus').value = status;
  document.getElementById('editPriority').value = priority;
  document.getElementById('editResponse').value = response;
  hideAlert('editAlert');
  document.getElementById('editModal').style.display = 'flex';
}

function closeEditModal() {
  document.getElementById('editModal').style.display = 'none';
}

async function saveIssueUpdate() {
  const id = document.getElementById('editIssueId').value;
  try {
    await apiRequest(`/issues/${id}/status`, 'PUT', {
      status: document.getElementById('editStatus').value,
      priority: document.getElementById('editPriority').value,
      adminResponse: document.getElementById('editResponse').value.trim()
    });
    closeEditModal();
    loadIssues();
  } catch (err) {
    showAlert('editAlert', err.message, 'error');
  }
}

async function deleteIssue(id) {
  if (!confirm('Are you sure you want to delete this issue permanently?')) return;
  try {
    await apiRequest(`/issues/${id}`, 'DELETE');
    loadIssues();
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadIssues();
