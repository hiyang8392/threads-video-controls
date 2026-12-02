const SPOILER_DIV = 'span.x1lliihq';
const SPOILER_COLOR = '#4d4d4d';

const settings = {
  volume: null,
  muted: false,
  autoClickSpoiler: true,
};

function toVolume(value) {
  const volume = Number(value);
  return value == null || Number.isNaN(volume) ? null : volume;
}

function isExtensionContextValid() {
  return Boolean(chrome.runtime?.id);
}

const appliedMuted = new WeakMap();

function applyVolume(video) {
  if (settings.volume === null) return;
  const muted = settings.muted || settings.volume < 0.01;
  appliedMuted.set(video, muted);
  video.volume = settings.volume < 0.01 ? 0 : settings.volume;
  video.muted = muted;
}

chrome.runtime.onMessage.addListener(function (message) {
  if (typeof message.volume === 'number') {
    settings.volume = message.volume;
    settings.muted = false;
    document.querySelectorAll('video').forEach(applyVolume);
  }
});

function handleVideoElement() {
  document.querySelectorAll('video').forEach(function (video) {
    // add <video> element controls attribute
    if (!video.hasAttribute('controls')) {
      video.setAttribute('controls', true);
      // modify <video> element fullscreen size
      video.style.objectFit = 'contain';
    }
    applyVolume(video);

    if (!video.dataset.videoListener) {
      video.dataset.videoListener = 'true';
      video.addEventListener('volumechange', function () {
        if (!isExtensionContextValid()) return;
        const changes = { volume: video.volume };

        if (
          video.muted !== appliedMuted.get(video) &&
          navigator.userActivation?.isActive
        ) {
          settings.muted = video.muted;
          changes.muted = video.muted;
        }

        settings.volume = video.volume;
        chrome.storage.local.set(changes);
        scheduleRun();
      });
    }
  });
}

function findPendingButtons(markerSelector) {
  const buttons = new Set();
  document
    .querySelectorAll(
      `[role="button"]:not([data-auto-clicked]) ${markerSelector}`,
    )
    .forEach(function (marker) {
      const button = marker.parentElement.closest('[role="button"]');
      if (button && !button.hasAttribute('data-auto-clicked')) {
        buttons.add(button);
      }
    });
  return buttons;
}

function autoClickTextSpoilerButtons() {
  findPendingButtons('[data-text-fragment="spoiler"]').forEach(
    function (button) {
      const parentSpan = button.closest(SPOILER_DIV);
      if (!parentSpan) return;

      parentSpan.querySelectorAll('span').forEach(function (span) {
        span.setAttribute('data-original-visible', 'true');
      });

      button.setAttribute('data-auto-clicked', 'true');
      parentSpan.setAttribute('data-bg-styled', 'true');
      button.click();
    },
  );

  document
    .querySelectorAll('[data-bg-styled] span:not([data-original-visible])')
    .forEach(function (span) {
      if (span.closest('[role="button"]')) return;
      span.style.backgroundColor = SPOILER_COLOR;
      span.style.padding = '2px 4px';
      span.style.borderRadius = '6px';
    });
}

function autoClickMediaSpoilerButtons() {
  findPendingButtons('[style*="--x-opacity"]').forEach(function (button) {
    if (button.closest(SPOILER_DIV)) return;
    if (!button.querySelector('img, video')) return;

    button.setAttribute('data-auto-clicked', 'true');
    button.click();
  });
}

function run() {
  if (!isExtensionContextValid()) {
    observer.disconnect();
    return;
  }

  handleVideoElement();
  if (settings.autoClickSpoiler) {
    autoClickTextSpoilerButtons();
    autoClickMediaSpoilerButtons();
  }
}

let scheduled = false;
function scheduleRun() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(function () {
    scheduled = false;
    run();
  });
}

const observer = new MutationObserver(scheduleRun);

chrome.storage.onChanged.addListener(function (changes, areaName) {
  if (areaName !== 'local') return;
  if (changes.volume) {
    settings.volume = toVolume(changes.volume.newValue);
  }
  if (changes.muted) {
    settings.muted = changes.muted.newValue === true;
  }
  if (changes.autoClickSpoiler) {
    settings.autoClickSpoiler = changes.autoClickSpoiler.newValue !== false;
  }
  scheduleRun();
});

chrome.storage.local.get(['volume', 'muted', 'autoClickSpoiler'], function (data) {
  settings.volume = toVolume(data.volume);
  settings.muted = data.muted === true;
  settings.autoClickSpoiler = data.autoClickSpoiler !== false;
  observer.observe(document.body, { childList: true, subtree: true });
  run();
});
