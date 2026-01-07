// API Configuration
const API_URL = 'http://localhost:5000/api';

// Helper function to get token
function getToken() {
  return localStorage.getItem('token');
}

// Helper function to get user
function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Helper function to set auth data
function setAuthData(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  console.log('Auth data saved:', { token: token.substring(0, 20) + '...', user: user.name });
}

// Helper function to clear auth data
function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  console.log('Auth data cleared');
}

// Check if user is authenticated
function isAuthenticated() {
  const token = getToken();
  const user = getUser();
  return !!(token && user);
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isAuthenticated()) {
    console.log('Not authenticated, redirecting to login');
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// API request helper with authentication
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_URL}${endpoint}`;
  console.log(`API Request: ${options.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();
    console.log(`API Response (${response.status}):`, data);

    if (!response.ok) {
      if (response.status === 401) {
        console.log('Unauthorized, clearing auth data');
        clearAuthData();
        if (window.location.pathname !== '/login.html' && window.location.pathname !== '/register.html') {
          window.location.href = 'login.html';
        }
      }
      throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Show notification
function showNotification(message, type = 'success') {
  console.log(`Notification (${type}):`, message);
  
  // Remove any existing notifications
  const existing = document.querySelector('.notification');
  if (existing) {
    existing.remove();
  }
  
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// Format date
function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

// Get priority badge color
function getPriorityColor(priority) {
  const colors = {
    low: '#10B981',
    medium: '#F59E0B',
    high: '#EF4444'
  };
  return colors[priority] || '#6B7280';
}

// Get status badge color
function getStatusColor(status) {
  const colors = {
    'todo': '#6B7280',
    'in-progress': '#3B82F6',
    'completed': '#10B981'
  };
  return colors[status] || '#6B7280';
}

// Log initial auth state
console.log('Auth state:', {
  authenticated: isAuthenticated(),
  user: getUser()?.name || 'Not logged in'
});