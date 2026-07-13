// Admin: view and remove registered user accounts

const adminUser = guardPage(['admin']);

async function loadUsers() {
  const tbody = document.getElementById('usersTableBody');
  try {
    const users = await apiRequest('/users/all', 'GET');

    if (users.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No users registered yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = users.map(u => `
      <tr>
        <td>${escapeHtml(u.name)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td style="text-transform:capitalize;">${u.role}</td>
        <td>${escapeHtml(u.department)}</td>
        <td>${formatDate(u.createdDate)}</td>
        <td>
          ${u.role === 'admin'
            ? '<span style="color:var(--color-slate); font-size:13px;">—</span>'
            : `<button class="btn btn-danger btn-sm" onclick="removeUser('${u._id}')">Remove</button>`}
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="alert alert-error show">${err.message}</div></td></tr>`;
  }
}

async function removeUser(id) {
  if (!confirm('Remove this user account? Their submitted issues will remain in the system.')) return;
  try {
    await apiRequest(`/users/${id}`, 'DELETE');
    loadUsers();
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadUsers();
