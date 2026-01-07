// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('Auth page loaded');
  
  // Login functionality
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    console.log('Login form found');
    const loginError = document.getElementById('loginError');

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.log('Login form submitted');
      
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      
      if (!email || !password) {
        loginError.textContent = 'Please enter both email and password';
        loginError.style.display = 'block';
        return;
      }
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';
      loginError.style.display = 'none';

      try {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (data.success) {
          setAuthData(data.data.token, {
            id: data.data._id,
            name: data.data.name,
            email: data.data.email
          });
          
          showNotification('Login successful! Redirecting...', 'success');
          
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 500);
        }
      } catch (error) {
        console.error('Login error:', error);
        loginError.textContent = error.message || 'Login failed. Please try again.';
        loginError.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  // Register functionality
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    console.log('Register form found');
    const registerError = document.getElementById('registerError');

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.log('Register form submitted');
      
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      
      registerError.style.display = 'none';

      // Validation
      if (!name || !email || !password || !confirmPassword) {
        registerError.textContent = 'Please fill in all fields';
        registerError.style.display = 'block';
        return;
      }

      if (password !== confirmPassword) {
        registerError.textContent = 'Passwords do not match';
        registerError.style.display = 'block';
        return;
      }

      if (password.length < 6) {
        registerError.textContent = 'Password must be at least 6 characters';
        registerError.style.display = 'block';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        console.log('Sending register request...');
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });

        console.log('Register response:', data);

        if (data.success) {
          setAuthData(data.data.token, {
            id: data.data._id,
            name: data.data.name,
            email: data.data.email
          });
          
          showNotification('Account created successfully! Redirecting...', 'success');
          
          setTimeout(() => {
            console.log('Redirecting to dashboard...');
            window.location.href = 'dashboard.html';
          }, 500);
        }
      } catch (error) {
        console.error('Register error:', error);
        registerError.textContent = error.message || 'Registration failed. Please try again.';
        registerError.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign Up';
      }
    });
  }
});