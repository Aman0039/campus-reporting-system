// Loads and updates the logged-in user's profile

guardPage(['student', 'faculty']);

async function loadProfile() {
  try {
    const user = await apiRequest('/users/profile', 'GET');
    document.getElementById('name').value = user.name;
    document.getElementById('email').value = user.email;
    document.getElementById('department').value = user.department;
    document.getElementById('role').value = user.role;
  } catch (err) {
    showAlert('profileAlert', err.message, 'error');
  }
}

document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert('profileAlert');
  const btn = document.getElementById('profileBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const name = document.getElementById('name').value.trim();
    const department = document.getElementById('department').value.trim();
    const password = document.getElementById('password').value;

    const body = { name, department };
    if (password) body.password = password;

    const data = await apiRequest('/users/profile', 'PUT', body);

    // Update localStorage so navbar / dashboard reflect the new name immediately
    const currentUser = getCurrentUser();
    currentUser.name = data.user.name;
    currentUser.department = data.user.department;
    localStorage.setItem('user', JSON.stringify(currentUser));

    showAlert('profileAlert', 'Profile updated successfully.', 'success');
    document.getElementById('password').value = '';
  } catch (err) {
    showAlert('profileAlert', err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Changes';
  }
});

loadProfile();
