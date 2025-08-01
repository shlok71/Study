document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const avatarNameDisplay = document.getElementById('avatar-name-display');
    const avatarLevelDisplay = document.getElementById('avatar-level');
    const avatarXpBar = document.getElementById('avatar-xp-bar');
    const avatarXpPoints = document.getElementById('avatar-xp-points');
    const motivationalTip = document.querySelector('.motivational-tip p');
    const avatarNameInput = document.getElementById('avatar-name-input');
    const avatarBodyColorInput = document.getElementById('avatar-body-color');
    const avatarEyesStyleSelect = document.getElementById('avatar-eyes-style');
    const avatarMouthStyleSelect = document.getElementById('avatar-mouth-style');
    const avatarBody = document.getElementById('avatar-body');
    const avatarEyes = document.getElementById('avatar-eyes');
    const avatarMouth = document.getElementById('avatar-mouth');

    // --- State & Data ---
    const tips = [
        "Every page you read is a step forward.",
        "Consistency is more important than intensity.",
        "Don't be afraid to ask questions. It's a sign of strength.",
        "A 20-minute study session is better than no session at all.",
        "Review your notes from yesterday before starting today's topic."
    ];

    let gamificationData = JSON.parse(localStorage.getItem('gamification')) || {
        level: 1,
        xp: 0,
        xpToNextLevel: 100
    };

    let avatarSettings = JSON.parse(localStorage.getItem('avatarSettings')) || {
        name: 'Study Buddy',
        bodyColor: '#007bff',
        eyesStyle: 'normal',
        mouthStyle: 'smile'
    };

    // --- Functions ---
    const saveAvatarSettings = () => {
        localStorage.setItem('avatarSettings', JSON.stringify(avatarSettings));
    };

    const applyAvatarStyles = () => {
        // Name
        avatarNameDisplay.textContent = avatarSettings.name;
        avatarNameInput.value = avatarSettings.name;

        // Body
        avatarBody.style.backgroundColor = avatarSettings.bodyColor;
        avatarBodyColorInput.value = avatarSettings.bodyColor;

        // Eyes & Mouth (remove previous classes)
        avatarEyes.className = '';
        avatarMouth.className = '';
        // Add new classes - we would define these in CSS
        // For now, we'll just store the value
        avatarEyesStyleSelect.value = avatarSettings.eyesStyle;
        avatarMouthStyleSelect.value = avatarSettings.mouthStyle;
    };

    const displayGamificationData = () => {
        avatarLevelDisplay.textContent = `Level ${gamificationData.level}`;
        avatarXpBar.value = gamificationData.xp;
        avatarXpBar.max = gamificationData.xpToNextLevel;
        avatarXpPoints.textContent = `${gamificationData.xp} / ${gamificationData.xpToNextLevel} XP`;
    };

    const displayRandomTip = () => {
        const randomIndex = Math.floor(Math.random() * tips.length);
        motivationalTip.textContent = `"${tips[randomIndex]}"`;
    };

    // --- Event Listeners ---
    avatarNameInput.addEventListener('input', (e) => {
        avatarSettings.name = e.target.value;
        avatarNameDisplay.textContent = e.target.value;
        saveAvatarSettings();
    });

    avatarBodyColorInput.addEventListener('input', (e) => {
        avatarSettings.bodyColor = e.target.value;
        avatarBody.style.backgroundColor = e.target.value;
        saveAvatarSettings();
    });

    avatarEyesStyleSelect.addEventListener('change', (e) => {
        avatarSettings.eyesStyle = e.target.value;
        // In a real app, you'd add classes here to change styles
        saveAvatarSettings();
    });

    avatarMouthStyleSelect.addEventListener('change', (e) => {
        avatarSettings.mouthStyle = e.target.value;
        // In a real app, you'd add classes here to change styles
        saveAvatarSettings();
    });


    // --- Initial Load ---
    applyAvatarStyles();
    displayGamificationData();
    displayRandomTip();
});
