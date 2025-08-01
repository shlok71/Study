document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const addGoalForm = document.getElementById('add-goal-form');
    const goalsList = document.getElementById('goals-list');
    const goalDetailView = document.getElementById('goal-detail-view');
    const detailGoalTitle = document.getElementById('detail-goal-title');
    const detailGoalDescription = document.getElementById('detail-goal-description');
    const detailGoalTargetDate = document.getElementById('detail-goal-target-date');
    const subtasksList = document.getElementById('subtasks-list');
    const addSubtaskForm = document.querySelector('.add-subtask-form');
    const newSubtaskTitleInput = document.getElementById('new-subtask-title');
    const addSubtaskBtn = document.getElementById('add-subtask-btn');
    const deleteGoalBtn = document.getElementById('delete-goal-btn');
    const progressRing = document.getElementById('goal-progress-ring');
    const progressText = document.getElementById('goal-progress-text');
    const radius = progressRing.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;

    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = circumference;

    // State
    let goals = JSON.parse(localStorage.getItem('goals') || '[]');
    let selectedGoalId = null;

    // --- Core Functions ---
    const saveGoals = () => localStorage.setItem('goals', JSON.stringify(goals));

    const renderGoalsList = () => {
        goalsList.innerHTML = '';
        goals.forEach(goal => {
            const li = document.createElement('li');
            li.textContent = goal.title;
            li.dataset.id = goal.id;
            if (goal.id === selectedGoalId) {
                li.classList.add('active');
            }
            goalsList.appendChild(li);
        });
    };

    const renderGoalDetails = () => {
        if (selectedGoalId === null) {
            goalDetailView.classList.add('hidden');
            return;
        }

        const goal = goals.find(g => g.id === selectedGoalId);
        if (!goal) {
            selectedGoalId = null;
            goalDetailView.classList.add('hidden');
            return;
        }

        detailGoalTitle.textContent = goal.title;
        detailGoalDescription.textContent = goal.description;
        detailGoalTargetDate.textContent = new Date(goal.targetDate).toLocaleDateString();

        subtasksList.innerHTML = '';
        goal.subtasks.forEach(subtask => {
            const li = document.createElement('li');
            li.classList.toggle('completed', subtask.completed);
            li.innerHTML = `
                <input type="checkbox" data-id="${subtask.id}" ${subtask.completed ? 'checked' : ''}>
                <label>${subtask.title}</label>
            `;
            subtasksList.appendChild(li);
        });

        updateProgress(goal);
        goalDetailView.classList.remove('hidden');
    };

    const updateProgress = (goal) => {
        const completedCount = goal.subtasks.filter(st => st.completed).length;
        const totalCount = goal.subtasks.length;
        const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

        const offset = circumference - (percent / 100) * circumference;
        progressRing.style.strokeDashoffset = offset;
        progressText.textContent = `${Math.round(percent)}%`;
    };

    // --- Event Listeners ---
    addGoalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newGoal = {
            id: Date.now().toString(),
            title: document.getElementById('goal-title').value,
            description: document.getElementById('goal-description').value,
            targetDate: document.getElementById('goal-target-date').value,
            subtasks: []
        };
        goals.push(newGoal);
        saveGoals();
        addGoalForm.reset();
        renderGoalsList();
    });

    goalsList.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            selectedGoalId = e.target.dataset.id;
            renderGoalsList();
            renderGoalDetails();
        }
    });

    addSubtaskBtn.addEventListener('click', () => {
        const title = newSubtaskTitleInput.value.trim();
        if (title && selectedGoalId) {
            const goal = goals.find(g => g.id === selectedGoalId);
            goal.subtasks.push({
                id: Date.now().toString(),
                title: title,
                completed: false
            });
            saveGoals();
            renderGoalDetails();
            newSubtaskTitleInput.value = '';
        }
    });

    subtasksList.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox' && selectedGoalId) {
            const goal = goals.find(g => g.id === selectedGoalId);
            const subtask = goal.subtasks.find(st => st.id === e.target.dataset.id);
            subtask.completed = e.target.checked;

            // Check for goal completion
            const allCompleted = goal.subtasks.every(st => st.completed);
            if (allCompleted && !goal.isCompleted) {
                goal.isCompleted = true; // Prevent re-awarding XP
                GAMIFICATION.addXP(100);
                GAMIFICATION.unlockAchievement('FIRST_GOAL');
                alert(`Congratulations! You've completed the goal: "${goal.title}"`);
            }

            saveGoals();
            renderGoalDetails();
        }
    });

    deleteGoalBtn.addEventListener('click', () => {
        if (selectedGoalId && confirm('Are you sure you want to delete this goal and all its subtasks?')) {
            goals = goals.filter(g => g.id !== selectedGoalId);
            selectedGoalId = null;
            saveGoals();
            renderGoalsList();
            renderGoalDetails();
        }
    });

    // --- Initial Load ---
    renderGoalsList();
});
