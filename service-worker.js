const CACHE_NAME = 'study-os-cache-v1';
const urlsToCache = [
    '/',
    'index.html',
    'notes.html',
    'flashcards.html',
    'assignments.html',
    'pomodoro.html',
    'ai.html',
    'resources.html',
    'tracker.html',
    'goals.html',
    'mindmap.html',
    'focus.html',
    'avatar.html',
    'nav.html',
    'styles/main.css',
    'modules/main.js',
    'modules/notes.js',
    'modules/flashcards.js',
    'modules/assignments.js',
    'modules/pomodoro.js',
    'modules/ai.js',
    'modules/resources.js',
    'modules/tracker.js',
    'modules/goals.js',
    'modules/mindmap.js',
    'modules/focus.js',
    'modules/avatar.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});
