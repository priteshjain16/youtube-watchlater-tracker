
(() => {
  const MIN_WATCH_SECONDS = 5;
  const SAVE_EVERY_MS = 5000;

  let activeVideoId = null;
  let activeVideo = null;
  let watchedSeconds = 0;
  let lastTick = Date.now();
  let lastSave = 0;

  function getVideoId() {
    return new URL(location.href).searchParams.get("v");
  }

  function getTitle() {
    return document.querySelector("h1.ytd-watch-metadata")
      ?.innerText?.trim() ||
      document.title.replace(" - YouTube", "").trim() ||
      "Untitled video";
  }

  function tickPlayback() {
    const now = Date.now();
    const elapsed = Math.min((now - lastTick) / 1000, 1.5);
    lastTick = now;

    if (activeVideo && !activeVideo.paused && !activeVideo.ended) {
      watchedSeconds += Math.max(0, elapsed);
    }
  }

  function saveProgress(force = false) {
    if (!activeVideo || !activeVideoId) return;
    if (watchedSeconds < MIN_WATCH_SECONDS) return;

    const duration = Number(activeVideo.duration);
    const currentTime = Number(activeVideo.currentTime);

    if (!Number.isFinite(duration) || duration <= 0 ||
        !Number.isFinite(currentTime) || currentTime < 0) return;

    const now = Date.now();

    if (!force && now - lastSave < SAVE_EVERY_MS) return;

    lastSave = now;

    chrome.runtime.sendMessage({
      type: "SAVE_PROGRESS",
      video: {
        videoId: activeVideoId,
        title: getTitle(),
        url: `https://www.youtube.com/watch?v=${activeVideoId}`,
        thumbnail: `https://i.ytimg.com/vi/${activeVideoId}/hqdefault.jpg`,
        currentTime: Math.floor(currentTime),
        duration: Math.floor(duration),
        completed: activeVideo.ended
      }
    }).catch(() => {});
  }

  function handlePause() {
    tickPlayback();
    saveProgress(true);
  }

  function handleEnded() {
    tickPlayback();
    saveProgress(true);
  }

  function attachVideo(video) {
    if (activeVideo === video) return;

    if (activeVideo) {
      activeVideo.removeEventListener("pause", handlePause);
      activeVideo.removeEventListener("ended", handleEnded);
    }

    activeVideo = video;
    lastTick = Date.now();

    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);
  }

  function detectVideo() {
    const videoId = getVideoId();
    const video = document.querySelector("video");

    if (!videoId || !video) return;

    if (videoId !== activeVideoId) {
      tickPlayback();
      saveProgress(true);

      activeVideoId = videoId;
      watchedSeconds = 0;
      lastSave = 0;
      lastTick = Date.now();
      activeVideo = null;

      attachVideo(video);
      return;
    }

    if (video !== activeVideo) {
      attachVideo(video);
    }
  }

  // Check playback and save progress.
  setInterval(() => {
    detectVideo();
    tickPlayback();
    saveProgress(false);
  }, 1000);

  // Save when leaving the page, but only after 5 seconds of playback.
  window.addEventListener("pagehide", () => {
    tickPlayback();
    saveProgress(true);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      tickPlayback();
      saveProgress(true);
    } else {
      lastTick = Date.now();
    }
  });

  document.addEventListener("yt-navigate-finish", detectVideo);

  detectVideo();
})();
