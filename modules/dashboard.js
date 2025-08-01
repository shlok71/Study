// Logic for the Dashboard module
document.addEventListener('DOMContentLoaded', () => {
    const quoteElement = document.querySelector('.motivational-quote p');
    const welcomeHeader = document.querySelector('.welcome-card h2');
    const xpLevel = document.querySelector('.xp-level');
    const xpBar = document.querySelector('.welcome-card progress');
    const xpPoints = document.querySelector('.xp-points');

    // --- Load Dynamic Data ---
    const loadDashboardData = () => {
        const avatarSettings = JSON.parse(localStorage.getItem('avatarSettings')) || { name: 'User' };
        const gamification = JSON.parse(localStorage.getItem('gamification')) || { level: 1, xp: 0, xpToNextLevel: 100 };

        welcomeHeader.textContent = `Welcome, ${avatarSettings.name}!`;
        xpLevel.textContent = `Level ${gamification.level}`;
        xpBar.value = gamification.xp;
        xpBar.max = gamification.xpToNextLevel;
        xpPoints.textContent = `${gamification.xp} / ${gamification.xpToNextLevel} XP`;
    };

    // --- Motivational Quote Logic ---
    const displayRandomQuote = () => {
        const quotes = [
            "The secret of getting ahead is getting started.",
            "Don't watch the clock; do what it does. Keep going.",
            "The will to win, the desire to succeed, the urge to reach your full potential... these are the keys that will unlock the door to personal excellence.",
            "Success is not final, failure is not fatal: it is the courage to continue that counts.",
            "Believe you can and you're halfway there."
        ];
        if (quoteElement) {
            const randomIndex = Math.floor(Math.random() * quotes.length);
            quoteElement.textContent = `"${quotes[randomIndex]}"`;
        }
    };

    // --- Animations ---
    const setupAnimations = () => {
        // Card entrance animation
        gsap.from(".card", {
            duration: 0.8,
            y: 50,
            opacity: 0,
            stagger: 0.1,
            ease: "power3.out",
            delay: 0.5 // Delay to start after loader
        });

        // Animate XP bar
        const gamification = JSON.parse(localStorage.getItem('gamification')) || { xp: 0, xpToNextLevel: 100 };
        gsap.to(xpBar, {
            value: gamification.xp,
            duration: 1.5,
            ease: "power2.inOut",
            delay: 1
        });

        // Fluid card hover effect
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    };


    // --- Initial Load ---
    loadDashboardData();
    displayRandomQuote();
    setupAnimations();
});
