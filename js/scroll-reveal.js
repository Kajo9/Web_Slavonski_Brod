(function () {
  function addMediaPlaceholders() {
    var sections = Array.from(document.querySelectorAll('.attraction-section, .content-section, .gallery-section, .obicaji-section'));

    sections.forEach(function (section) {
      var heading = section.querySelector('h1, h2, h3');
      if (!heading) {
        return;
      }

      var title = heading.textContent.trim().toLowerCase();
      var isGallery = title.indexOf('galerija') !== -1;
      var isVideo = title === 'video';

      if (!isGallery && !isVideo) {
        return;
      }

      if (isGallery) {
        var hasGalleryContent = section.querySelector(
          '.attraction-gallery, .costume-gallery, .gallery-grid, .food-gallery-grid, .card-group, .gallery-button, .gallery-thumb, img'
        );
        if (!hasGalleryContent && !section.querySelector('.image-placeholder')) {
          var imagePlaceholder = document.createElement('div');
          imagePlaceholder.className = 'media-placeholder image-placeholder';
          imagePlaceholder.setAttribute('role', 'img');
          imagePlaceholder.setAttribute('aria-label', 'Fotografija uskoro');
          imagePlaceholder.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
              '<rect x="3" y="4" width="18" height="16" rx="2"></rect>' +
              '<circle cx="8.5" cy="9" r="1.5"></circle>' +
              '<path d="M21 16l-5-5-7 7-3-3-3 3"></path>' +
            '</svg><span>Fotografija uskoro</span>';
          section.appendChild(imagePlaceholder);
        }
      }

      if (isVideo) {
        var hasVideoContent = section.querySelector('iframe, video, .video-container, .attraction-video');
        if (!hasVideoContent && !section.querySelector('.video-placeholder')) {
          var videoPlaceholder = document.createElement('div');
          videoPlaceholder.className = 'media-placeholder video-placeholder';
          videoPlaceholder.setAttribute('role', 'img');
          videoPlaceholder.setAttribute('aria-label', 'Video uskoro');
          videoPlaceholder.innerHTML =
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
              '<path d="M8 5v14l11-7z"></path>' +
            '</svg><span>Video uskoro</span>';
          section.appendChild(videoPlaceholder);
        }
      }
    });
  }

  addMediaPlaceholders();

  const revealSelector = [
    'main > section',
    '.content-section',
    '.hero-section',
    '.attraction-hero',
    '.contact-section',
    '.location-section',
    '.why-section',
    '.card',
    '.page-header',
    'body > .jumbotron',
    'body > .card.bg-dark',
    '#carouselExampleIndicators',
    '.hero-image',
    '.quote-text',
    '.section-strip',
    '.show-all-wrapper',
    '.attraction-gallery',
    '.gallery-grid',
    '.costume-gallery',
    '.food-gallery-grid',
    '.video-container',
    '.attraction-video',
    '.media-placeholder'
  ].join(', ');

  const revealElements = Array.from(document.querySelectorAll(revealSelector))
    .filter(function (element) {
      return !element.closest('nav, footer, .modal');
    });

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach(function (element) {
      element.classList.add('site-reveal', 'is-visible');
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries, currentObserver) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -24px 0px'
  });

  revealElements.forEach(function (element, index) {
    element.classList.add('site-reveal');
    var delay = element.classList.contains('card')
      ? Math.min(index * 0.08, 0.24)
      : Math.min(index * 0.04, 0.16);
    element.style.setProperty('--site-reveal-delay', delay + 's');
    observer.observe(element);

    if (element.matches('.attraction-hero, .hero-section, body > .jumbotron')) {
      requestAnimationFrame(function () {
        element.style.setProperty('--site-reveal-delay', '0s');
        element.classList.add('is-visible');
      });
    }
  });
})();
