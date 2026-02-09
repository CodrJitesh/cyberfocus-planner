// Constants
const STORAGE_KEY = 'cyberfocus_planner_v1';
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SUBJECT_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e'];

const INITIAL_DATA = {
  subjects: [
    { id: '1', name: 'Advanced Mathematics', color: '#8b5cf6', priority: 'High', goalGrade: 90 },
    { id: '2', name: 'Computer Science', color: '#06b6d4', priority: 'High', goalGrade: 95 },
    { id: '3', name: 'Digital Logic', color: '#ec4899', priority: 'Medium', goalGrade: 85 },
  ],
  tasks: [
    { id: '101', subjectId: '1', title: 'Calculus Problem Set 3', dueDate: new Date(Date.now() + 86400000).toISOString(), completed: false, type: 'Assignment' },
    { id: '102', subjectId: '2', title: 'React Project Alpha', dueDate: new Date(Date.now() + 172800000).toISOString(), completed: false, type: 'Project' },
    { id: '103', subjectId: '3', title: 'Review Logic Gates', dueDate: new Date(Date.now() - 86400000).toISOString(), completed: true, type: 'Study' },
  ],
  schedule: [
    { id: '201', day: 'Monday', startTime: '09:00', durationMinutes: 60, subjectId: '1' },
    { id: '202', day: 'Monday', startTime: '11:00', durationMinutes: 90, subjectId: '2' },
    { id: '203', day: 'Wednesday', startTime: '14:00', durationMinutes: 60, subjectId: '3' },
  ],
  userProfile: { name: 'Student', themeColor: '#6d28d9' }
};

// State
let appData = loadData();
let currentView = 'dashboard';

// Storage Functions
function loadData() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (error) {
    console.error("Failed to load data", error);
  }
  return INITIAL_DATA;
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    console.error("Failed to save data", error);
  }
}

function clearData() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

// Initialize App
function init() {
  initTheme();
  setupNavigation();
  setupMobileMenu();
  updateUserProfile();
  renderView();
}

// Navigation
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const view = item.dataset.view;
      changeView(view);
      
      // Close mobile menu if open
      const mobileMenu = document.getElementById('mobileMenu');
      if (mobileMenu.classList.contains('active')) {
        toggleMobileMenu();
      }
    });
  });
}

function changeView(view) {
  currentView = view;
  
  // Update active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.view === view);
  });
  
  renderView();
}

function setupMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.querySelector('.mobile-nav');
  
  // Clone nav items to mobile menu
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  navItems.forEach(item => {
    const clone = item.cloneNode(true);
    clone.addEventListener('click', () => {
      changeView(clone.dataset.view);
      toggleMobileMenu();
    });
    mobileNav.appendChild(clone);
  });
  
  mobileMenuBtn.addEventListener('click', toggleMobileMenu);
}

function toggleMobileMenu() {
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');
  const closeIcon = document.getElementById('closeIcon');
  
  mobileMenu.classList.toggle('active');
  
  if (mobileMenu.classList.contains('active')) {
    menuIcon.style.display = 'none';
    closeIcon.style.display = 'block';
  } else {
    menuIcon.style.display = 'block';
    closeIcon.style.display = 'none';
  }
}

function updateUserProfile() {
  const userName = document.getElementById('userName');
  const userAvatar = document.getElementById('userAvatar');
  
  userName.textContent = appData.userProfile.name;
  userAvatar.textContent = appData.userProfile.name.charAt(0);
}

// Render Views
function renderView() {
  const container = document.getElementById('viewContainer');
  
  switch (currentView) {
    case 'dashboard':
      renderDashboard(container);
      break;
    case 'subjects':
      renderSubjects(container);
      break;
    case 'schedule':
      renderSchedule(container);
      break;
    case 'tasks':
      renderTasks(container);
      break;
    case 'analytics':
      renderAnalytics(container);
      break;
    case 'settings':
      renderSettings(container);
      break;
  }
}

