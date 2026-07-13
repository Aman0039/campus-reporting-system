// Handles login and registration form submissions

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('loginAlert');
    const btn = document.getElementById('loginBtn');
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      const data = await apiRequest('/auth/login', 'POST', { email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      window.location.href = data.user.role === 'admin' ? 'admin-dashboard.html' : 'dashboard.html';
    } catch (err) {
      showAlert('loginAlert', err.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Login';
    }
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('registerAlert');
    const btn = document.getElementById('registerBtn');
    btn.disabled = true;
    btn.textContent = 'Creating account...';

    try {
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const role = document.getElementById('role').value;
      const department = document.getElementById('department').value.trim();
      const password = document.getElementById('password').value;

      await apiRequest('/auth/register', 'POST', { name, email, role, department, password });

      showAlert('registerAlert', 'Registration successful! Redirecting to login...', 'success');
      setTimeout(() => window.location.href = 'login.html', 1200);
    } catch (err) {
      showAlert('registerAlert', err.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Register';
    }
  });
}
