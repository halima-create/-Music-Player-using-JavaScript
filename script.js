// DOM Elements
const audio = document.getElementById('audio');
const playPauseBtn = document.getElementById('play-pause');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');
const progressBar = document.querySelector('.progress-bar');
const progress = document.getElementById('progress');
const progressThumb = document.getElementById('progress-thumb');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeBar = document.querySelector('.volume-bar');
const volumeLevel = document.getElementById('volume-level');
const volumeThumb = document.getElementById('volume-thumb');
const songTitle = document.getElementById('song-title');
const artistName = document.getElementById('artist-name');
const albumArt = document.getElementById('album-art');
const playlistItems = document.querySelectorAll('.playlist-item');
const autoplayToggle = document.getElementById('autoplay-toggle');
const albumCover = document.querySelector('.album-cover');

// Playlist Data
const playlist = [
    {
        title: "Blinding Lights",
        artist: "The Weeknd",
        duration: "3:22",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        title: "Levitating",
        artist: "Dua Lipa",
        duration: "3:24",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        title: "Stay",
        artist: "The Kid LAROI, Justin Bieber",
        duration: "2:21",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        title: "Good 4 U",
        artist: "Olivia Rodrigo",
        duration: "2:58",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        title: "Heat Waves",
        artist: "Glass Animals",
        duration: "3:59",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    }
];

// Player State
let currentSongIndex = 0;
let isPlaying = false;
let isShuffled = false;
let repeatMode = 0; // 0: no repeat, 1: repeat all, 2: repeat one
let isDraggingProgress = false;
let isDraggingVolume = false;

// Format time (seconds to MM:SS)
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Load song
function loadSong(index) {
    currentSongIndex = index;
    const song = playlist[index];
    
    // Update audio source
    audio.src = song.src;
    
    // Update UI
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;
    albumArt.src = song.cover;
    
    // Update playlist active state
    playlistItems.forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
    
    // Reset progress
    progress.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    
    // When metadata is loaded, update duration
    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
    }, { once: true });
    
    // Play if autoplay is enabled
    if (autoplayToggle.checked && isPlaying) {
        audio.play();
    }
}

// Play/Pause song
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    audio.play();
    playIcon.classList.remove('fa-play');
    playIcon.classList.add('fa-pause');
    albumCover.classList.add('playing');
}

function pauseSong() {
    isPlaying = false;
    audio.pause();
    playIcon.classList.remove('fa-pause');
    playIcon.classList.add('fa-play');
    albumCover.classList.remove('playing');
}

// Next song
function nextSong() {
    if (isShuffled) {
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * playlist.length);
        } while (newIndex === currentSongIndex && playlist.length > 1);
        loadSong(newIndex);
    } else {
        loadSong((currentSongIndex + 1) % playlist.length);
    }
    
    if (isPlaying) {
        playSong();
    }
}

// Previous song
function prevSong() {
    if (audio.currentTime > 3) {
        // If more than 3 seconds have passed, restart current song
        audio.currentTime = 0;
        updateProgress();
    } else {
        // Otherwise, go to previous song
        if (isShuffled) {
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * playlist.length);
            } while (newIndex === currentSongIndex && playlist.length > 1);
            loadSong(newIndex);
        } else {
            loadSong((currentSongIndex - 1 + playlist.length) % playlist.length);
        }
        
        if (isPlaying) {
            playSong();
        }
    }
}

// Update progress bar
function updateProgress() {
    if (!isDraggingProgress) {
        const currentTime = audio.currentTime;
        const duration = audio.duration;
        
        if (duration) {
            const progressPercent = (currentTime / duration) * 100;
            progress.style.width = `${progressPercent}%`;
            progressThumb.style.left = `${progressPercent}%`;
            currentTimeEl.textContent = formatTime(currentTime);
        }
    }
}

// Set progress on click
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    
    audio.currentTime = (clickX / width) * duration;
}

// Update volume
function updateVolume() {
    const volume = audio.volume;
    volumeLevel.style.width = `${volume * 100}%`;
    volumeThumb.style.left = `${volume * 100}%`;
}

// Set volume on click
function setVolume(e) {
    if (!isDraggingVolume) return;
    
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const volume = Math.max(0, Math.min(1, clickX / width));
    
    audio.volume = volume;
    updateVolume();
}

// Toggle shuffle
function toggleShuffle() {
    isShuffled = !isShuffled;
    shuffleBtn.style.color = isShuffled ? '#ff6b6b' : '#fff';
}

