(function () {
  var exhibit = document.querySelector('[data-tambure-exhibit]');

  if (!exhibit) {
    return;
  }

  var stage = exhibit.querySelector('[data-tambure-stage]');
  var dropZone = exhibit.querySelector('[data-drop-zone]');
  var dropHint = exhibit.querySelector('[data-drop-hint]');
  var attachedInstrument = exhibit.querySelector('[data-attached-instrument]');
  var playStatus = exhibit.querySelector('[data-play-status]');
  var playButton = exhibit.querySelector('[data-player-toggle]');
  var playLabel = exhibit.querySelector('[data-player-label]');
  var muteButton = exhibit.querySelector('[data-mute]');
  var volumeSlider = exhibit.querySelector('[data-volume]');
  var instrumentOptions = Array.prototype.slice.call(exhibit.querySelectorAll('[data-instrument]'));
  var audio = exhibit.querySelector('[data-instrument-audio]');
  var activeOption = null;
  var dragState = null;
  var muted = false;
  var volume = Number(volumeSlider.value) / 100;

  function setPlaybackState(isPlaying) {
    var icon = playButton.querySelector('i');
    playButton.setAttribute('aria-pressed', String(isPlaying));
    playButton.setAttribute('aria-label', isPlaying ? 'Pauziraj snimku' : 'Pokreni snimku');
    playLabel.textContent = isPlaying ? 'Pauziraj' : 'Pokreni snimku';
    icon.className = isPlaying ? 'fa fa-pause' : 'fa fa-play';
    attachedInstrument.setAttribute('aria-pressed', String(isPlaying));
    stage.classList.toggle('is-playing', isPlaying);
  }

  function stopPlayback() {
    audio.pause();
    audio.currentTime = 0;
    audio.removeAttribute('src');
    audio.load();
    setPlaybackState(false);
  }

  function playSelectedInstrument() {
    var recordingPath;
    var playback;

    if (!activeOption) {
      playStatus.textContent = 'Najprije odaberite instrument.';
      return;
    }

    recordingPath = activeOption.getAttribute('data-audio-src');

    if (!recordingPath) {
      setPlaybackState(false);
      playStatus.textContent = 'Zvučna snimka za ' + activeOption.getAttribute('data-name') + ' nije dostupna.';
      return;
    }

    if (audio.getAttribute('src') !== recordingPath) {
      stopPlayback();
      audio.src = recordingPath;
    }

    audio.volume = volume;
    audio.muted = muted;
    playback = audio.play();

    if (playback && typeof playback.catch === 'function') {
      playback.catch(function (error) {
        setPlaybackState(false);
        playStatus.textContent = 'Reprodukcija nije uspjela: ' + error.message;
      });
    }
  }

  function selectInstrument(option) {
    var instrumentId = option.getAttribute('data-instrument');
    var instrumentName = option.getAttribute('data-name');
    var illustration = option.querySelector('.instrument-icon').cloneNode(true);

    if (activeOption !== option) {
      stopPlayback();
    }

    activeOption = option;
    attachedInstrument.replaceChildren(illustration);
    attachedInstrument.hidden = false;
    attachedInstrument.setAttribute('data-instrument', instrumentId);
    attachedInstrument.setAttribute('aria-label', 'Pokreni ili pauziraj ' + instrumentName);
    dropHint.hidden = true;
    stage.classList.add('has-instrument');

    instrumentOptions.forEach(function (instrumentOption) {
      instrumentOption.setAttribute('aria-pressed', String(instrumentOption === option));
    });

    playSelectedInstrument();
  }

  function pointInside(element, x, y) {
    var bounds = element.getBoundingClientRect();
    return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
  }

  function updateDragPreview(event) {
    if (!dragState.preview) {
      dragState.preview = dragState.option.cloneNode(true);
      dragState.preview.removeAttribute('data-instrument');
      dragState.preview.removeAttribute('data-name');
      dragState.preview.removeAttribute('aria-pressed');
      dragState.preview.removeAttribute('type');
      dragState.preview.className = 'instrument-drag-preview';
      dragState.preview.setAttribute('aria-hidden', 'true');
      exhibit.appendChild(dragState.preview);
    }

    dragState.preview.style.left = event.clientX + 'px';
    dragState.preview.style.top = event.clientY + 'px';
  }

  function clearDragState() {
    if (!dragState) {
      return;
    }

    dragState.option.classList.remove('is-dragging');
    dropZone.classList.remove('is-over');
    stage.classList.remove('is-dragging');

    if (dragState.preview) {
      dragState.preview.remove();
    }

    dragState = null;
  }

  exhibit.addEventListener('pointerdown', function (event) {
    var option = event.target.closest('[data-instrument]');

    if (!option || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    dragState = {
      option: option,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      isDragging: false,
      preview: null
    };
  });

  window.addEventListener('pointermove', function (event) {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    if (!dragState.isDragging && Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) > 7) {
      dragState.isDragging = true;
      dragState.option.classList.add('is-dragging');
      stage.classList.add('is-dragging');
      playStatus.textContent = 'Povucite ' + dragState.option.getAttribute('data-name') + ' do tamburaša.';
    }

    if (dragState.isDragging) {
      event.preventDefault();
      updateDragPreview(event);
      dropZone.classList.toggle('is-over', pointInside(dropZone, event.clientX, event.clientY));
    }
  }, { passive: false });

  window.addEventListener('pointerup', function (event) {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    if (dragState.isDragging) {
      if (pointInside(dropZone, event.clientX, event.clientY)) {
        selectInstrument(dragState.option);
      } else {
        playStatus.textContent = 'Instrument nije ispušten na tamburaša.';
      }

      dragState.option.dataset.ignoreClickUntil = String(Date.now() + 300);
    }

    clearDragState();
  });

  window.addEventListener('pointercancel', clearDragState);

  instrumentOptions.forEach(function (option) {
    option.addEventListener('click', function () {
      if (Date.now() < Number(option.dataset.ignoreClickUntil || 0)) {
        return;
      }

      selectInstrument(option);
    });
  });

  function togglePlayback() {
    if (audio.paused) {
      playSelectedInstrument();
    } else {
      audio.pause();
      playStatus.textContent = 'Reprodukcija je pauzirana.';
    }
  }

  playButton.addEventListener('click', togglePlayback);
  attachedInstrument.addEventListener('click', togglePlayback);

  audio.addEventListener('play', function () {
    setPlaybackState(true);
    playStatus.textContent = 'Sada svira: ' + activeOption.getAttribute('data-name') + '.';
  });

  audio.addEventListener('pause', function () {
    setPlaybackState(false);
  });

  audio.addEventListener('ended', function () {
    setPlaybackState(false);
    playStatus.textContent = 'Snimka je završila.';
  });

  audio.addEventListener('error', function () {
    setPlaybackState(false);
    playStatus.textContent = 'Snimku nije moguće učitati. Provjerite datoteku i njezin format.';
  });

  muteButton.addEventListener('click', function () {
    var icon = muteButton.querySelector('i');
    muted = !muted;
    audio.muted = muted;
    muteButton.setAttribute('aria-pressed', String(muted));
    muteButton.setAttribute('aria-label', muted ? 'Uključi zvuk' : 'Isključi zvuk');
    muteButton.title = muted ? 'Uključi zvuk' : 'Isključi zvuk';
    icon.className = muted ? 'fa fa-volume-off' : 'fa fa-volume-up';
  });

  volumeSlider.addEventListener('input', function () {
    volume = Number(volumeSlider.value) / 100;
    audio.volume = volume;
  });

  audio.volume = volume;
})();
