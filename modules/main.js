document.addEventListener('DOMContentLoaded', () => {
    // --- Loader Animation ---
    const loader = document.getElementById('loader');
    if (loader) {
        const loaderLogo = document.getElementById('loader-logo');

        // Hide main content initially
        const mainContent = document.querySelector('main');
        mainContent.style.opacity = 0;

        const tl = anime.timeline({
            easing: 'easeOutExpo',
        });

        tl.add({
            targets: loaderLogo,
            opacity: [0, 1],
            scale: [0.8, 1],
            duration: 1000
        }).add({
            targets: loader,
            opacity: 0,
            duration: 800,
            delay: 500,
            complete: () => {
                loader.style.display = 'none';
            }
        }).add({
            targets: mainContent,
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 600
        }, '-=800'); // Start this animation slightly before the loader finishes
    }


    const header = document.querySelector('header');

    // Load navigation
    fetch('nav.html')
        .then(res => res.text())
        .then(data => {
            header.innerHTML = data;
            initializeThemeSwitcher();
            highlightActiveLink();
        });

    // Initialize theme from local storage immediately
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.body.classList.add(currentTheme);
    } else {
        localStorage.setItem('theme', 'light-theme');
    }

    function initializeThemeSwitcher() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-theme');
                let theme = document.body.classList.contains('dark-theme') ? 'dark-theme' : 'light-theme';
                localStorage.setItem('theme', theme);
            });
        }
    }

    function highlightActiveLink() {
        const navLinks = document.querySelectorAll('nav a');
        const currentPage = window.location.pathname.split('/').pop();

        navLinks.forEach(link => {
            const linkPage = link.getAttribute('href').split('/').pop();
            if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
                link.classList.add('active');
            }
        });
    }

    // Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                })
                .catch(error => {
                    console.log('ServiceWorker registration failed: ', error);
                });
        });
    }
});
