(function () {
  var year = new Date().getFullYear();
  document.querySelectorAll('[data-current-year]').forEach(function (element) {
    element.textContent = year;
  });

  document.querySelectorAll('.attraction-video, .video-container').forEach(function (container) {
    var iframe = container.querySelector('iframe[src*="youtube.com/embed"]');
    if (!iframe || container.querySelector('.site-video-poster') || container.querySelector('.tvrđava-video-poster')) {
      return;
    }

    var posterImage =
      document.querySelector('.attraction-gallery img') ||
      document.querySelector('.attraction-hero .card-img') ||
      document.querySelector('main .card-img');

    var poster = document.createElement('button');
    poster.type = 'button';
    poster.className = 'site-video-poster';
    poster.setAttribute('aria-label', 'Pokreni video');

    var image = document.createElement('img');
    if (posterImage) {
      image.src = posterImage.currentSrc || posterImage.src;
    }
    image.alt = '';
    image.loading = 'lazy';
    poster.appendChild(image);

    var play = document.createElement('span');
    play.className = 'site-video-play';
    play.setAttribute('aria-hidden', 'true');
    play.innerHTML = '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"></path></svg>';
    poster.appendChild(play);

    container.style.position = 'relative';
    container.style.overflow = 'hidden';
    container.replaceChild(poster, iframe);

    poster.addEventListener('click', function () {
      var player = document.createElement('iframe');
      player.src = iframe.src + (iframe.src.indexOf('?') === -1 ? '?autoplay=1' : '&autoplay=1');
      player.title = iframe.title || 'Video';
      player.setAttribute('allowfullscreen', '');
      player.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
      poster.replaceWith(player);
    });
  });
})();
