document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeDisplay = document.getElementById('time-display');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const modeButtons = document.querySelector('.timer-mode-buttons');
    const pomodoroDurationInput = document.getElementById('pomodoro-duration');
    const shortBreakDurationInput = document.getElementById('short-break-duration');
    const longBreakDurationInput = document.getElementById('long-break-duration');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const sessionLogList = document.getElementById('session-log');
    const progressCircle = document.querySelector('.progress-ring-circle');
    const radius = progressCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;

    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;

    // Timer state
    let timer;
    let timeLeft;
    let totalTime;
    let isPaused = false;
    let currentMode = 'pomodoro';
    let pomodorosCompleted = 0;

    // Settings
    let settings = JSON.parse(localStorage.getItem('pomodoroSettings')) || {
        pomodoro: 25,
        shortBreak: 5,
        longBreak: 15
    };

    const alarmSound = new Audio('assets/alarm.mp3');

    const updateSettingsInputs = () => {
        pomodoroDurationInput.value = settings.pomodoro;
        shortBreakDurationInput.value = settings.shortBreak;
        longBreakDurationInput.value = settings.longBreak;
    };

    const setProgress = (percent) => {
        const offset = circumference - percent / 100 * circumference;
        progressCircle.style.strokeDashoffset = offset;
    };

    const updateDisplay = () => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.title = `${timeDisplay.textContent} - ${currentMode.charAt(0).toUpperCase() + currentMode.slice(1)}`;
        setProgress((totalTime - timeLeft) / totalTime * 100);
    };

    const switchMode = (mode) => {
        currentMode = mode;
        clearInterval(timer);
        isPaused = false;
        startBtn.classList.remove('hidden');
        pauseBtn.classList.add('hidden');

        document.querySelectorAll('.timer-mode-buttons .button').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`mode-${mode.replace(' ', '-')}`).classList.add('active');

        switch(mode) {
            case 'pomodoro':
                totalTime = settings.pomodoro * 60;
                break;
            case 'shortBreak':
                totalTime = settings.shortBreak * 60;
                break;
            case 'longBreak':
                totalTime = settings.longBreak * 60;
                break;
        }
        timeLeft = totalTime;
        updateDisplay();
    };

    const startTimer = () => {
        if (isPaused) {
            isPaused = false;
        } else {
            timeLeft = totalTime;
        }

        startBtn.classList.add('hidden');
        pauseBtn.classList.remove('hidden');

        timer = setInterval(() => {
            timeLeft--;
            updateDisplay();
            if (timeLeft <= 0) {
                clearInterval(timer);
                alarmSound.play();
                logSession();
                if (currentMode === 'pomodoro') {
                    pomodorosCompleted++;
                    if (pomodorosCompleted % 4 === 0) {
                        switchMode('longBreak');
                    } else {
                        switchMode('shortBreak');
                    }
                } else {
                    switchMode('pomodoro');
                }
            }
        }, 1000);
    };

    const pauseTimer = () => {
        isPaused = true;
        clearInterval(timer);
        startBtn.textContent = 'Resume';
        startBtn.classList.remove('hidden');
        pauseBtn.classList.add('hidden');
    };

    const resetTimer = () => {
        switchMode(currentMode);
    };

    const logSession = () => {
        if (currentMode !== 'pomodoro') return;

        // Add to log
        const log = JSON.parse(localStorage.getItem('pomodoroLog') || '[]');
        log.unshift({
            date: new Date().toLocaleString(),
            duration: settings.pomodoro
        });
        localStorage.setItem('pomodoroLog', JSON.stringify(log));
        renderLog();

        // Add XP
        GAMIFICATION.addXP(25);
    };

    const renderLog = () => {
        const log = JSON.parse(localStorage.getItem('pomodoroLog') || '[]');
        sessionLogList.innerHTML = '';
        log.slice(0, 10).forEach(entry => { // Show last 10 sessions
            const li = document.createElement('li');
            li.textContent = `${entry.date} - ${entry.duration} minutes`;
            sessionLogList.appendChild(li);
        });
    };

    // Event Listeners
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    modeButtons.addEventListener('click', e => {
        if (e.target.id === 'mode-pomodoro') switchMode('pomodoro');
        if (e.target.id === 'mode-short-break') switchMode('shortBreak');
        if (e.target.id === 'mode-long-break') switchMode('longBreak');
    });

    saveSettingsBtn.addEventListener('click', () => {
        settings.pomodoro = parseInt(pomodoroDurationInput.value, 10);
        settings.shortBreak = parseInt(shortBreakDurationInput.value, 10);
        settings.longBreak = parseInt(longBreakDurationInput.value, 10);
        localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
        alert('Settings saved!');
        resetTimer();
    });

    // Initial Load
    updateSettingsInputs();
    switchMode('pomodoro');
    renderLog();
});
