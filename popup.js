document.addEventListener('DOMContentLoaded', function () {
  const volumeInputEl = document.querySelector('#volumeInput');
  const volumeDisplayEl = document.querySelector('#volumeDisplay');
  const autoClickSpoilerEl = document.querySelector('#autoClickSpoiler');
  const versionEl = document.querySelector('#version');

  function renderVolume(volume) {
    const percent = `${(volume * 100).toFixed()}%`;
    volumeDisplayEl.textContent = percent;
    volumeInputEl.style.setProperty('--progress', percent);
  }

  if (chrome.runtime && chrome.runtime.id) {
    versionEl.textContent = `v${chrome.runtime.getManifest().version}`;

    chrome.storage.local.get(['volume', 'autoClickSpoiler'], function (data) {
      const volume = Number(data.volume);
      renderVolume(0);
      if (Number.isFinite(volume)) {
        volumeInputEl.value = volume;
        renderVolume(volume);
      }

      if (data.autoClickSpoiler === false) {
        autoClickSpoilerEl.checked = false;
      }

      requestAnimationFrame(function () {
        document.body.classList.add('is-ready');
      });
    });

    volumeInputEl.addEventListener('input', function () {
      const volumeValue = volumeInputEl.valueAsNumber;
      renderVolume(volumeValue);
      chrome.storage.local.set({ volume: volumeValue, muted: false });
    });

    autoClickSpoilerEl.addEventListener('change', function () {
      chrome.storage.local.set({
        autoClickSpoiler: autoClickSpoilerEl.checked,
      });
    });
  }
});
