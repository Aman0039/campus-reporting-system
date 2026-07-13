// Handles submission of a new campus issue (with optional image upload)

guardPage(['student', 'faculty']);

const reportForm = document.getElementById('reportForm');
reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert('reportAlert');
  const btn = document.getElementById('reportBtn');
  btn.disabled = true;
  btn.textContent = 'Submitting...';

  try {
    // 
    const payload = {
      title: document.getElementById('title').value.trim(),
      category: document.getElementById('category').value,
      location: document.getElementById('location').value.trim(),
      description: document.getElementById('description').value.trim(),
    };

    await apiRequest('/issues', 'POST', payload);

    showAlert('reportAlert', 'Issue reported successfully! Redirecting to My Complaints...', 'success');
    setTimeout(() => window.location.href = 'my-complaints.html', 1200);
  } catch (err) {
    showAlert('reportAlert', err.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Submit Issue';
  }
});
