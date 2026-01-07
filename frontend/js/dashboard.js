// Check authentication
requireAuth();

// Global variables
let allTasks = [];
let currentFilter = 'all';
let currentPriority = 'all';
let editingTaskId = null;

// DOM Elements
const userNameElement = document.getElementById('userName');
const totalTasksElement = document.getElementById('totalTasks');
const todoTasksElement = document.getElementById('todoTasks');
const inProgressTasksElement = document.getElementById('inProgressTasks');
const completedTasksElement = document.getElementById('completedTasks');
const tasksList = document.getElementById('tasksList');
const logoutBtn = document.getElementById('logoutBtn');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const modalTitle = document.getElementById('modalTitle');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const priorityFilter = document.getElementById('priorityFilter');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  fetchTasks();
  setupEventListeners();
});

// Load user data
function loadUserData() {
  const user = getUser();
  if (user) {
    userNameElement.textContent = user.name;
  }
}

// Setup event listeners
function setupEventListeners() {
  // Logout
  logoutBtn.addEventListener('click', () => {
    clearAuthData();
    window.location.href = 'login.html';
  });

  // Add task button
  addTaskBtn.addEventListener('click', () => {
    editingTaskId = null;
    modalTitle.textContent = 'Add New Task';
    taskForm.reset();
    taskModal.style.display = 'flex';
  });

  // Close modal
  closeModal.addEventListener('click', () => {
    taskModal.style.display = 'none';
  });

  cancelBtn.addEventListener('click', () => {
    taskModal.style.display = 'none';
  });

  // Close modal on outside click
  window.addEventListener('click', (e) => {
    if (e.target === taskModal) {
      taskModal.style.display = 'none';
    }
  });

  // Task form submit
  taskForm.addEventListener('submit', handleTaskSubmit);

  // Search input
  searchInput.addEventListener('input', renderTasks);

  // Filter buttons
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  // Priority filter
  priorityFilter.addEventListener('change', (e) => {
    currentPriority = e.target.value;
    renderTasks();
  });
}

// Fetch tasks
async function fetchTasks() {
  try {
    const data = await apiRequest('/tasks');
    
    if (data.success) {
      allTasks = data.data;
      updateStats();
      renderTasks();
    }
  } catch (error) {
    showNotification('Error loading tasks', 'error');
  }
}

// Update statistics
function updateStats() {
  const stats = {
    total: allTasks.length,
    todo: allTasks.filter(t => t.status === 'todo').length,
    inProgress: allTasks.filter(t => t.status === 'in-progress').length,
    completed: allTasks.filter(t => t.status === 'completed').length
  };

  totalTasksElement.textContent = stats.total;
  todoTasksElement.textContent = stats.todo;
  inProgressTasksElement.textContent = stats.inProgress;
  completedTasksElement.textContent = stats.completed;
}

// Render tasks
function renderTasks() {
  let filteredTasks = allTasks;

  // Apply status filter
  if (currentFilter !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.status === currentFilter);
  }

  // Apply priority filter
  if (currentPriority !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.priority === currentPriority);
  }

  // Apply search filter
  const searchTerm = searchInput.value.toLowerCase();
  if (searchTerm) {
    filteredTasks = filteredTasks.filter(task => 
      task.title.toLowerCase().includes(searchTerm) ||
      (task.description && task.description.toLowerCase().includes(searchTerm))
    );
  }

  if (filteredTasks.length === 0) {
    tasksList.innerHTML = `
      <div class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 11l3 3L22 4"></path>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
        <h3>No tasks found</h3>
        <p>Create your first task to get started!</p>
      </div>
    `;
    return;
  }

  tasksList.innerHTML = filteredTasks.map(task => `
    <div class="task-card">
      <div class="task-header">
        <h3 class="task-title">${task.title}</h3>
        <div class="task-actions">
          <button class="btn-icon" onclick="editTask('${task._id}')" title="Edit">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="btn-icon btn-icon-danger" onclick="deleteTask('${task._id}')" title="Delete">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
      ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
      <div class="task-meta">
        <span class="badge badge-status" style="background-color: ${getStatusColor(task.status)}">
          ${task.status.replace('-', ' ')}
        </span>
        <span class="badge badge-priority" style="background-color: ${getPriorityColor(task.priority)}">
          ${task.priority}
        </span>
        ${task.dueDate ? `
          <span class="task-date">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            ${formatDate(task.dueDate)}
          </span>
        ` : ''}
      </div>
    </div>
  `).join('');
}

// Handle task form submit
async function handleTaskSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('taskTitle').value;
  const description = document.getElementById('taskDescription').value;
  const status = document.getElementById('taskStatus').value;
  const priority = document.getElementById('taskPriority').value;
  const dueDate = document.getElementById('taskDueDate').value;

  const taskData = {
    title,
    description,
    status,
    priority,
    dueDate: dueDate || null
  };

  try {
    if (editingTaskId) {
      const data = await apiRequest(`/tasks/${editingTaskId}`, {
        method: 'PUT',
        body: JSON.stringify(taskData)
      });

      if (data.success) {
        showNotification('Task updated successfully', 'success');
        taskModal.style.display = 'none';
        fetchTasks();
      }
    } else {
      const data = await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
      });

      if (data.success) {
        showNotification('Task created successfully', 'success');
        taskModal.style.display = 'none';
        fetchTasks();
      }
    }
  } catch (error) {
    showNotification(error.message, 'error');
  }
}

// Edit task
async function editTask(taskId) {
  try {
    const data = await apiRequest(`/tasks/${taskId}`);
    
    if (data.success) {
      const task = data.data;
      editingTaskId = taskId;
      modalTitle.textContent = 'Edit Task';
      
      document.getElementById('taskTitle').value = task.title;
      document.getElementById('taskDescription').value = task.description || '';
      document.getElementById('taskStatus').value = task.status;
      document.getElementById('taskPriority').value = task.priority;
      
      if (task.dueDate) {
        const date = new Date(task.dueDate);
        document.getElementById('taskDueDate').value = date.toISOString().split('T')[0];
      }
      
      taskModal.style.display = 'flex';
    }
  } catch (error) {
    showNotification('Error loading task', 'error');
  }
}

// Delete task
async function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }

  try {
    const data = await apiRequest(`/tasks/${taskId}`, {
      method: 'DELETE'
    });

    if (data.success) {
      showNotification('Task deleted successfully', 'success');
      fetchTasks();
    }
  } catch (error) {
    showNotification('Error deleting task', 'error');
  }
}