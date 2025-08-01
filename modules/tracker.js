document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const tabsNav = document.querySelector('.tabs-nav');
    const tabSlider = document.querySelector('.tab-slider');
    const tabLinks = document.querySelectorAll('.tab-link');
    const analyticsSection = document.querySelector('.analytics-overview-card');
    const heatmapSection = document.querySelector('.heatmap-card');
    const habitsSection = document.querySelector('.habit-tracker-card');
    const weeklyStudyChartCanvas = document.getElementById('weekly-study-chart');
    const taskCompletionChartCanvas = document.getElementById('task-completion-chart');
    const heatmapContainer = document.getElementById('heatmap-container');
    const habitsList = document.getElementById('habits-list');
    const newHabitNameInput = document.getElementById('new-habit-name');
    const addHabitBtn = document.getElementById('add-habit-btn');

    // --- Data Aggregation ---
    const getPomodoroLogs = () => JSON.parse(localStorage.getItem('pomodoroLog') || '[]');
    const getAssignments = () => JSON.parse(localStorage.getItem('assignments') || '[]');
    const getHabits = () => JSON.parse(localStorage.getItem('habits') || '[]');
    const saveHabits = (habits) => localStorage.setItem('habits', JSON.stringify(habits));

    // --- Chart.js Analytics ---
    const renderWeeklyStudyChart = () => {
        const logs = getPomodoroLogs();
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString();
        }).reverse();

        const data = last7Days.map(day => {
            return logs
                .filter(log => new Date(log.date).toLocaleDateString() === day)
                .reduce((sum, log) => sum + log.duration, 0);
        });

        new Chart(weeklyStudyChartCanvas, {
            type: 'bar',
            data: {
                labels: last7Days,
                datasets: [{
                    label: 'Minutes Studied',
                    data: data,
                    backgroundColor: 'rgba(0, 123, 255, 0.5)',
                    borderColor: 'rgba(0, 123, 255, 1)',
                    borderWidth: 1
                }]
            },
            options: { scales: { y: { beginAtZero: true } } }
        });
    };

    const renderTaskCompletionChart = () => {
        const assignments = getAssignments();
        const completed = assignments.filter(a => a.status === 'completed').length;
        const pending = assignments.length - completed;

        new Chart(taskCompletionChartCanvas, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{
                    data: [completed, pending],
                    backgroundColor: ['rgba(40, 167, 69, 0.7)', 'rgba(220, 53, 69, 0.7)'],
                }]
            }
        });
    };

    // --- Heatmap ---
    const renderHeatmap = () => {
        heatmapContainer.innerHTML = ''; // Clear previous
        const logs = getPomodoroLogs();
        const studyData = {};
        logs.forEach(log => {
            const date = new Date(log.date).toISOString().split('T')[0];
            studyData[date] = (studyData[date] || 0) + log.duration;
        });

        const today = new Date();
        const daysInPast = 90; // Show last 90 days
        for (let i = daysInPast; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateString = date.toISOString().split('T')[0];

            const day = document.createElement('div');
            day.classList.add('heatmap-day');
            const intensity = Math.min( (studyData[dateString] || 0) / 120, 1); // Cap at 2 hours for max color
            if (intensity > 0) {
                 day.style.backgroundColor = `rgba(0, 123, 255, ${intensity})`;
            }
            day.title = `${dateString}: ${studyData[dateString] || 0} minutes`;
            heatmapContainer.appendChild(day);
        }
    };

    // --- Habit Tracker ---
    const renderHabits = () => {
        const habits = getHabits();
        habitsList.innerHTML = '';
        habits.forEach((habit, index) => {
            const li = document.createElement('li');
            li.classList.add('habit-item');

            const today = new Date().toISOString().split('T')[0];
            const isCheckedIn = habit.checkIns && habit.checkIns.includes(today);

            li.innerHTML = `
                <span>${habit.name} (Streak: ${habit.streak || 0})</span>
                <div>
                    <button class="button check-in-btn" data-index="${index}" ${isCheckedIn ? 'disabled' : ''}>
                        ${isCheckedIn ? 'Done!' : 'Check In'}
                    </button>
                    <button class="button button-danger delete-habit-btn" data-index="${index}">X</button>
                </div>
            `;
            habitsList.appendChild(li);
        });
    };

    addHabitBtn.addEventListener('click', () => {
        const name = newHabitNameInput.value.trim();
        if (name) {
            const habits = getHabits();
            habits.push({ name, streak: 0, checkIns: [] });
            saveHabits(habits);
            newHabitNameInput.value = '';
            renderHabits();
        }
    });

    habitsList.addEventListener('click', (e) => {
        const index = e.target.dataset.index;
        if (e.target.classList.contains('delete-habit-btn')) {
            let habits = getHabits();
            habits.splice(index, 1);
            saveHabits(habits);
            renderHabits();
        } else if (e.target.classList.contains('check-in-btn')) {
            let habits = getHabits();
            const habit = habits[index];
            const today = new Date().toISOString().split('T')[0];

            // Basic streak logic
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayString = yesterday.toISOString().split('T')[0];

            if(habit.checkIns.includes(yesterdayString)) {
                habit.streak = (habit.streak || 0) + 1;
            } else {
                habit.streak = 1;
            }

            habit.checkIns.push(today);
            saveHabits(habits);
            renderHabits();
        }
    });

    const getGoals = () => JSON.parse(localStorage.getItem('goals') || '[]');

    const renderGoalSuccessChart = () => {
        const goals = getGoals();
        const completed = goals.filter(g => g.isCompleted).length;
        const pending = goals.length - completed;

        new Chart(document.getElementById('goal-success-chart'), {
            type: 'pie',
            data: {
                labels: ['Completed Goals', 'Pending Goals'],
                datasets: [{
                    data: [completed, pending],
                    backgroundColor: ['rgba(0, 123, 255, 0.7)', 'rgba(108, 117, 125, 0.7)'],
                }]
            }
        });
    };

    const renderFocusSessionsChart = () => {
        const logs = getPomodoroLogs();
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString();
        }).reverse();

        const data = last7Days.map(day => {
            return logs.filter(log => new Date(log.date).toLocaleDateString() === day).length;
        });

        new Chart(document.getElementById('focus-sessions-chart'), {
            type: 'line',
            data: {
                labels: last7Days,
                datasets: [{
                    label: 'Pomodoro Sessions',
                    data: data,
                    borderColor: 'rgba(255, 193, 7, 1)',
                    tension: 0.1
                }]
            }
        });
    };

    // --- Sliding Tabs Logic ---
    const switchTab = (tab) => {
        // Hide all sections
        analyticsSection.classList.add('hidden');
        heatmapSection.classList.add('hidden');
        habitsSection.classList.add('hidden');

        // Show the selected one
        if (tab === 'analytics') analyticsSection.classList.remove('hidden');
        if (tab === 'heatmap') heatmapSection.classList.remove('hidden');
        if (tab === 'habits') habitsSection.classList.remove('hidden');

        // Move slider
        const activeLink = document.querySelector(`.tab-link[data-tab="${tab}"]`);
        tabSlider.style.width = `${activeLink.offsetWidth}px`;
        tabSlider.style.transform = `translateX(${activeLink.offsetLeft - tabsNav.offsetLeft}px)`;
    };

    tabsNav.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-link')) {
            document.querySelector('.tab-link.active').classList.remove('active');
            e.target.classList.add('active');
            switchTab(e.target.dataset.tab);
        }
    });


    // --- Initial Load ---
    renderWeeklyStudyChart();
    renderTaskCompletionChart();
    renderGoalSuccessChart();
    renderFocusSessionsChart();
    renderHeatmap();
    renderHabits();

    // Set initial tab state
    switchTab('analytics');
});
