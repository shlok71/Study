// --- Global Gamification System ---

// This script is intended to be included on all pages to provide a global API.
// It doesn't have a DOMContentLoaded listener because its functions are called by other modules.

const GAMIFICATION = {
    // --- State & Configuration ---
    data: JSON.parse(localStorage.getItem('gamification')) || {
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        achievements: [], // Array of unlocked achievement IDs
    },

    levelCurve: (level) => Math.floor(100 * Math.pow(level, 1.5)),

    achievementsList: {
        '7_DAY_STREAK': { title: '7-Day Study Streak', description: 'Studied for 7 days in a row.' },
        '5_POMODOROS': { title: 'Focused Mind', description: 'Completed 5 Pomodoros in a single day.' },
        'FIRST_GOAL': { title: 'Goal Setter', description: 'Completed your first major goal.' },
        '10_NOTES': { title: 'Scribe', description: 'Created 10 notes.' }
    },

    // --- Core Functions ---
    saveData() {
        localStorage.setItem('gamification', JSON.stringify(this.data));
    },

    addXP(amount) {
        this.data.xp += amount;
        console.log(`Gained ${amount} XP!`);
        this.checkLevelUp();
        this.saveData();
        this.showNotification(`+${amount} XP`);
    },

    checkLevelUp() {
        while (this.data.xp >= this.data.xpToNextLevel) {
            this.data.level++;
            this.data.xp -= this.data.xpToNextLevel;
            this.data.xpToNextLevel = this.levelCurve(this.data.level);
            this.showNotification(`Level Up! You are now Level ${this.data.level}!`, 'level-up');
        }
    },

    unlockAchievement(id) {
        if (this.achievementsList[id] && !this.data.achievements.includes(id)) {
            this.data.achievements.push(id);
            this.saveData();
            const achievement = this.achievementsList[id];
            this.showNotification(`Achievement Unlocked: ${achievement.title}`, 'achievement');
        }
    },

    // --- UI ---
    showNotification(message, type = 'xp') {
        const notification = document.createElement('div');
        notification.className = `gamification-notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Trigger the animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Remove the notification after the animation
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }
};

// Expose the API to the global window object
window.GAMIFICATION = GAMIFICATION;
