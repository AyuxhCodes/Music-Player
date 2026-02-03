const playlist = [
  {
    id: "5qap5aO4i9A",
    title: "lofi hip hop radio",
    artist: "Lofi Girl",
    tag: "Live",
  },
  {
    id: "jfKfPfyJRdk",
    title: "lofi hip hop radio - beats",
    artist: "Lofi Girl",
    tag: "Live",
  },
  {
    id: "DWcJFNfaw9c",
    title: "Chillstep Music",
    artist: "Ambient Sounds",
    tag: "Mix",
  },
  {
    id: "21qNxnCS8WU",
    title: "Synthwave Mix",
    artist: "NewRetroWave",
    tag: "Retro",
  },
  {
    id: "hHW1oY26kxQ",
    title: "Rainy Jazz",
    artist: "Relax Daily",
    tag: "Mood",
  },
];

let player;
let currentIndex = 0;
let isPlaying = false;
let progressTimer;

const playButton = document.getElementById("play-btn");
const nextButton = document.getElementById("next-btn");
const prevButton = document.getElementById("prev-btn");
const muteButton = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume-slider");
const titleEl = document.getElementById("track-title");
const artistEl = document.getElementById("track-artist");
const tagEl = document.getElementById("track-tag");
const progressBar = document.getElementById("progress-bar");
const progressFill = document.getElementById("progress-fill");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const playlistEl = document.getElementById("playlist");
const shuffleButton = document.getElementById("shuffle-btn");

function loadPlaylist() {
  playlistEl.innerHTML = "";
  playlist.forEach((track, index) => {
    const item = document.createElement("li");
    item.dataset.index = index;
    item.innerHTML = `
      <div class="track-meta">
        <strong>${track.title}</strong>
        <span>${track.artist}</span>
      </div>
      <span>${track.tag}</span>
    `;
    item.addEventListener("click", () => loadTrack(index, true));
    playlistEl.appendChild(item);
  });
}

function setActiveTrack() {
  [...playlistEl.children].forEach((item, index) => {
    item.classList.toggle("active", index === currentIndex);
  });
}

function loadTrack(index, autoplay = false) {
  currentIndex = index;
  const track = playlist[currentIndex];
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  tagEl.textContent = track.tag;
  setActiveTrack();
  if (player && player.loadVideoById) {
    player.loadVideoById(track.id);
    if (!autoplay) {
      player.pauseVideo();
    }
  }
}

function togglePlay() {
  if (!player) {
    return;
  }
  if (isPlaying) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "0:00";
  }
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}

function updateProgress() {
  if (!player || !player.getDuration) {
    return;
  }
  const duration = player.getDuration();
  const currentTime = player.getCurrentTime();
  durationEl.textContent = formatTime(duration);
  currentTimeEl.textContent = formatTime(currentTime);
  const percent = duration ? (currentTime / duration) * 100 : 0;
  progressFill.style.width = `${percent}%`;
}

function startProgressTimer() {
  stopProgressTimer();
  progressTimer = setInterval(updateProgress, 500);
}

function stopProgressTimer() {
  if (progressTimer) {
    clearInterval(progressTimer);
  }
}

function seek(event) {
  if (!player || !player.seekTo) {
    return;
  }
  const rect = progressBar.getBoundingClientRect();
  const ratio = (event.clientX - rect.left) / rect.width;
  const duration = player.getDuration();
  player.seekTo(duration * ratio, true);
}

function nextTrack() {
  const nextIndex = (currentIndex + 1) % playlist.length;
  loadTrack(nextIndex, true);
}

function prevTrack() {
  const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  loadTrack(prevIndex, true);
}

function toggleMute() {
  if (!player) {
    return;
  }
  if (player.isMuted()) {
    player.unMute();
    muteButton.textContent = "🔈";
  } else {
    player.mute();
    muteButton.textContent = "🔇";
  }
}

function shufflePlaylist() {
  for (let i = playlist.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [playlist[i], playlist[j]] = [playlist[j], playlist[i]];
  }
  loadPlaylist();
  loadTrack(0, true);
}

function onPlayerReady() {
  player.setVolume(Number(volumeSlider.value));
  loadTrack(currentIndex, false);
  updateProgress();
}

function onPlayerStateChange(event) {
  if (event.data === window.YT.PlayerState.PLAYING) {
    isPlaying = true;
    playButton.textContent = "⏸";
    startProgressTimer();
  } else if (event.data === window.YT.PlayerState.PAUSED) {
    isPlaying = false;
    playButton.textContent = "▶️";
    stopProgressTimer();
  } else if (event.data === window.YT.PlayerState.ENDED) {
    nextTrack();
  }
}

window.onYouTubeIframeAPIReady = () => {
  player = new window.YT.Player("player", {
    videoId: playlist[currentIndex].id,
    playerVars: {
      autoplay: 0,
      controls: 0,
      rel: 0,
      modestbranding: 1,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
};

playButton.addEventListener("click", togglePlay);
nextButton.addEventListener("click", nextTrack);
prevButton.addEventListener("click", prevTrack);
muteButton.addEventListener("click", toggleMute);
volumeSlider.addEventListener("input", (event) => {
  if (player && player.setVolume) {
    player.setVolume(Number(event.target.value));
  }
});
progressBar.addEventListener("click", seek);
shuffleButton.addEventListener("click", shufflePlaylist);

loadPlaylist();
setActiveTrack();