// Toggle repeat
function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    
    switch (repeatMode) {
        case 0: // No repeat
            repeatBtn.style.color = '#fff';
            repeatBtn.title = 'No Repeat';
            break;
        case 1: // Repeat all
            repeatBtn.style.color = '#ff6b6b';
            repeatBtn.innerHTML = '<i class="fas fa-redo"></i>';
            repeatBtn.title = 'Repeat All';
            break;
        case 2: // Repeat one
            repeatBtn.style.color = '#ff6b6b';
            repeatBtn.innerHTML = '<i class="fas fa-redo-alt"></i>1';
            repeatBtn.title = 'Repeat One';
            break;
    }
}

// Initialize
function init() {
    // Load first song
    loadSong(0);
    
    // Set initial volume
    audio.volume = 0.7;
    updateVolume();
    
    // Event Listeners
    
    // Play/Pause
    playPauseBtn.addEventListener('click', togglePlay);
    
    // Next/Previous
    nextBtn.addEventListener('click', nextSong);
    prevBtn.addEventListener('click', prevSong);
    
    // Shuffle/Repeat
    shuffleBtn.addEventListener('click', toggleShuffle);
    repeatBtn.addEventListener('click', toggleRepeat);
    
    // Progress bar
    progressBar.addEventListener('click', setProgress);
    
    // Progress bar drag
    progressThumb.addEventListener('mousedown', () => {
        isDraggingProgress = true;
        document.addEventListener('mousemove', handleProgressDrag);
        document.addEventListener('mouseup', () => {
            isDraggingProgress = false;
            document.removeEventListener('mousemove', handleProgressDrag);
        });
    });
    
    function handleProgressDrag(e) {
        if (!isDraggingProgress) return;
        
        const progressBarRect = progressBar.getBoundingClientRect();
        let clickX = e.clientX - progressBarRect.left;
        clickX = Math.max(0, Math.min(clickX, progressBarRect.width));
        
        const progressPercent = (clickX / progressBarRect.width) * 100;
        progress.style.width = `${progressPercent}%`;
        progressThumb.style.left = `${progressPercent}%`;
        
        const duration = audio.duration;
        if (duration) {
            audio.currentTime = (clickX / progressBarRect.width) * duration;
            currentTimeEl.textContent = formatTime(audio.currentTime);
        }
    }
    
    // Volume bar
    volumeBar.addEventListener('click', setVolume);
    
    // Volume bar drag
    volumeThumb.addEventListener('mousedown', () => {
        isDraggingVolume = true;
        document.addEventListener('mousemove', handleVolumeDrag);
        document.addEventListener('mouseup', () => {
            isDraggingVolume = false;
            document.removeEventListener('mousemove', handleVolumeDrag);
        });
    });
    
    function handleVolumeDrag(e) {
        if (!isDraggingVolume) return;
        
        const volumeBarRect = volumeBar.getBoundingClientRect();
        let clickX = e.clientX - volumeBarRect.left;
        clickX = Math.max(0, Math.min(clickX, volumeBarRect.width));
        
        const volume = clickX / volumeBarRect.width;
        audio.volume = volume;
        updateVolume();
    }
    
    // Time update
    audio.addEventListener('timeupdate', updateProgress);
    
    // Song ended
    audio.addEventListener('ended', () => {
        if (repeatMode === 2) {
            // Repeat one
            audio.currentTime = 0;
            audio.play();
        } else if (autoplayToggle.checked || repeatMode === 1) {
            // Autoplay or repeat all
            nextSong();
        } else {
            // No repeat, just pause
            pauseSong();
        }
    });
    
    // Playlist item click
    playlistItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.getAttribute('data-index'));
            loadSong(index);
            if (!isPlaying) {
                playSong();
            }
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case ' ':
            case 'Spacebar':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowRight':
                e.preventDefault();
                if (e.ctrlKey) {
                    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
                } else {
                    nextSong();
                }
                break;
            case 'ArrowLeft':
                e.preventDefault();
                if (e.ctrlKey) {
                    audio.currentTime = Math.max(0, audio.currentTime - 10);
                } else {
                    prevSong();
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                audio.volume = Math.min(1, audio.volume + 0.1);
                updateVolume();
                break;
            case 'ArrowDown':
                e.preventDefault();
                audio.volume = Math.max(0, audio.volume - 0.1);
                updateVolume();
                break;
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