// Dashboard View
function renderDashboard(container) {
  const todayIndex = (new Date().getDay() + 6) % 7;
  const today = DAYS_OF_WEEK[todayIndex];
  
  const todaysSchedule = appData.schedule
    .filter(s => s.day === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  const now = new Date();
  const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const nextClassSlot = todaysSchedule.find(s => s.startTime > currentTimeStr);
  const nextClassSubject = nextClassSlot ? appData.subjects.find(s => s.id === nextClassSlot.subjectId) : null;
  
  const pendingTasks = appData.tasks.filter(t => !t.completed).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);
  
  const completedCount = appData.tasks.filter(t => t.completed).length;
  const totalTasks = appData.tasks.length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);
  
  // Calculate overdue tasks
  const overdueTasks = appData.tasks.filter(t => !t.completed && new Date(t.dueDate) < new Date()).length;
  
  // Calculate today's tasks
  const todaysTasks = appData.tasks.filter(t => {
    const taskDate = new Date(t.dueDate).toDateString();
    const today = new Date().toDateString();
    return !t.completed && taskDate === today;
  }).length;
  
  // Calculate study time today
  const todayStudyMinutes = todaysSchedule.reduce((acc, slot) => acc + slot.durationMinutes, 0);
  const todayStudyHours = Math.floor(todayStudyMinutes / 60);
  const todayStudyMins = todayStudyMinutes % 60;
  
  const dateStr = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  
  container.innerHTML = `
    <div class="view-content animate-fade-in" style="padding-bottom: 2.5rem;">
      <header style="display: flex; flex-direction: column; justify-content: space-between; align-items: end; border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem; margin-bottom: 2rem;">
        <div style="width: 100%;">
          <h1 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Dashboard</h1>
          <p style="color: var(--cyber-muted); margin-top: 0.25rem; font-size: 0.875rem;">${today}, ${dateStr}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin-top: 1.5rem; width: 100%;">
          <div class="card" style="text-align: center; padding: 1rem;">
            <span style="display: block; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Subjects</span>
            <span style="font-size: 1.75rem; color: white; font-weight: 700; font-family: 'JetBrains Mono', monospace;">${appData.subjects.length}</span>
          </div>
          <div class="card" style="text-align: center; padding: 1rem;">
            <span style="display: block; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Efficiency</span>
            <span style="font-size: 1.75rem; color: ${progress >= 70 ? 'var(--cyber-success)' : progress >= 40 ? 'var(--cyber-warning)' : 'var(--cyber-danger)'}; font-weight: 700; font-family: 'JetBrains Mono', monospace;">${progress}%</span>
          </div>
          <div class="card" style="text-align: center; padding: 1rem;">
            <span style="display: block; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Today</span>
            <span style="font-size: 1.75rem; color: ${todaysTasks > 0 ? 'var(--cyber-warning)' : 'white'}; font-weight: 700; font-family: 'JetBrains Mono', monospace;">${todaysTasks}</span>
          </div>
          <div class="card" style="text-align: center; padding: 1rem;">
            <span style="display: block; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Overdue</span>
            <span style="font-size: 1.75rem; color: ${overdueTasks > 0 ? 'var(--cyber-danger)' : 'var(--cyber-success)'}; font-weight: 700; font-family: 'JetBrains Mono', monospace;">${overdueTasks}</span>
          </div>
          <div class="card" style="text-align: center; padding: 1rem;">
            <span style="display: block; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Study Time</span>
            <span style="font-size: 1.75rem; color: var(--cyber-primary); font-weight: 700; font-family: 'JetBrains Mono', monospace;">${todayStudyHours}h ${todayStudyMins}m</span>
          </div>
        </div>
      </header>

      <section style="margin-bottom: 2rem;">
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; align-items: center; gap: 1.5rem; padding: 1.5rem;">
          <div style="flex: 1; width: 100%;">
            <h2 style="font-size: 0.75rem; font-weight: 700; color: var(--cyber-primary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
              Current Objective
            </h2>
            ${nextClassSubject ? `
              <div>
                <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin-bottom: 0.5rem;">${nextClassSubject.name}</h3>
                <p style="color: var(--cyber-muted); display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  Starts at <span style="color: white; font-family: 'JetBrains Mono', monospace;">${nextClassSlot.startTime}</span>
                  <span style="font-size: 0.75rem; background-color: var(--cyber-black); border: 1px solid var(--cyber-border); padding: 0.125rem 0.5rem; border-radius: 0.25rem; color: var(--cyber-muted);">${nextClassSlot.durationMinutes} min</span>
                </p>
              </div>
            ` : pendingTasks.length > 0 ? `
              <div>
                <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin-bottom: 0.5rem;">${pendingTasks[0].title}</h3>
                <p style="color: var(--cyber-muted); display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-warning);"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  High Priority Task Due <span style="color: white; font-family: 'JetBrains Mono', monospace;">${new Date(pendingTasks[0].dueDate).toLocaleDateString()}</span>
                </p>
              </div>
            ` : `
              <div>
                <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin-bottom: 0.5rem;">All Systems Clear</h3>
                <p style="color: var(--cyber-muted); font-size: 0.875rem;">No immediate scheduled events or priority tasks.</p>
              </div>
            `}
          </div>
          
          <div style="flex-shrink: 0;">
            <button class="btn btn-primary" onclick="changeView('${nextClassSubject ? 'schedule' : 'tasks'}')">
              ${nextClassSubject ? 'View Schedule' : 'Start Task'}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>
        </div>
      </section>

      <div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem; padding-top: 0.5rem;">
        <div style="grid-column: span 1;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; color: white; display: flex; align-items: center; gap: 0.5rem;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              Today's Schedule
            </h3>
          </div>
          
          <div style="position: relative; padding-left: 1rem; border-left: 1px solid var(--cyber-border);">
            ${todaysSchedule.length === 0 ? `
              <div style="padding-left: 1rem; padding-top: 2rem; padding-bottom: 2rem; color: var(--cyber-muted); font-size: 0.875rem; border: 1px dashed var(--cyber-border); border-radius: 0.5rem; background-color: rgba(39, 39, 42, 0.5); text-align: center;">
                No classes scheduled for today.
              </div>
            ` : todaysSchedule.map((slot, index) => {
              const subject = appData.subjects.find(s => s.id === slot.subjectId);
              const isNext = nextClassSlot && slot.id === nextClassSlot.id;
              
              return `
                <div style="position: relative; padding-left: 1.5rem; margin-bottom: ${index < todaysSchedule.length - 1 ? '1rem' : '0'};">
                  <div style="position: absolute; left: -5px; top: 1rem; width: 10px; height: 10px; border-radius: 50%; border: 2px solid ${isNext ? 'var(--cyber-black)' : 'var(--cyber-black)'}; background-color: ${isNext ? 'var(--cyber-primary)' : 'var(--cyber-black)'}; ${isNext ? 'box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.2);' : 'border-color: var(--cyber-muted);'} z-index: 10;"></div>
                  
                  <div class="card" style="padding: 1rem; border-color: ${isNext ? 'rgba(124, 58, 237, 0.5)' : 'var(--cyber-border)'}; ${isNext ? 'box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.5);' : ''}">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.25rem;">
                      <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.875rem; color: var(--cyber-primary);">${slot.startTime}</span>
                      <span style="font-size: 0.75rem; color: var(--cyber-muted);">${slot.durationMinutes} min</span>
                    </div>
                    <h4 style="font-weight: 600; color: white; font-size: 1rem;">${subject?.name || 'Unknown'}</h4>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
          <div class="card" style="padding: 1.25rem;">
            <h3 style="font-size: 0.875rem; font-weight: 600; color: white; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; text-transform: uppercase; letter-spacing: 0.025em;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Upcoming Tasks
            </h3>
            <div>
              ${pendingTasks.map((task, index) => {
                const subject = appData.subjects.find(s => s.id === task.subjectId);
                const dueDate = new Date(task.dueDate);
                const isOverdue = dueDate < new Date();
                const isToday = dueDate.toDateString() === new Date().toDateString();
                
                return `
                  <div style="display: flex; align-items: center; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: ${index < pendingTasks.length - 1 ? '1px solid var(--cyber-border)' : 'none'}; margin-bottom: ${index < pendingTasks.length - 1 ? '0.75rem' : '0'}; cursor: pointer;" onclick="toggleTask('${task.id}')">
                    <div style="width: 16px; height: 16px; border-radius: 0.25rem; border: 1px solid ${task.completed ? 'var(--cyber-success)' : 'var(--cyber-muted)'}; background-color: ${task.completed ? 'var(--cyber-success)' : 'transparent'}; display: flex; align-items: center; justify-content: center; transition: all 0.2s;">
                      ${task.completed ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <p style="font-size: 0.875rem; color: white; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${task.title}</p>
                      <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.125rem;">
                        <p style="font-size: 0.75rem; color: var(--cyber-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${subject?.name || 'Unknown'}</p>
                        ${isOverdue ? '<span style="font-size: 0.625rem; color: var(--cyber-danger); font-weight: 600;">OVERDUE</span>' : isToday ? '<span style="font-size: 0.625rem; color: var(--cyber-warning); font-weight: 600;">TODAY</span>' : ''}
                      </div>
                    </div>
                    <div style="width: 6px; height: 6px; border-radius: 50%; background-color: ${subject?.color || '#333'};"></div>
                  </div>
                `;
              }).join('')}
              ${pendingTasks.length === 0 ? '<p style="font-size: 0.875rem; color: var(--cyber-muted);">No pending tasks.</p>' : ''}
              
              <button onclick="changeView('tasks')" style="width: 100%; margin-top: 1rem; font-size: 0.75rem; font-weight: 500; color: var(--cyber-muted); background: transparent; border: none; cursor: pointer; transition: color 0.2s;" onmouseover="this.style.color='white'" onmouseout="this.style.color='var(--cyber-muted)'">
                View All Tasks
              </button>
            </div>
          </div>

          <div class="card" style="padding: 1.25rem;">
            <h3 style="font-size: 0.875rem; font-weight: 600; color: white; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; text-transform: uppercase; letter-spacing: 0.025em;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              Subject Overview
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              ${appData.subjects.slice(0, 4).map(subject => {
                const taskCount = appData.tasks.filter(t => t.subjectId === subject.id && !t.completed).length;
                return `
                  <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: 0.375rem; background-color: rgba(39, 39, 42, 0.5); cursor: pointer; transition: all 0.2s;" onclick="changeView('subjects')" onmouseover="this.style.backgroundColor='var(--cyber-card)'" onmouseout="this.style.backgroundColor='rgba(39, 39, 42, 0.5)'">
                    <div style="width: 32px; height: 32px; border-radius: 0.375rem; background-color: ${subject.color}; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.875rem;">
                      ${subject.name.charAt(0)}
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <p style="font-size: 0.875rem; color: white; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${subject.name}</p>
                      <p style="font-size: 0.75rem; color: var(--cyber-muted);">${taskCount} pending task${taskCount !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                `;
              }).join('')}
              ${appData.subjects.length === 0 ? '<p style="font-size: 0.875rem; color: var(--cyber-muted);">No subjects yet.</p>' : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function toggleTask(taskId) {
  appData.tasks = appData.tasks.map(t => 
    t.id === taskId ? { ...t, completed: !t.completed } : t
  );
  saveData();
  renderView();
}

// Subjects View
function renderSubjects(container) {
  container.innerHTML = `
    <div class="view-content">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <div>
          <h2 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Subjects</h2>
          <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-top: 0.25rem;">Manage your course portfolio and goals.</p>
        </div>
        <button class="btn btn-primary" onclick="showAddSubjectModal()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          New Subject
        </button>
      </div>

      <div id="subjectFormContainer"></div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem;">
        ${appData.subjects.map(subject => {
          const taskCount = appData.tasks.filter(t => t.subjectId === subject.id).length;
          const scheduleCount = appData.schedule.filter(s => s.subjectId === subject.id).length;
          
          // Jira-style priority arrows
          const priorityIcons = {
            High: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: var(--cyber-danger);"><polyline points="18 15 12 9 6 15"></polyline></svg>',
            Medium: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: var(--cyber-warning);"><polyline points="18 15 12 9 6 15"></polyline><polyline points="18 20 12 14 6 20"></polyline></svg>',
            Low: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: var(--cyber-success);"><polyline points="6 9 12 15 18 9"></polyline></svg>'
          };
          
          return `
            <div class="card hover-effect" style="position: relative;">
              <div style="position: absolute; top: 1rem; right: 1rem; display: flex; gap: 0.5rem; opacity: 0; transition: opacity 0.2s;" class="subject-actions">
                <button onclick="editSubject('${subject.id}')" style="padding: 0.375rem; color: var(--cyber-muted); background: transparent; border: none; cursor: pointer; border-radius: 0.25rem;" onmouseover="this.style.color='white'; this.style.backgroundColor='var(--cyber-black)'" onmouseout="this.style.color='var(--cyber-muted)'; this.style.backgroundColor='transparent'">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button onclick="deleteSubject('${subject.id}')" style="padding: 0.375rem; color: var(--cyber-muted); background: transparent; border: none; cursor: pointer; border-radius: 0.25rem;" onmouseover="this.style.color='var(--cyber-danger)'; this.style.backgroundColor='var(--cyber-black)'" onmouseout="this.style.color='var(--cyber-muted)'; this.style.backgroundColor='transparent'">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>

              <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <div style="width: 40px; height: 40px; border-radius: 0.5rem; display: flex; align-items: center; justify-content: center; font-size: 1.125rem; font-weight: 700; color: white; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.5); background-color: ${subject.color};">
                  ${subject.name.charAt(0)}
                </div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <h3 style="font-weight: 600; font-size: 1rem; color: white; line-height: 1.25;">${subject.name}</h3>
                    <div class="priority-indicator" title="${subject.priority} Priority" style="display: flex; align-items: center; cursor: help;">
                      ${priorityIcons[subject.priority]}
                    </div>
                  </div>
                </div>
              </div>

              <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(63, 63, 70, 0.5);">
                <div style="display: flex; justify-content: space-between; font-size: 0.875rem; margin-bottom: 0.75rem;">
                  <span style="color: var(--cyber-muted);">Goal</span>
                  <span style="font-family: 'JetBrains Mono', monospace; color: white;">${subject.goalGrade}%</span>
                </div>
                <div style="width: 100%; background-color: var(--cyber-black); height: 6px; border-radius: 9999px; overflow: hidden;">
                  <div style="height: 100%; background-color: rgba(161, 161, 170, 0.2); width: 100%;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--cyber-muted); margin-top: 0.25rem;">
                  <span>${taskCount} Tasks</span>
                  <span>${scheduleCount} Classes</span>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
    
    <style>
      .card:hover .subject-actions {
        opacity: 1;
      }
    </style>
  `;
}

let editingSubjectId = null;

function showAddSubjectModal() {
  editingSubjectId = null;
  showSubjectForm({
    name: '',
    color: SUBJECT_COLORS[0],
    priority: 'Medium',
    goalGrade: 80
  });
}

function editSubject(id) {
  const subject = appData.subjects.find(s => s.id === id);
  if (subject) {
    editingSubjectId = id;
    showSubjectForm(subject);
  }
}

function showSubjectForm(data) {
  const container = document.getElementById('subjectFormContainer');
  container.innerHTML = `
    <div class="card" style="border: 1px solid var(--cyber-border); background-color: rgba(39, 39, 42, 0.5); margin-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; color: white;">${editingSubjectId ? 'Edit Subject' : 'Create New Subject'}</h3>
        <button onclick="hideSubjectForm()" style="color: var(--cyber-muted); background: transparent; border: none; cursor: pointer;" onmouseover="this.style.color='white'" onmouseout="this.style.color='var(--cyber-muted)'">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
        <div>
          <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.5rem;">Subject Name</label>
          <input id="subjectName" type="text" class="input" value="${data.name}" placeholder="e.g. Advanced Calculus" />
        </div>

        <div>
          <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.5rem;">Target Grade (%)</label>
          <input id="subjectGrade" type="number" class="input" value="${data.goalGrade}" />
        </div>

        <div>
          <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.5rem;">Priority Level</label>
          <select id="subjectPriority" class="select">
            <option value="High" ${data.priority === 'High' ? 'selected' : ''}>High</option>
            <option value="Medium" ${data.priority === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Low" ${data.priority === 'Low' ? 'selected' : ''}>Low</option>
          </select>
        </div>

        <div>
          <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.5rem;">Color Marker</label>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
            ${SUBJECT_COLORS.map(c => `
              <button 
                class="color-btn" 
                data-color="${c}"
                onclick="selectColor('${c}')"
                style="width: 24px; height: 24px; border-radius: 50%; background-color: ${c}; border: 2px solid transparent; cursor: pointer; transition: all 0.2s; ${data.color === c ? 'box-shadow: 0 0 0 2px white, 0 0 0 4px var(--cyber-card);' : 'opacity: 0.7;'}"
                onmouseover="if(this.dataset.color !== '${data.color}') { this.style.opacity='1'; this.style.transform='scale(1.1)'; }"
                onmouseout="if(this.dataset.color !== '${data.color}') { this.style.opacity='0.7'; this.style.transform='scale(1)'; }"
              ></button>
            `).join('')}
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid rgba(63, 63, 70, 0.5);">
        <button class="btn btn-ghost" onclick="hideSubjectForm()">Cancel</button>
        <button class="btn btn-primary" onclick="saveSubject()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
          ${editingSubjectId ? 'Save Changes' : 'Create Subject'}
        </button>
      </div>
    </div>
  `;
  
  selectedColor = data.color;
}

let selectedColor = SUBJECT_COLORS[0];

function selectColor(color) {
  selectedColor = color;
  document.querySelectorAll('.color-btn').forEach(btn => {
    if (btn.dataset.color === color) {
      btn.style.boxShadow = '0 0 0 2px white, 0 0 0 4px var(--cyber-card)';
      btn.style.opacity = '1';
    } else {
      btn.style.boxShadow = 'none';
      btn.style.opacity = '0.7';
    }
  });
}

function hideSubjectForm() {
  document.getElementById('subjectFormContainer').innerHTML = '';
  editingSubjectId = null;
}

function saveSubject() {
  const name = document.getElementById('subjectName').value.trim();
  const goalGrade = parseInt(document.getElementById('subjectGrade').value);
  const priority = document.getElementById('subjectPriority').value;
  
  if (!name) {
    alert('Please enter a subject name');
    return;
  }
  
  if (editingSubjectId) {
    appData.subjects = appData.subjects.map(s => 
      s.id === editingSubjectId 
        ? { ...s, name, color: selectedColor, priority, goalGrade }
        : s
    );
  } else {
    appData.subjects.push({
      id: Date.now().toString(),
      name,
      color: selectedColor,
      priority,
      goalGrade
    });
  }
  
  saveData();
  renderView();
}

function deleteSubject(id) {
  if (confirm('Delete this subject? Associated tasks and schedules will remain but may lose context.')) {
    appData.subjects = appData.subjects.filter(s => s.id !== id);
    saveData();
    renderView();
  }
}

// Schedule View
function renderSchedule(container) {
  container.innerHTML = `
    <div class="view-content" style="height: 100%; display: flex; flex-direction: column;">
      <div style="margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: end; border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem;">
        <div>
          <h2 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Weekly Planner</h2>
          <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-top: 0.25rem;">Organize your weekly academic schedule. Drag to reorder.</p>
        </div>
      </div>

      <div id="scheduleModal"></div>

      <div style="flex: 1; overflow-x: auto; padding-bottom: 1rem;">
        <div style="min-width: 1000px; display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; background-color: var(--cyber-border); border-radius: 0.5rem; overflow: hidden; border: 1px solid var(--cyber-border);">
          ${DAYS_OF_WEEK.map(day => {
            const daySchedule = appData.schedule
              .filter(s => s.day === day)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            
            return `
              <div class="schedule-day" data-day="${day}" style="display: flex; flex-direction: column; background-color: var(--cyber-black); height: 100%;">
                <div style="text-align: center; padding: 0.75rem; background-color: var(--cyber-card); border-bottom: 1px solid var(--cyber-border); color: var(--cyber-text); font-weight: 500; font-size: 0.875rem;">
                  ${day.substring(0, 3)}
                </div>
                <div class="schedule-drop-zone" data-day="${day}" style="display: flex; flex-direction: column; gap: 0.5rem; padding: 0.5rem; position: relative; min-height: 500px;">
                  <button 
                    onclick="openScheduleModal('${day}')"
                    class="schedule-add-btn"
                    style="width: 100%; padding: 0.5rem; border: 1px dashed var(--cyber-primary); border-radius: 0.25rem; color: var(--cyber-primary); background: rgba(124, 58, 237, 0.1); cursor: pointer; font-size: 0.75rem; display: flex; align-items: center; justify-content: center; gap: 0.25rem; transition: all 0.2s; margin-bottom: 0.25rem; font-weight: 500;"
                    onmouseover="this.style.backgroundColor='rgba(124, 58, 237, 0.2)'; this.style.borderWidth='2px'"
                    onmouseout="this.style.backgroundColor='rgba(124, 58, 237, 0.1)'; this.style.borderWidth='1px'"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Add Session
                  </button>
                  
                  ${daySchedule.map(slot => {
                    const subject = appData.subjects.find(s => s.id === slot.subjectId);
                    return `
                      <div 
                        class="schedule-item"
                        draggable="true"
                        data-slot-id="${slot.id}"
                        data-day="${day}"
                        ondragstart="handleDragStart(event)"
                        ondragend="handleDragEnd(event)"
                        onclick="openScheduleModal('${day}', '${slot.id}')"
                        style="padding: 0.75rem; border-radius: 0.375rem; border-left: 3px solid ${subject?.color || '#555'}; cursor: move; background-color: var(--cyber-card); transition: all 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.1);"
                        onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 6px rgba(0,0,0,0.2)'"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 1px 2px rgba(0,0,0,0.1)'"
                      >
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                          <div style="font-weight: 600; font-size: 0.8rem; color: white; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">${subject?.name || 'Unknown'}</div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.7rem; color: var(--cyber-muted); font-family: 'JetBrains Mono', monospace;">
                          <span>${slot.startTime}</span>
                          <span style="background-color: rgba(124, 58, 237, 0.2); padding: 0.125rem 0.375rem; border-radius: 0.25rem; color: var(--cyber-primary);">${slot.durationMinutes}m</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
  
  // Setup drag and drop
  setupDragAndDrop();
}

let scheduleModalData = null;

function openScheduleModal(day, slotId = null) {
  const slot = slotId ? appData.schedule.find(s => s.id === slotId) : null;
  
  scheduleModalData = {
    day,
    slotId,
    subjectId: slot?.subjectId || (appData.subjects[0]?.id || ''),
    startTime: slot?.startTime || '09:00',
    duration: slot?.durationMinutes || 60
  };
  
  const modalContainer = document.getElementById('scheduleModal');
  modalContainer.innerHTML = `
    <div class="modal-overlay" onclick="if(event.target === this) closeScheduleModal()">
      <div class="modal-content">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <h3 style="font-size: 1.125rem; font-weight: 700; color: white;">
            ${slot ? 'Edit Session' : `Add to ${day}`}
          </h3>
          <button onclick="closeScheduleModal()" style="color: var(--cyber-muted); background: transparent; border: none; cursor: pointer;" onmouseover="this.style.color='white'" onmouseout="this.style.color='var(--cyber-muted)'">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div style="margin-bottom: 1rem;">
          <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.25rem;">Subject</label>
          <select id="scheduleSubject" class="select">
            ${appData.subjects.map(s => `
              <option value="${s.id}" ${s.id === scheduleModalData.subjectId ? 'selected' : ''}>${s.name}</option>
            `).join('')}
          </select>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
          <div>
            <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.25rem;">Start Time</label>
            <input id="scheduleTime" type="time" class="input" value="${scheduleModalData.startTime}" />
          </div>
          <div>
            <label style="font-size: 0.875rem; font-weight: 500; color: var(--cyber-muted); display: block; margin-bottom: 0.25rem;">Duration (min)</label>
            <input id="scheduleDuration" type="number" step="15" class="input" value="${scheduleModalData.duration}" />
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid rgba(63, 63, 70, 0.5);">
          ${slot ? `
            <button class="btn btn-danger" onclick="deleteScheduleSlot()">Delete</button>
          ` : '<div></div>'}
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-ghost" onclick="closeScheduleModal()">Cancel</button>
            <button class="btn btn-primary" onclick="saveScheduleSlot()">Save</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function closeScheduleModal() {
  document.getElementById('scheduleModal').innerHTML = '';
  scheduleModalData = null;
}

function saveScheduleSlot() {
  const subjectId = document.getElementById('scheduleSubject').value;
  const startTime = document.getElementById('scheduleTime').value;
  const duration = parseInt(document.getElementById('scheduleDuration').value);
  
  if (scheduleModalData.slotId) {
    appData.schedule = appData.schedule.map(s => 
      s.id === scheduleModalData.slotId
        ? { ...s, subjectId, startTime, durationMinutes: duration }
        : s
    );
  } else {
    appData.schedule.push({
      id: Date.now().toString(),
      day: scheduleModalData.day,
      subjectId,
      startTime,
      durationMinutes: duration
    });
  }
  
  saveData();
  closeScheduleModal();
  renderView();
}

function deleteScheduleSlot() {
  if (scheduleModalData.slotId) {
    appData.schedule = appData.schedule.filter(s => s.id !== scheduleModalData.slotId);
    saveData();
    closeScheduleModal();
    renderView();
  }
}

// Tasks View
function renderTasks(container) {
  const filter = window.taskFilter || 'All';
  
  const filteredTasks = appData.tasks
    .filter(t => {
      if (filter === 'Pending') return !t.completed;
      if (filter === 'Completed') return t.completed;
      return true;
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  
  container.innerHTML = `
    <div class="view-content" style="max-width: 64rem; margin: 0 auto;">
      <div style="display: flex; flex-direction: column; justify-content: space-between; align-items: end; gap: 1rem; border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <div style="width: 100%;">
          <h2 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Tasks</h2>
          <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-top: 0.25rem;">Assignments, projects, and deadlines.</p>
        </div>
        
        <div style="display: flex; background-color: var(--cyber-card); border-radius: 0.375rem; padding: 0.25rem; border: 1px solid var(--cyber-border);">
          ${['All', 'Pending', 'Completed'].map(f => `
            <button
              onclick="setTaskFilter('${f}')"
              style="padding: 0.375rem 1rem; border-radius: 0.375rem; font-size: 0.75rem; font-weight: 500; transition: all 0.2s; ${filter === f ? 'background-color: var(--cyber-black); color: white; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.5); border: 1px solid var(--cyber-border);' : 'color: var(--cyber-muted); background: transparent; border: 1px solid transparent;'} cursor: pointer;"
              onmouseover="if('${f}' !== '${filter}') this.style.color='white'"
              onmouseout="if('${f}' !== '${filter}') this.style.color='var(--cyber-muted)'"
            >
              ${f}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="card" style="padding: 0.5rem 1rem; background-color: var(--cyber-card); border: 1px solid var(--cyber-border); margin-bottom: 1.5rem;">
        <form onsubmit="addTask(event)" style="display: flex; gap: 1rem; align-items: center;">
          <input 
            id="newTaskTitle"
            type="text" 
            class="input" 
            placeholder="Add a new task..."
            style="flex: 1; background: transparent; border: 0; box-shadow: none; padding-left: 0; font-size: 1rem;"
          />
          <button type="submit" class="btn btn-primary" style="height: 32px; padding: 0.25rem 0.75rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Add
          </button>
        </form>
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        ${filteredTasks.map(task => {
          const subject = appData.subjects.find(s => s.id === task.subjectId);
          return `
            <div 
              style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; border-radius: 0.5rem; border: 1px solid ${task.completed ? 'transparent' : 'var(--cyber-border)'}; transition: all 0.2s; ${task.completed ? 'background-color: rgba(9, 9, 11, 0.5); opacity: 0.6;' : 'background-color: var(--cyber-card);'}"
              onmouseover="if(!${task.completed}) this.style.borderColor='rgba(161, 161, 170, 0.5)'"
              onmouseout="if(!${task.completed}) this.style.borderColor='var(--cyber-border)'"
            >
              <div style="display: flex; align-items: center; gap: 1rem; flex: 1;">
                <button 
                  onclick="toggleTask('${task.id}')"
                  style="transition: color 0.2s; ${task.completed ? 'color: var(--cyber-success);' : 'color: var(--cyber-muted);'} background: transparent; border: none; cursor: pointer; padding: 0;"
                  onmouseover="if(!${task.completed}) this.style.color='var(--cyber-text)'"
                  onmouseout="if(!${task.completed}) this.style.color='var(--cyber-muted)'"
                >
                  ${task.completed ? 
                    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' :
                    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle></svg>'
                  }
                </button>
                
                <div style="flex: 1;">
                  <h4 style="font-weight: 500; font-size: 1rem; ${task.completed ? 'text-decoration: line-through; color: var(--cyber-muted);' : 'color: white;'}">
                    ${task.title}
                  </h4>
                  <div style="display: flex; align-items: center; gap: 0.75rem; margin-top: 0.25rem; font-size: 0.75rem;">
                    <span style="padding: 0.125rem 0.375rem; border-radius: 0.25rem; background-color: var(--cyber-black); border: 1px solid var(--cyber-border); color: var(--cyber-muted);">${task.type}</span>
                    <span style="display: flex; align-items: center; gap: 0.25rem; color: var(--cyber-muted);">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                      ${new Date(task.dueDate).toLocaleDateString()}
                    </span>
                    ${subject ? `
                      <span style="font-weight: 600; color: ${subject.color};">${subject.name}</span>
                    ` : ''}
                  </div>
                </div>
              </div>

              <button 
                onclick="deleteTask('${task.id}')"
                style="padding: 0.5rem; color: var(--cyber-muted); background: transparent; border: none; cursor: pointer; opacity: 0; transition: all 0.2s;"
                class="task-delete-btn"
                onmouseover="this.style.color='var(--cyber-danger)'; this.style.opacity='1'"
                onmouseout="this.style.color='var(--cyber-muted)'"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          `;
        }).join('')}
        
        ${filteredTasks.length === 0 ? `
          <div style="text-align: center; padding: 3rem; color: var(--cyber-muted); border: 1px dashed var(--cyber-border); border-radius: 0.5rem; background-color: rgba(39, 39, 42, 0.3);">
            No tasks found.
          </div>
        ` : ''}
      </div>
    </div>
    
    <style>
      div:hover .task-delete-btn {
        opacity: 1;
      }
    </style>
  `;
}

function setTaskFilter(filter) {
  window.taskFilter = filter;
  renderView();
}

function addTask(event) {
  event.preventDefault();
  const title = document.getElementById('newTaskTitle').value.trim();
  
  if (!title) return;
  
  appData.tasks.push({
    id: Date.now().toString(),
    title,
    subjectId: appData.subjects[0]?.id || '',
    dueDate: new Date().toISOString(),
    completed: false,
    type: 'Assignment'
  });
  
  saveData();
  renderView();
}

function deleteTask(id) {
  appData.tasks = appData.tasks.filter(t => t.id !== id);
  saveData();
  renderView();
}

// Analytics View
function renderAnalytics(container) {
  const tasksPerSubject = appData.subjects.map(s => ({
    name: s.name,
    completed: appData.tasks.filter(t => t.subjectId === s.id && t.completed).length,
    pending: appData.tasks.filter(t => t.subjectId === s.id && !t.completed).length,
  }));

  const hoursPerSubject = appData.subjects.map(s => {
    const totalMinutes = appData.schedule
      .filter(slot => slot.subjectId === s.id)
      .reduce((acc, curr) => acc + curr.durationMinutes, 0);
    return {
      name: s.name,
      hours: Math.round((totalMinutes / 60) * 10) / 10
    };
  });

  const totalHours = Math.round(hoursPerSubject.reduce((acc, curr) => acc + curr.hours, 0));
  const completedTasks = appData.tasks.filter(t => t.completed).length;

  container.innerHTML = `
    <div class="view-content">
      <div style="border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <h2 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Analytics</h2>
        <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-top: 0.25rem;">Review your performance and study habits.</p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="card" style="height: 400px;">
          <h3 style="font-size: 0.875rem; font-weight: 600; color: white; margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 0.025em;">Task Completion</h3>
          <div style="height: calc(100% - 40px);">
            ${renderBarChart(tasksPerSubject)}
          </div>
        </div>

        <div class="card" style="height: 400px;">
          <h3 style="font-size: 0.875rem; font-weight: 600; color: white; margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 0.025em;">Weekly Study Allocation (Hours)</h3>
          <div style="height: calc(100% - 40px);">
            ${renderStudyChart(hoursPerSubject)}
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
        <div class="card" style="text-align: center; padding: 1.5rem;">
          <h4 style="color: var(--cyber-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 500;">Total Subjects</h4>
          <p style="font-size: 2.25rem; font-weight: 700; color: white; margin-top: 0.5rem; font-family: 'JetBrains Mono', monospace;">${appData.subjects.length}</p>
        </div>
        <div class="card" style="text-align: center; padding: 1.5rem;">
          <h4 style="color: var(--cyber-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 500;">Tasks Cleared</h4>
          <p style="font-size: 2.25rem; font-weight: 700; color: var(--cyber-success); margin-top: 0.5rem; font-family: 'JetBrains Mono', monospace;">${completedTasks}</p>
        </div>
        <div class="card" style="text-align: center; padding: 1.5rem;">
          <h4 style="color: var(--cyber-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 500;">Study Load</h4>
          <p style="font-size: 2.25rem; font-weight: 700; color: var(--cyber-primary); margin-top: 0.5rem; font-family: 'JetBrains Mono', monospace;">${totalHours} <span style="font-size: 0.875rem; color: var(--cyber-muted);">hrs/wk</span></p>
        </div>
      </div>
    </div>
  `;
}

function renderBarChart(data) {
  const maxValue = Math.max(...data.map(d => d.completed + d.pending), 1);
  
  return `
    <div style="display: flex; flex-direction: column; height: 100%; justify-content: space-around; padding: 1rem 0;">
      ${data.map(item => {
        const completedWidth = (item.completed / maxValue) * 100;
        const pendingWidth = (item.pending / maxValue) * 100;
        
        return `
          <div style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
              <span style="font-size: 0.75rem; color: var(--cyber-text); font-weight: 500;">${item.name}</span>
              <span style="font-size: 0.75rem; color: var(--cyber-muted);">${item.completed + item.pending}</span>
            </div>
            <div style="display: flex; height: 20px; background-color: var(--cyber-black); border-radius: 0.25rem; overflow: hidden;">
              <div style="width: ${completedWidth}%; background-color: var(--cyber-success); transition: width 0.3s;"></div>
              <div style="width: ${pendingWidth}%; background-color: var(--cyber-card); transition: width 0.3s;"></div>
            </div>
          </div>
        `;
      }).join('')}
      <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1rem; font-size: 0.75rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div style="width: 12px; height: 12px; background-color: var(--cyber-success); border-radius: 0.125rem;"></div>
          <span style="color: var(--cyber-muted);">Completed</span>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div style="width: 12px; height: 12px; background-color: var(--cyber-card); border-radius: 0.125rem;"></div>
          <span style="color: var(--cyber-muted);">Pending</span>
        </div>
      </div>
    </div>
  `;
}

function renderStudyChart(data) {
  const maxHours = Math.max(...data.map(d => d.hours), 1);
  
  return `
    <div style="display: flex; align-items: flex-end; justify-content: space-around; height: 100%; padding: 1rem 0.5rem;">
      ${data.map(item => {
        const height = (item.hours / maxHours) * 100;
        
        return `
          <div style="display: flex; flex-direction: column; align-items: center; flex: 1; max-width: 80px;">
            <div style="width: 100%; display: flex; flex-direction: column; justify-content: flex-end; height: 250px;">
              <div style="width: 100%; height: ${height}%; background-color: var(--cyber-primary); border-radius: 0.25rem 0.25rem 0 0; transition: height 0.3s; min-height: 4px;"></div>
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.625rem; color: var(--cyber-text); text-align: center; word-break: break-word; line-height: 1.2;">${item.name}</div>
            <div style="margin-top: 0.25rem; font-size: 0.75rem; color: var(--cyber-muted); font-family: 'JetBrains Mono', monospace;">${item.hours}h</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// Settings View
function renderSettings(container) {
  const isDarkMode = document.documentElement.classList.contains('dark') || !document.documentElement.classList.contains('light');
  
  container.innerHTML = `
    <div class="view-content" style="max-width: 42rem; margin: 0 auto;">
      <div style="border-bottom: 1px solid var(--cyber-border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <h2 style="font-size: 1.875rem; font-weight: 700; color: white; letter-spacing: -0.025em;">Settings</h2>
        <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-top: 0.25rem;">Manage data persistence and preferences.</p>
      </div>

      <div class="card" style="background-color: var(--cyber-card); border: 1px solid var(--cyber-border); margin-bottom: 1.5rem;">
        <h3 style="font-size: 1rem; font-weight: 600; color: white; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          Profile
        </h3>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background-color: var(--cyber-primary); display: flex; align-items: center; justify-content: center; font-size: 1.125rem; font-weight: 700; color: white; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.5);">
            ${appData.userProfile.name.charAt(0)}
          </div>
          <div>
            <p style="color: white; font-weight: 500;">${appData.userProfile.name}</p>
            <p style="color: var(--cyber-muted); font-size: 0.75rem;">Standard Account</p>
          </div>
        </div>
      </div>

      <div class="card" style="background-color: var(--cyber-card); border: 1px solid var(--cyber-border); margin-bottom: 1.5rem;">
        <h3 style="font-size: 1rem; font-weight: 600; color: white; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--cyber-muted);"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
          Appearance
        </h3>
        <p style="color: var(--cyber-muted); font-size: 0.875rem; margin-bottom: 1rem;">Choose your preferred theme.</p>
        
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; background-color: rgba(39, 39, 42, 0.5); border-radius: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #09090b 50%, #ffffff 50%); border: 1px solid var(--cyber-border);"></div>
            <div>
              <p style="color: white; font-weight: 500; font-size: 0.875rem;">${isDarkMode ? 'Dark Mode' : 'Light Mode'}</p>
              <p style="color: var(--cyber-muted); font-size: 0.75rem;">Current theme</p>
            </div>
          </div>
          
          <label class="theme-toggle" style="position: relative; display: inline-block; width: 52px; height: 28px; cursor: pointer;">
            <input type="checkbox" ${isDarkMode ? 'checked' : ''} onchange="toggleTheme()" style="opacity: 0; width: 0; height: 0;">
            <span style="position: absolute; inset: 0; background-color: ${isDarkMode ? 'var(--cyber-primary)' : '#a1a1aa'}; border-radius: 28px; transition: 0.3s;"></span>
            <span style="position: absolute; height: 20px; width: 20px; left: 4px; bottom: 4px; background-color: white; border-radius: 50%; transition: 0.3s; transform: ${isDarkMode ? 'translateX(24px)' : 'translateX(0)'};"></span>
          </label>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
        <div class="card hover-effect" style="border: 1px solid var(--cyber-border); transition: all 0.2s; cursor: pointer;" onclick="exportData()">
          <div style="display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.5rem; padding: 0.5rem;">
            <div style="padding: 0.75rem; border-radius: 50%; background-color: var(--cyber-black); color: var(--cyber-text);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            </div>
            <div>
              <h4 style="font-weight: 500; color: white; font-size: 0.875rem;">Export Data</h4>
              <p style="font-size: 0.75rem; color: var(--cyber-muted); margin-top: 0.25rem;">Download JSON backup.</p>
            </div>
          </div>
        </div>

        <div class="card hover-effect" style="border: 1px solid rgba(220, 38, 38, 0.3); transition: all 0.2s; cursor: pointer;" onclick="resetApp()" onmouseover="this.style.backgroundColor='rgba(220, 38, 38, 0.05)'" onmouseout="this.style.backgroundColor=''">
          <div style="display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.5rem; padding: 0.5rem;">
            <div style="padding: 0.75rem; border-radius: 50%; background-color: rgba(220, 38, 38, 0.1); color: var(--cyber-danger);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--cyber-danger); font-size: 0.875rem;">Reset Application</h4>
              <p style="font-size: 0.75rem; color: var(--cyber-muted); margin-top: 0.25rem;">Clear all local data.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function exportData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appData, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "cyberfocus_data.json");
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

function resetApp() {
  if (confirm("WARNING: This will wipe all your data permanently. Are you sure?")) {
    clearData();
  }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

// Theme Toggle Function
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark') || !html.classList.contains('light');
  
  if (isDark) {
    html.classList.remove('dark');
    html.classList.add('light');
    localStorage.setItem('theme', 'light');
  } else {
    html.classList.remove('light');
    html.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }
  
  // Update CSS variables for light mode
  updateThemeColors();
  
  // Re-render current view to update UI
  renderView();
}

function updateThemeColors() {
  const html = document.documentElement;
  const isLight = html.classList.contains('light');
  
  if (isLight) {
    html.style.setProperty('--cyber-black', '#ffffff');
    html.style.setProperty('--cyber-dark', '#f4f4f5');
    html.style.setProperty('--cyber-card', '#e4e4e7');
    html.style.setProperty('--cyber-border', '#d4d4d8');
    html.style.setProperty('--cyber-text', '#18181b');
    html.style.setProperty('--cyber-muted', '#71717a');
    document.body.style.backgroundColor = '#ffffff';
  } else {
    html.style.setProperty('--cyber-black', '#09090b');
    html.style.setProperty('--cyber-dark', '#18181b');
    html.style.setProperty('--cyber-card', '#27272a');
    html.style.setProperty('--cyber-border', '#3f3f46');
    html.style.setProperty('--cyber-text', '#f4f4f5');
    html.style.setProperty('--cyber-muted', '#a1a1aa');
    document.body.style.backgroundColor = '#09090b';
  }
}

// Initialize theme on load
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const html = document.documentElement;
  
  if (savedTheme === 'light') {
    html.classList.add('light');
    html.classList.remove('dark');
  } else {
    html.classList.add('dark');
    html.classList.remove('light');
  }
  
  updateThemeColors();
}

// Drag and Drop for Schedule
let draggedSlotId = null;
let draggedFromDay = null;

function setupDragAndDrop() {
  const dropZones = document.querySelectorAll('.schedule-drop-zone');
  
  dropZones.forEach(zone => {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('drop', handleDrop);
    zone.addEventListener('dragleave', handleDragLeave);
    zone.addEventListener('dragenter', handleDragEnter);
  });
}

function handleDragStart(event) {
  const item = event.target.closest('.schedule-item');
  if (!item) return;
  
  draggedSlotId = item.dataset.slotId;
  draggedFromDay = item.dataset.day;
  
  item.style.opacity = '0.4';
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/html', item.innerHTML);
}

function handleDragEnd(event) {
  const item = event.target.closest('.schedule-item');
  if (item) {
    item.style.opacity = '1';
  }
  
  // Remove all drag-over styles
  document.querySelectorAll('.schedule-drop-zone').forEach(zone => {
    zone.style.backgroundColor = '';
    zone.style.borderColor = '';
  });
}

function handleDragOver(event) {
  if (event.preventDefault) {
    event.preventDefault();
  }
  event.dataTransfer.dropEffect = 'move';
  return false;
}

function handleDragEnter(event) {
  const zone = event.target.closest('.schedule-drop-zone');
  if (zone && draggedSlotId) {
    zone.style.backgroundColor = 'rgba(124, 58, 237, 0.1)';
  }
}

function handleDragLeave(event) {
  const zone = event.target.closest('.schedule-drop-zone');
  if (zone && event.target === zone) {
    zone.style.backgroundColor = '';
  }
}

function handleDrop(event) {
  if (event.stopPropagation) {
    event.stopPropagation();
  }
  
  event.preventDefault();
  
  const zone = event.target.closest('.schedule-drop-zone');
  if (!zone || !draggedSlotId) return;
  
  const targetDay = zone.dataset.day;
  
  // Update the schedule item's day
  appData.schedule = appData.schedule.map(slot => {
    if (slot.id === draggedSlotId) {
      return { ...slot, day: targetDay };
    }
    return slot;
  });
  
  saveData();
  renderView();
  
  // Reset
  draggedSlotId = null;
  draggedFromDay = null;
  
  return false;
}
