# YouTube WatchLater Tracker

A lightweight Chrome extension that helps you keep track of YouTube videos and continue watching from where you left off.

Save your watching progress automatically, access your recently watched videos, and resume playback whenever you want.

## ✨ Features

- **Automatic Tracking:** Detects YouTube videos and tracks your playback progress.
- **Resume Watching:** Opens saved videos from their last recorded playback position.
- **Smart Saving:** Saves progress only after you have watched a video for more than 5 seconds.
- **Recent History:** Keeps your 10 most recently watched videos.
- **Video Details:** Stores video titles, thumbnails, URLs, and timestamps.
- **Search Videos:** Quickly find saved videos using the search bar.
- **Delete Videos:** Remove videos from your saved history whenever you want.
- **Local Storage:** Saves your history locally using Chrome Storage.
- **Dark UI:** A compact, clean, and modern interface.

## 🛠️ Built With

- HTML5
- CSS3
- JavaScript
- Chrome Extensions API
- Chrome Extension Manifest V3

## 📁 Project Structure

```text
youtube-watchlater-tracker/
│
├── assets/
│   └── icons/
│       ├── icon16.png
│       ├── icon32.png
│       ├── icon48.png
│       └── icon128.png
│
├── manifest.json
├── background.js
├── content.js
├── popup.html
├── popup.css
├── popup.js
│
└── README.md
```

## 🚀 Installation

Currently, the extension can be installed manually using Chrome's Developer Mode.

1. Download or clone this repository.
2. Extract the ZIP file if you downloaded it.
3. Open Google Chrome.
4. Visit `chrome://extensions/`.
5. Enable **Developer mode**.
6. Click **Load unpacked**.
7. Select the `youtube-watchlater-tracker` project folder.
8. The extension will appear in your Chrome extensions list.

## 📖 How to Use

1. Open YouTube in Chrome.
2. Play any video you want to watch.
3. Watch for more than 5 seconds so the extension can record your progress.
4. Open the YouTube WatchLater Tracker extension.
5. Find your saved videos in the popup.
6. Click a video to continue watching from its saved position.

## ⚙️ How It Works

The extension uses a content script to detect YouTube playback and track watching progress.

When a video is played for more than 5 seconds, its information and playback position are saved locally.

The background service worker manages saved video data and keeps only the 10 most recently watched videos.

When you select a saved video, the extension opens YouTube at the stored playback timestamp.

## 🔒 Privacy

Your privacy matters.

- No account or registration is required.
- No external database is used.
- Video history is stored locally using Chrome Storage.
- No cloud synchronization is provided.
- Your saved history remains within your Chrome browser's extension storage.

## 🎯 Project Goals

This project was created to provide a simple and convenient way to manage YouTube watching progress without needing a separate account or external service.

## 👨‍💻 Author

**Pritesh Jain**

GitHub: https://github.com/priteshjain16

---

If you find this project useful, consider giving it a ⭐ on GitHub!

**YouTube WatchLater Tracker — Never lose your watching progress.**