document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('add-assignment-form');
    const toggleFormBtn = document.getElementById('toggle-form-btn');
    const assignmentsList = document.getElementById('assignments-list');
    const assignmentIdInput = document.getElementById('assignment-id');
    const assignmentSubjectInput = document.getElementById('assignment-subject');
    const assignmentTaskInput = document.getElementById('assignment-task');
    const assignmentDeadlineInput = document.getElementById('assignment-deadline');
    const assignmentPriorityInput = document.getElementById('assignment-priority');
    const assignmentStatusInput = document.getElementById('assignment-status');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const filterStatusSelect = document.getElementById('filter-status');
    const sortBySelect = document.getElementById('sort-by');

    // State
    let assignments = JSON.parse(localStorage.getItem('assignments') || '[]');

    // --- Core Functions ---
    const saveAssignments = () => localStorage.setItem('assignments', JSON.stringify(assignments));

    const renderAssignments = () => {
        // Filtering
        const filterValue = filterStatusSelect.value;
        let filteredAssignments = assignments;
        if (filterValue !== 'all') {
            filteredAssignments = assignments.filter(a => a.status === filterValue);
        }

        // Sorting
        const sortValue = sortBySelect.value;
        filteredAssignments.sort((a, b) => {
            if (sortValue === 'deadline') {
                return new Date(a.deadline) - new Date(b.deadline);
            } else { // Sort by priority
                const priorityOrder = { high: 1, medium: 2, low: 3 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
        });

        assignmentsList.innerHTML = '';
        if (filteredAssignments.length === 0) {
            assignmentsList.innerHTML = '<li>No assignments found.</li>';
        }

        filteredAssignments.forEach(assignment => {
            const li = document.createElement('li');
            li.className = `assignment-item priority-${assignment.priority} status-${assignment.status}`;
            const today = new Date();
            today.setHours(0,0,0,0);
            if (new Date(assignment.deadline) < today && assignment.status !== 'completed') {
                li.classList.add('overdue');
            }

            li.innerHTML = `
                <div class="assignment-details">
                    <h3>${assignment.subject}: ${assignment.task}</h3>
                    <div class="assignment-meta">
                        <span>Due: ${new Date(assignment.deadline).toLocaleDateString()}</span> |
                        <span>Priority: ${assignment.priority}</span> |
                        <span>Status: ${assignment.status.replace('-', ' ')}</span>
                    </div>
                </div>
                <div class="assignment-actions">
                    <button class="button edit-btn" data-id="${assignment.id}">Edit</button>
                    <button class="button button-danger delete-btn" data-id="${assignment.id}">Delete</button>
                </div>
            `;
            assignmentsList.appendChild(li);
        });
        updateStats();
    };

    const updateStats = () => {
        document.getElementById('stats-total').textContent = assignments.length;
        document.getElementById('stats-completed').textContent = assignments.filter(a => a.status === 'completed').length;
        document.getElementById('stats-in-progress').textContent = assignments.filter(a => a.status === 'in-progress').length;
        const today = new Date();
        today.setHours(0,0,0,0);
        document.getElementById('stats-overdue').textContent = assignments.filter(a => new Date(a.deadline) < today && a.status !== 'completed').length;
    };

    const resetForm = () => {
        form.reset();
        assignmentIdInput.value = '';
        form.classList.add('hidden');
        toggleFormBtn.textContent = 'Add New Assignment';
        cancelEditBtn.classList.add('hidden');
    }

    // --- Event Listeners ---
    toggleFormBtn.addEventListener('click', () => {
        form.classList.toggle('hidden');
        toggleFormBtn.textContent = form.classList.contains('hidden') ? 'Add New Assignment' : 'Close Form';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const assignmentData = {
            id: assignmentIdInput.value || Date.now().toString(),
            subject: assignmentSubjectInput.value,
            task: assignmentTaskInput.value,
            deadline: assignmentDeadlineInput.value,
            priority: assignmentPriorityInput.value,
            status: assignmentStatusInput.value
        };

        if (assignmentIdInput.value) { // Editing
            const oldAssignment = assignments.find(a => a.id === assignmentIdInput.value);
            if (oldAssignment.status !== 'completed' && assignmentData.status === 'completed') {
                GAMIFICATION.addXP(15);
            }
            assignments = assignments.map(a => a.id === assignmentIdInput.value ? assignmentData : a);
        } else { // Adding new
            assignments.push(assignmentData);
            // Award XP for adding a task too
            GAMIFICATION.addXP(5);
        }

        saveAssignments();
        renderAssignments();
        resetForm();
    });

    cancelEditBtn.addEventListener('click', resetForm);

    assignmentsList.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this assignment?')) {
                assignments = assignments.filter(a => a.id !== id);
                saveAssignments();
                renderAssignments();
            }
        } else if (e.target.classList.contains('edit-btn')) {
            const assignment = assignments.find(a => a.id === id);
            if (assignment) {
                assignmentIdInput.value = assignment.id;
                assignmentSubjectInput.value = assignment.subject;
                assignmentTaskInput.value = assignment.task;
                assignmentDeadlineInput.value = assignment.deadline;
                assignmentPriorityInput.value = assignment.priority;
                assignmentStatusInput.value = assignment.status;

                form.classList.remove('hidden');
                toggleFormBtn.textContent = 'Close Form';
                cancelEditBtn.classList.remove('hidden');
            }
        }
    });

    filterStatusSelect.addEventListener('change', renderAssignments);
    sortBySelect.addEventListener('change', renderAssignments);

    // Initial Render
    renderAssignments();
});
