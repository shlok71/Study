document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const audioPlayer = document.getElementById('audio-player');
    const trackTitle = document.getElementById('track-title');
    const prevTrackBtn = document.getElementById('prev-track-btn');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const nextTrackBtn = document.getElementById('next-track-btn');
    const toggleZenModeBtn = document.getElementById('toggle-zen-mode');
    const focusTimerDisplay = document.getElementById('focus-timer-display');
    const focusContainer = document.querySelector('.focus-container');

    // State
    const playlist = [
        { title: 'Lofi Chill', artist: 'Study Beats', src: 'assets/lofi1.mp3' },
        { title: 'Ambient Flow', artist: 'Focus Flow', src: 'assets/lofi2.mp3' },
        { title: 'Midnight Study', artist: 'Chillhop', src: 'assets/lofi3.mp3' },
    ];
    let currentTrackIndex = 0;
    let isPlaying = false;
    let focusTimer;
    let focusSeconds = 0;
    let isInZenMode = false;

    // --- Music Player ---
    const loadTrack = (index) => {
        const track = playlist[index];
        trackTitle.textContent = track.title;
        audioPlayer.src = track.src;
        if (isPlaying) {
            audioPlayer.play();
        }
    };

    const playPauseTrack = () => {
        isPlaying = !isPlaying;
        if (isPlaying) {
            audioPlayer.play();
            playPauseBtn.textContent = '⏸';
        } else {
            audioPlayer.pause();
            playPauseBtn.textContent = '▶';
        }
    };

    const nextTrack = () => {
        currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
        loadTrack(currentTrackIndex);
    };

    const prevTrack = () => {
        currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
        loadTrack(currentTrackIndex);
    };

    audioPlayer.addEventListener('ended', nextTrack);

    // --- Zen Mode & Timer ---
    const formatTime = (sec) => {
        const hours = Math.floor(sec / 3600);
        const minutes = Math.floor((sec % 3600) / 60);
        const seconds = sec % 60;
        return `${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
    };

    const startFocusTimer = () => {
        focusTimer = setInterval(() => {
            focusSeconds++;
            focusTimerDisplay.textContent = formatTime(focusSeconds);
        }, 1000);
    };

    const stopFocusTimer = () => {
        clearInterval(focusTimer);
        if (focusSeconds > 60) { // Only log sessions longer than a minute
            const log = JSON.parse(localStorage.getItem('focusLog') || '[]');
            log.unshift({
                date: new Date().toLocaleString(),
                duration: focusSeconds
            });
            localStorage.setItem('focusLog', JSON.stringify(log));
        }
        focusSeconds = 0;
        focusTimerDisplay.textContent = formatTime(0);
    };

    const toggleZenMode = () => {
        isInZenMode = !isInZenMode;
        document.body.classList.toggle('zen-mode-active');
        toggleZenModeBtn.textContent = isInZenMode ? 'Exit Zen Mode' : 'Enter Zen Mode';

        if (isInZenMode) {
            if (focusContainer.requestFullscreen) {
                focusContainer.requestFullscreen();
            }
            startFocusTimer();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
            stopFocusTimer();
        }
    };

    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && isInZenMode) {
            toggleZenMode(); // Exit zen mode if user manually exits fullscreen
        }
    });


    // --- Event Listeners ---
    playPauseBtn.addEventListener('click', playPauseTrack);
    nextTrackBtn.addEventListener('click', nextTrack);
    prevTrackBtn.addEventListener('click', prevTrack);
    toggleZenModeBtn.addEventListener('click', toggleZenMode);

    // --- Initial Load ---
    loadTrack(currentTrackIndex);
});
