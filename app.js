// TaskFlow — Workshop Starter
// app.js  |  Version 1.0

// ─── DATA ────────────────────────────────────────────────────────────

var tasks = [];
var currentFilter = 'all';
var currentSort = 'created';
var currentPriorityFilter = 'all';
var editingId = null;

var PRIORITY_ORDER = { low: 1, medium: 2, high: 3, critical: 4 };

var SAMPLE_TASKS = [
  {
    id: 1,
    title: 'Set up project folder structure',
    priority: 'high',
    dueDate: getTodayString(),
    tags: ['setup', 'dev'],
    completed: false,
    createdAt: Date.now() - 86400000
  },
  {
    id: 2,
    title: 'Design the dashboard wireframe',
    priority: 'critical',
    dueDate: getFutureDateString(2),
    tags: ['design', 'ux'],
    completed: false,
    createdAt: Date.now() - 43200000
  },
  {
    id: 3,
    title: 'Write unit tests for task module',
    priority: 'medium',
    dueDate: getFutureDateString(5),
    tags: ['testing', 'backend'],
    completed: false,
    createdAt: Date.now() - 21600000
  },
  {
    id: 4,
    title: 'Update README documentation',
    priority: 'low',
    dueDate: getFutureDateString(-1),
    tags: ['docs'],
    completed: true,
    createdAt: Date.now() - 10800000
  }
];

// ─── HELPERS ─────────────────────────────────────────────────────────

function getTodayString() {
  var d = new Date();
  return d.toISOString().split('T')[0];
}

function getFutureDateString(daysFromNow) {
  var d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function parseTags(str) {
  if (!str || str.trim() === '') return [];
  return str.split(',').map(function(t) { return t.trim(); }).filter(Boolean);
}

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  var today = getTodayString();
  var tomorrow = getFutureDateString(1);
  if (dateStr < today) return { label: 'Overdue', cls: 'overdue' };
  if (dateStr === today) return { label: 'Today', cls: 'due-soon' };
  if (dateStr === tomorrow) return { label: 'Tomorrow', cls: '' };
  var d = new Date(dateStr + 'T00:00:00');
  return {
    label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    cls: ''
  };
}

// ─── STORAGE ─────────────────────────────────────────────────────────

function loadTasks() {
  try {
    var stored = localStorage.getItem('taskflow_tasks');
    if (stored) {
      tasks = JSON.parse(stored);
    } else {
      tasks = SAMPLE_TASKS;
      saveTasks();
    }
  } catch (e) {
    tasks = SAMPLE_TASKS;
  }
}

function saveTasks() {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

// ─── CORE TASK OPERATIONS ─────────────────────────────────────────────

function addTask(title, priority, dueDate, tags) {
  if (!title || title.trim() === '') return;
  var task = {
    id: generateId(),
    title: title.trim(),
    priority: priority || 'medium',
    dueDate: dueDate || null,
    tags: tags || [],
    completed: false,
    createdAt: Date.now()
  };
  tasks.push(task);
  saveTasks();
  render();
}

function deleteTask(id) {
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks.splice(i, 1);
    }
  }
  // saveTasks()
  render();
}

function toggleComplete(id) {
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].completed = !tasks[i].completed;
    }
  }
  render();
}

function updateTask(id, updates) {
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i] = Object.assign({}, tasks[i], updates);
    }
  }
  saveTasks();
  render();
}

// ─── FILTERING & SORTING ──────────────────────────────────────────────

function filterTasks(taskList) {
  var filtered = taskList.filter(function(t) {
    if (currentFilter === 'all') return true;
    if (currentFilter === 'today') return t.dueDate === getTodayString();
    if (currentFilter === 'high') return t.priority === 'high' || t.priority === 'critical';
    if (currentFilter === 'done') return !t.completed;
    return true;
  });

  if (currentPriorityFilter !== 'all') {
    filtered = filtered.filter(function(t) {
      return t.priority === currentPriorityFilter;
    });
  }

  return filtered;
}

