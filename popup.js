
const STORAGE_KEY = "savedVideos";

const videoList = document.getElementById("videoList");
const searchInput = document.getElementById("searchInput");

let savedVideos = {};

function formatTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;

  if (hours) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function loadVideos() {
  const result = await chrome.storage.local.get(STORAGE_KEY);

  const videos = result[STORAGE_KEY] || {};

  // Also clean up any old library containing more than 10 videos.
  const newestFirst = Object.values(videos)
    .sort((a, b) =>
      (b.lastWatched || 0) - (a.lastWatched || 0)
    )
    .slice(0, 10);

  savedVideos = {};

  newestFirst.forEach(video => {
    savedVideos[video.videoId] = video;
  });

  await chrome.storage.local.set({
    [STORAGE_KEY]: savedVideos
  });

  renderVideos();
}

function renderVideos() {
  const query = searchInput.value.toLowerCase().trim();

  const videos = Object.values(savedVideos)
    .sort((a, b) =>
      (b.lastWatched || 0) - (a.lastWatched || 0)
    );

  const completedCount = videos.filter(video =>
    video.completed ||
    (video.duration > 0 &&
      video.currentTime >= video.duration - 5)
  ).length;

  document.getElementById("totalVideos").textContent = videos.length;
  document.getElementById("completedVideos").textContent = completedCount;

  const filtered = videos.filter(video =>
    (video.title || "").toLowerCase().includes(query)
  );

  if (!filtered.length) {
    videoList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">▶</div>
        <h3>${query ? "No videos found" : "Nothing saved yet"}</h3>
        <p>
          ${query
            ? "Try another search."
            : "Watch a YouTube video for at least 5 seconds and it will appear here."
          }
        </p>
      </div>
    `;
    return;
  }

  videoList.innerHTML = filtered.map(video => {

    const duration = Number(video.duration) || 0;
    const currentTime = Number(video.currentTime) || 0;

    const progress = duration
      ? Math.min(100, Math.max(0, currentTime / duration * 100))
      : 0;

    const completed = video.completed ||
      (duration > 0 && currentTime >= duration - 5);

    return `
      <article class="video-card">

        <a class="thumb-link"
           href="${escapeHTML(video.url)}"
           target="_blank"
           rel="noreferrer">

          <img
            class="thumbnail"
            src="${escapeHTML(video.thumbnail)}"
            alt=""
            loading="lazy"
          >

          <span class="thumb-time">
            ${formatTime(duration)}
          </span>

        </a>

        <div class="video-info">

          <div class="video-title">
            ${escapeHTML(video.title)}
          </div>

          <div class="video-meta">
            <span>
              ${completed
                ? "Completed"
                : `Resume ${formatTime(currentTime)}`
              }
            </span>

            <span>${Math.floor(progress)}%</span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              style="width:${progress}%">
            </div>
          </div>

          <div class="card-actions">

            <button
              class="continue-btn"
              data-action="continue"
              data-id="${escapeHTML(video.videoId)}">

              ▶ ${completed ? "Watch again" : "Continue"}

            </button>

            <button
              class="delete-btn"
              data-action="delete"
              data-id="${escapeHTML(video.videoId)}"
              title="Delete video">

              ×

            </button>

          </div>

        </div>

      </article>
    `;

  }).join("");
}

videoList.addEventListener("click", async event => {

  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const video = savedVideos[button.dataset.id];

  if (!video) return;

  if (button.dataset.action === "continue") {

    const seconds = Math.floor(video.currentTime || 0);

    const url =
      `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}&t=${seconds}s`;

    await chrome.tabs.create({ url });

  }

  if (button.dataset.action === "delete") {

    delete savedVideos[video.videoId];

    await chrome.storage.local.set({
      [STORAGE_KEY]: savedVideos
    });

    renderVideos();

  }

});

searchInput.addEventListener("input", renderVideos);

chrome.storage.onChanged.addListener((changes, areaName) => {

  if (areaName === "local" && changes[STORAGE_KEY]) {

    savedVideos = changes[STORAGE_KEY].newValue || {};

    renderVideos();

  }

});

loadVideos();
