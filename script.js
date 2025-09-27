let tasks = [];
let taskIdCounter = 1;

// DOM elements
const taskList = document.getElementById("taskList");
const form = document.getElementById("taskForm");

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();   // Load tasks from localStorage
    renderTasks();
    attachEventListeners();
});

// Attach event listeners
function attachEventListeners() {
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        const maxId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) : 0;
        taskIdCounter = maxId + 1;
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const deadline = document.getElementById("deadline").value;

    if (!title || !description || !deadline) {
        showAlert("Please fill in all fields", "error");
        return;
    }

    const newTask = {
        id: taskIdCounter++,
        title,
        description,
        deadline,
        status: "Pending",
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();
    form.reset();
    renderTasks();
    showAlert("Task added successfully!", "success");
}

// Render tasks to the DOM
function renderTasks(tasksToRender = tasks) {
    taskList.innerHTML = "";

    if (tasksToRender.length === 0) {
        taskList.innerHTML = '<li class="empty-state">No tasks yet. Add a task to get started!</li>';
        return;
    }

    tasksToRender.forEach(task => {
        const li = document.createElement("li");
        li.className = task.status === "Completed" ? "completed" : "";
        li.dataset.taskId = task.id;

        li.innerHTML = `
            <div class="task-info">
                <h3>${escapeHtml(task.title)}</h3>
                <p>${escapeHtml(task.description)}</p>
                <small>Deadline: ${formatDate(task.deadline)}</small>
            </div>
            <div class="task-actions">
                <button class="complete-btn" onclick="toggleTaskComplete(${task.id})" 
                    title="${task.status === 'Completed' ? 'Mark as pending' : 'Mark as complete'}">
                    ${task.status === 'Completed' ? '↶' : '✔'}
                </button>
                <button class="edit-btn" onclick="editTask(${task.id})" title="Edit task">✏</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">✖</button>
            </div>
        `;

        taskList.appendChild(li);
    });
}

// Toggle task completion status
function toggleTaskComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = task.status === "Completed" ? "Pending" : "Completed";
        saveTasks();
        renderTasks();
        const statusText = task.status === "Completed" ? "completed" : "marked as pending";
        showAlert(`Task ${statusText}!`, "success");
    }
}

// Delete a task
function deleteTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        showAlert("Task deleted!", "success");
    }
}

// Edit a task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newTitle = prompt("Edit Title:", task.title);
    if (newTitle === null) return;

    const newDescription = prompt("Edit Description:", task.description);
    if (newDescription === null) return;

    const newDeadline = prompt("Edit Deadline (YYYY-MM-DD):", task.deadline);
    if (newDeadline === null) return;

    if (!newTitle.trim() || !newDescription.trim() || !newDeadline.trim()) {
        showAlert("All fields are required!", "error");
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDeadline)) {
        showAlert("Please enter date in YYYY-MM-DD format", "error");
        return;
    }

    task.title = newTitle.trim();
    task.description = newDescription.trim();
    task.deadline = newDeadline;
    task.updatedAt = new Date().toISOString();
    saveTasks();
    renderTasks();
    showAlert("Task updated!", "success");
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Utility function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show alert messages
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 6px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;

    switch (type) {
        case 'success': alert.style.backgroundColor = '#10b981'; break;
        case 'error': alert.style.backgroundColor = '#ef4444'; break;
        default: alert.style.backgroundColor = '#3b82f6';
    }

    document.body.appendChild(alert);

    setTimeout(() => {
        alert.style.opacity = '1';
        alert.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (alert.parentNode) alert.parentNode.removeChild(alert);
        }, 300);
    }, 3000);
}