function sortTasks(taskList) {
  return taskList.slice().sort(function(a, b) {
    if (currentSort === 'priority') {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }
    if (currentSort === 'due') {
      if (!a.dueDate) return -1;
      if (!b.dueDate) return 1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (currentSort === 'alpha') {
      return a.title.localeCompare(b.title);
    }
    return b.createdAt - a.createdAt;
  });
}

// ─── RENDERING ───────────────────────────────────────────────────────

function renderTask(task) {
  var due = formatDueDate(task.dueDate);
  var dueBadge = '';

  dueBadge = '<span class="due-badge ' + due.cls + '">◷ ' + due.label + '</span>';

  var tags = (task.tags || []).map(function(tag) {
    return '<span class="tag-chip">' + tag + '</span>';
  }).join('');

  return [
    '<div class="task-item' + (task.completed ? ' completed' : '') + '" data-id="' + task.id + '">',
    '  <div class="task-checkbox' + (task.completed ? ' checked' : '') + '" onclick="toggleComplete(' + task.id + ')">',
    task.completed ? '✓' : '',
    '  </div>',
    '  <div class="task-body">',
    '    <div class="task-title">' + task.title + '</div>',
    '    <div class="task-meta">',
    '      <span class="priority-badge priority-' + task.priority + '">' + task.priority + '</span>',
    dueBadge,
    tags,
    '    </div>',
    '  </div>',
    '  <div class="task-actions">',
    '    <button class="action-btn" onclick="openEdit(' + task.id + ')" title="Edit">✎</button>',
    '    <button class="action-btn delete" onclick="deleteTask(' + task.id + ')" title="Delete">✕</button>',
    '  </div>',
    '</div>'
  ].join('\n');
}

function render() {
  var list = document.getElementById('task-list');
  var empty = document.getElementById('empty-state');

  var filtered = filterTasks(tasks);
  var sorted = sortTasks(filtered);

  if (sorted.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    list.innerHTML = sorted.map(renderTask).join('');
  }

  updateCounts();
  updateProgress();
  updateSummary();
}

function updateCounts() {
  var all = tasks.length;
  var today = tasks.filter(function(t) { return t.dueDate === getTodayString(); }).length;
  var high = tasks.filter(function(t) { return t.priority === 'high' || t.priority === 'critical'; }).length;
  var done = tasks.filter(function(t) { return t.completed; }).length;

  document.getElementById('count-all').textContent = all;
  document.getElementById('count-due').textContent = today;   // BUG: should be 'count-today'
  document.getElementById('count-high').textContent = high;
  document.getElementById('count-done').textContent = done;
}

function updateProgress() {
  var total = tasks.length;
  var done = tasks.filter(function(t) { return t.completed; }).length;
  var pct = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById('pct').textContent = pct + '%';

  var circumference = 175.9;
  var offset = circumference - (pct / 100) * circumference;
  document.getElementById('progress-ring').style.strokeDashoffset = offset;
}

function updateSummary() {
  var total = tasks.length;
  var done = tasks.filter(function(t) { return t.completed; }).length;
  var overdue = tasks.filter(function(t) {
    return t.dueDate && t.dueDate < getTodayString() && !t.completed;
  }).length;

  var parts = [total + ' task' + (total !== 1 ? 's' : '')];
  if (done > 0) parts.push(done + ' completed');
  if (overdue > 0) parts.push(overdue + ' overdue');
  document.getElementById('task-summary').textContent = parts.join(' · ');
}

// ─── MODAL / EDIT ────────────────────────────────────────────────────

function openEdit(id) {
  var task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;
  editingId = id;
  document.getElementById('edit-title').value = task.title;
  document.getElementById('edit-due').value = task.dueDate || '';
  document.getElementById('edit-priority').value = task.priority;
  document.getElementById('edit-tags').value = (task.tags || []).join(', ');
  document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
  editingId = null;
}

// ─── EVENT LISTENERS ─────────────────────────────────────────────────

document.getElementById('add-btn').addEventListener('click', function() {
  var title = document.getElementById('task-title').value;
  var due   = document.getElementById('task-due').value;
  var pri   = document.getElementById('task-priority').value;
  var tags  = parseTags(document.getElementById('task-tags').value);
  addTask(title, pri, due, tags);
  document.getElementById('task-title').value = '';
  document.getElementById('task-due').value = '';
  document.getElementById('task-tags').value = '';
  document.getElementById('task-priority').value = 'medium';
});

document.getElementById('task-title').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') document.getElementById('add-btn').click();
});

document.querySelectorAll('.nav-item').forEach(function(item) {
  item.addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
    item.classList.add('active');
    currentFilter = item.dataset.filter;
    render();
  });
});

document.getElementById('priority-filter').addEventListener('change', function() {
  currentPriorityFilter = this.value;
  render();
});

document.getElementById('sort-select').addEventListener('change', function() {
  currentSort = this.value;
  render();
});

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
document.getElementById('modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

document.getElementById('modal-save').addEventListener('click', function() {
  if (!editingId) return;
  updateTask(editingId, {
    title:    document.getElementById('edit-title').value,
    dueDate:  document.getElementById('edit-due').value || null,
    priority: document.getElementById('edit-priority').value,
    tags:     parseTags(document.getElementById('edit-tags').value)
  });
  closeModal();
});

// ─── INIT ────────────────────────────────────────────────────────────

loadTasks();
render();
