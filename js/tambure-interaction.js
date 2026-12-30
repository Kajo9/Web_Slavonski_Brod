(function () {
  var exhibit = document.querySelector('[data-tambure-exhibit]');

  if (!exhibit) {
    return;
  }

  var PEAR = 'M60 0 C50 -14 35 -30 0 -42 C-45 -52 -72 -28 -72 0 C-72 28 -45 52 0 42 C35 30 50 14 60 0 Z';
  var WAIST = 'M60 -14 C40 -44 20 -28 5 -28 C-12 -28 -20 -52 -48 -48 C-78 -42 -78 42 -48 48 C-20 52 -12 28 5 28 C20 28 40 44 60 14 Z';
  var instruments = [
    {
      id: 'bisernica',
      name: 'Bisernica',
      role: 'Visoka melodija',
      size: 0.7,
      angle: -22,
      path: PEAR,
      wood: '#e09a45',
      audio: '../assets/audio/bisernica.mp3',
      text: 'Najmanja u sastavu. Njezin vedar, visok zvuk najčešće vodi melodiju.',
      step: 0.17,
      notes: [[76], [76], [78], [79], [79], [78], [76], [74], [72], [74], [76], [76]]
    },
    {
      id: 'brac',
      name: 'Brač',
      role: 'Puna melodija',
      size: 0.85,
      angle: -22,
      path: PEAR,
      wood: '#c9772f',
      audio: '../assets/audio/brac.mp3',
      text: 'Veći od bisernice i toplijeg glasa. Svira melodiju i prati je drugim glasom.',
      step: 0.2,
      notes: [[64], [64], [66], [67], [67], [66], [64], [62], [60], [62], [64], [64]]
    },
    {
      id: 'bugarija',
      name: 'Bugarija',
      role: 'Ritam i akordi',
      size: 1,
      angle: -22,
      path: WAIST,
      wood: '#b5622a',
      audio: '../assets/audio/bugarija.mp3',
      text: 'Drži ritam i harmoniju cijelog sastava kratkim, čvrstim akordima.',
      step: 0.32,
      notes: [[], [55, 59, 62, 67], [], [55, 59, 62, 67], [], [57, 60, 64, 69], [], [57, 60, 64, 69], [], [55, 59, 62, 67]]
    },
    {
      id: 'celo',
      name: 'Čelo',
      role: 'Duboka pratnja',
      size: 1.2,
      angle: -32,
      path: WAIST,
      wood: '#8f4520',
      audio: '../assets/audio/celo.mp3',
      text: 'Dubok i mekan zvuk koji popunjava sastav i odgovara melodiji.',
      step: 0.34,
      notes: [[48], [52], [55], [52], [50], [53], [57], [55], [48]]
    }
  ];

  var stage = exhibit.querySelector('[data-tambure-stage]');
  var cardsContainer = exhibit.querySelector('[data-tambure-cards]');
  var title = exhibit.querySelector('[data-tambure-title]');
  var text = exhibit.querySelector('[data-tambure-text]');
  var playButton = exhibit.querySelector('[data-tambure-play]');
  var volumeInput = exhibit.querySelector('[data-tambure-volume]');
  var trialNote = exhibit.querySelector('[data-tambure-trial-note]');
  var scene = exhibit.querySelector('[data-tambure-scene]');
  var instrumentGroup = exhibit.querySelector('[data-tambure-instrument]');
  var bodyPath = exhibit.querySelector('[data-tambure-body]');
  var rightArm = exhibit.querySelector('[data-tambure-right-arm]');
  var rightSleeve = exhibit.querySelector('[data-tambure-right-sleeve]');
  var neckHand = exhibit.querySelector('[data-tambure-neck-hand]');
  var strum = exhibit.querySelector('[data-tambure-strum]');
  var notes = exhibit.querySelector('[data-tambure-notes]');
  var audio = new Audio();
  var current = null;
  var playing = false;
  var synthContext = null;
  var synthGain = null;
  var synthTimer = null;
  var synthSources = [];
  var dragState = null;
  var audioMode = '';

  var currentYearElements = document.querySelectorAll('[data-current-year]');
  currentYearElements.forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  function stopSynth() {
    window.clearTimeout(synthTimer);
    synthSources.forEach(function (source) {
      try {
        source.stop();
      } catch (error) {
        void error;
      }
    });
    synthSources = [];
  }

  function stop() {
    stopSynth();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    playing = false;
    audioMode = '';
    render();
  }

  function pluck(midi, when) {
    if (!synthContext || !synthGain) {
      return;
    }

    var sampleRate = synthContext.sampleRate;
    var length = Math.floor(sampleRate * 0.9);
    var buffer = synthContext.createBuffer(1, length, sampleRate);
    var data = buffer.getChannelData(0);
    var period = Math.round(sampleRate / (440 * Math.pow(2, (midi - 69) / 12)));

    for (var i = 0; i < length; i += 1) {
      data[i] = i <= period ? Math.random() * 2 - 1 : 0.498 * (data[i - period] + data[i - period - 1]);
    }

    var source = synthContext.createBufferSource();
    source.buffer = buffer;
    source.connect(synthGain);
    source.start(when);
    synthSources.push(source);
  }

  function playSynth(instrument) {
    var AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
      return false;
    }

    if (!synthContext) {
      synthContext = new AudioContext();
      synthGain = synthContext.createGain();
      synthGain.connect(synthContext.destination);
    }

    synthContext.resume();
    stopSynth();
    synthGain.gain.value = Number(volumeInput.value) / 250;
    var time = synthContext.currentTime + 0.05;

    instrument.notes.forEach(function (chord, index) {
      chord.forEach(function (midi, voiceIndex) {
        pluck(midi, time + index * instrument.step + voiceIndex * 0.012);
      });
    });

    playing = true;
    audioMode = 'synth';
    synthTimer = window.setTimeout(function () {
      stopSynth();
      playing = false;
      audioMode = '';
      render();
    }, (instrument.notes.length * instrument.step + 0.7) * 1000);
    return true;
  }

  function playAudio(instrument) {
    audio.pause();
    audio.src = instrument.audio;
    audio.volume = Number(volumeInput.value) / 100;
    audioMode = 'audio';
    var playback = audio.play();

    if (playback && typeof playback.catch === 'function') {
      playback.catch(function () {
        if (playSynth(instrument)) {
          trialNote.hidden = false;
        }
        render();
      });
    }
  }

  function play(instrument) {
    stop();
    current = instrument;
    trialNote.hidden = true;
    playing = true;
    playAudio(instrument);
    render();
  }

  function render() {
    var size = current ? current.size : 1;
    var angle = (current ? current.angle : -22) * Math.PI / 180;
    var neckX = current ? Math.round(195 + 145 * size * Math.cos(angle)) : 300;
    var neckY = current ? Math.round(325 + 145 * size * Math.sin(angle)) : 352;

    rightArm.setAttribute(
      'd',
      'M286 208 Q' +
      Math.round((286 + neckX) / 2 + 62) +
      ' ' +
      Math.round((208 + neckY) / 2 + 62) +
      ' ' +
      neckX +
      ' ' +
      (neckY + 16)
    );
    rightSleeve.setAttribute(
      'd',
      rightArm.getAttribute('d')
    );
    neckHand.setAttribute(
      'transform',
      'translate(' + neckX + ' ' + neckY + ') rotate(' + (current ? current.angle : 0) + ')'
    );

    instrumentGroup.style.display = current ? '' : 'none';

    if (current) {
      instrumentGroup.setAttribute(
        'transform',
        'translate(195 325) rotate(' + current.angle + ') scale(' + size + ')'
      );
      bodyPath.setAttribute('d', current.path);
      bodyPath.setAttribute('fill', current.wood);
      title.textContent = current.name;
      text.textContent = current.text;
      scene.setAttribute('aria-label', 'Tamburaš svira instrument: ' + current.name);
    } else {
      title.textContent = 'Odaberite instrument';
      text.textContent = 'Tamburaš je spreman. Dajte mu jednu od četiri tambure.';
      scene.setAttribute('aria-label', 'Tamburaš čeka instrument');
    }

    notes.style.display = playing ? '' : 'none';
    strum.setAttribute('class', playing ? 'tambure-strum' : '');
    playButton.textContent = playing ? '■ Zaustavi' : (current ? '▶ Poslušaj ponovno' : '▶ Poslušaj');
    playButton.setAttribute('aria-label', playing ? 'Zaustavi reprodukciju' : 'Pokreni reprodukciju');

    instruments.forEach(function (instrument) {
      var card = cardsContainer.querySelector('[data-tambure-card="' + instrument.id + '"]');
      if (card) {
        card.setAttribute('aria-pressed', String(current === instrument));
      }
    });
  }

  function createCard(instrument) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'tambure-instrument-card';
    card.draggable = true;
    card.dataset.tambureCard = instrument.id;
    card.dataset.audio = instrument.audio;
    card.setAttribute('aria-pressed', 'false');
    card.innerHTML =
      '<svg viewBox="-115 -65 395 130" aria-hidden="true" style="width:100%;height:64px">' +
        '<g transform="translate(' + Math.round(80 - 80 * instrument.size) + ' 0) scale(' + instrument.size + ')">' +
          '<path d="' + instrument.path + '" fill="' + instrument.wood + '"/>' +
          '<circle cx="14" cy="0" r="13" fill="#2b1408"/>' +
          '<rect x="50" y="-8" width="148" height="16" fill="#6b3a18"/>' +
          '<path d="M196 -13 L232 -10 Q242 0 232 10 L196 13 Z" fill="#8a4a1c"/>' +
        '</g>' +
      '</svg>' +
      '<span class="tambure-instrument-card-name">' + instrument.name + '</span>' +
      '<span class="tambure-instrument-card-role">' + instrument.role + '</span>';

    card.addEventListener('click', function () {
      if (!card.dataset.ignoreClickUntil || Date.now() >= Number(card.dataset.ignoreClickUntil)) {
        play(instrument);
      }
    });

    card.addEventListener('dragstart', function (event) {
      event.dataTransfer.setData('text/plain', instrument.id);
      event.dataTransfer.effectAllowed = 'copy';
    });

    card.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      dragState = {
        card: card,
        instrument: instrument,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        preview: null
      };
    });

    cardsContainer.appendChild(card);
  }

  instruments.forEach(createCard);

  window.addEventListener('pointermove', function (event) {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    if (!dragState.dragging && Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) > 7) {
      dragState.dragging = true;
      dragState.preview = document.createElement('div');
      dragState.preview.className = 'tambure-instrument-drag-preview';
      dragState.preview.setAttribute('aria-hidden', 'true');
      dragState.preview.innerHTML =
        dragState.card.querySelector('svg').outerHTML +
        '<span>' + dragState.instrument.name + '</span>';
      exhibit.appendChild(dragState.preview);
    }

    if (dragState.dragging) {
      event.preventDefault();
      dragState.preview.style.left = event.clientX + 'px';
      dragState.preview.style.top = event.clientY + 'px';
      var bounds = stage.getBoundingClientRect();
      stage.classList.toggle(
        'is-drop-over',
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
      );
    }
  }, { passive: false });

  window.addEventListener('pointerup', function (event) {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    if (dragState.dragging) {
      var bounds = stage.getBoundingClientRect();
      if (
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
      ) {
        dragState.card.dataset.ignoreClickUntil = String(Date.now() + 300);
        play(dragState.instrument);
      }
    }

    stage.classList.remove('is-drop-over');
    if (dragState.preview) {
      dragState.preview.remove();
    }
    dragState = null;
  });

  window.addEventListener('pointercancel', function () {
    stage.classList.remove('is-drop-over');
    if (dragState && dragState.preview) {
      dragState.preview.remove();
    }
    dragState = null;
  });

  stage.addEventListener('dragover', function (event) {
    event.preventDefault();
    stage.classList.add('is-drop-over');
  });

  stage.addEventListener('dragleave', function () {
    stage.classList.remove('is-drop-over');
  });

  stage.addEventListener('drop', function (event) {
    event.preventDefault();
    stage.classList.remove('is-drop-over');
    var id = event.dataTransfer.getData('text/plain');
    var instrument = instruments.find(function (item) {
      return item.id === id;
    });
    if (instrument) {
      play(instrument);
    }
  });

  playButton.addEventListener('click', function () {
    if (playing) {
      stop();
    } else {
      play(current || instruments[0]);
    }
  });

  volumeInput.addEventListener('input', function () {
    audio.volume = Number(volumeInput.value) / 100;
    if (synthGain) {
      synthGain.gain.value = Number(volumeInput.value) / 250;
    }
  });

  audio.addEventListener('play', function () {
    stopSynth();
    playing = true;
    audioMode = 'audio';
    trialNote.hidden = true;
    render();
  });

  audio.addEventListener('pause', function () {
    if (audioMode !== 'synth') {
      playing = false;
      render();
    }
  });

  audio.addEventListener('ended', function () {
    playing = false;
    audioMode = '';
    render();
  });

  audio.addEventListener('error', function () {
    if (current && playSynth(current)) {
      trialNote.hidden = false;
    }
    render();
  });

  render();
})();
