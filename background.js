
const STORAGE_KEY = "savedVideos";
const MAX_SAVED_VIDEOS = 10;

let saveQueue = Promise.resolve();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  if (message.type !== "SAVE_PROGRESS") return;

  saveQueue = saveQueue
    .then(() => saveVideo(message.video))
    .then(() => sendResponse({ success: true }))
    .catch(error => {
      console.error("Saving failed:", error);
      sendResponse({ success: false });
    });

  return true;
});

async function saveVideo(video) {

  if (!video || !/^[a-zA-Z0-9_-]{11}$/.test(video.videoId || "")) {
    return;
  }

  const duration = Number(video.duration);
  const currentTime = Number(video.currentTime);

  if (!Number.isFinite(duration) || duration <= 0 ||
      !Number.isFinite(currentTime) || currentTime < 0) {
    return;
  }

  const result = await chrome.storage.local.get(STORAGE_KEY);

  const videos = result[STORAGE_KEY] || {};

  const previous = videos[video.videoId] || {};

  videos[video.videoId] = {
    ...previous,
    ...video,
    currentTime: Math.min(
      Math.floor(currentTime),
      Math.floor(duration)
    ),
    duration: Math.floor(duration),
    videoId: video.videoId,
    lastWatched: Date.now()
  };

  // Sort newest first and retain only 10.
  const newestFirst = Object.values(videos)
    .sort((a, b) =>
      (b.lastWatched || 0) - (a.lastWatched || 0)
    )
    .slice(0, MAX_SAVED_VIDEOS);

  const trimmedVideos = {};

  newestFirst.forEach(item => {
    trimmedVideos[item.videoId] = item;
  });

  await chrome.storage.local.set({
    [STORAGE_KEY]: trimmedVideos
  });

}
