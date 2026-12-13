(() => {
  const gallery = document.getElementById('posters');
  const stage = gallery.querySelector('.poster-stage');
  const posters = [...stage.querySelectorAll('button')];
  const viewer = document.getElementById('poster-viewer');
  const viewport = viewer.querySelector('.poster-viewport');
  const image = viewport.querySelector('img');
  const zoom = viewer.querySelector('.poster-zoom');
  const count = posters.length;
  const wrap = index => (index + count) % count;
  let current = 0;

  function setZoom(enabled, x = .5, y = .5) {
    viewport.classList.toggle('zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.title = enabled ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-label', zoom.title);
    viewport.scrollLeft = enabled ? x * viewport.scrollWidth - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = enabled ? y * viewport.scrollHeight - viewport.clientHeight / 2 : 0;
  }

  function select(index) {
    current = wrap(index);
    const active = posters[current];
    const thumb = active.querySelector('img');
    stage.classList.toggle('wide', Number(thumb.getAttribute('width')) > Number(thumb.getAttribute('height')));
    posters.forEach((poster, i) => {
      // Take the shorter route around the carousel, including the last-to-first step.
      const half = Math.floor(count / 2);
      const offset = wrap(i - current + half) - half;
      const depth = Math.abs(offset);
      poster.style.setProperty('--offset', Math.sign(offset) * [0, 1, 1.72, 2.7][Math.min(3, depth)]);
      poster.style.setProperty('--depth', Math.min(3, depth));
      poster.setAttribute('aria-current', String(depth === 0));
      poster.setAttribute('aria-hidden', String(depth > 2));
      poster.tabIndex = depth === 0 ? 0 : -1;
      poster.title = depth === 0 ? 'Enlarge poster' : poster.dataset.venue;
    });
    gallery.querySelectorAll('.poster-count').forEach(el => {
      el.textContent = String(current + 1).padStart(2, '0') + ' / ' + count;
    });
    gallery.querySelectorAll('.poster-venue').forEach(el => el.textContent = active.dataset.venue);
    gallery.querySelectorAll('.poster-pdf').forEach(el => el.href = active.dataset.pdf);
    gallery.querySelector('.poster-caption p').textContent = thumb.alt.replace(' ― ', '\n― ');
    if (viewer.open) {
      setZoom(false);
      image.src = thumb.dataset.full;
      image.alt = thumb.alt;
    } else if (stage.contains(document.activeElement)) {
      active.focus({preventScroll: true});
    }
  }

  posters.forEach((poster, index) => {
    poster.addEventListener('click', () => {
      if (index === current) viewer.showModal();
      select(index);
    });
  });
  gallery.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => select(current + Number(button.dataset.step)));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
  });

  // Leave vertical page scrolling and native panning of a zoomed image alone.
  for (const surface of [stage, viewport]) {
    let start, swiped;
    surface.addEventListener('pointerdown', event => {
      swiped = false;
      if (!event.isPrimary || event.button !== 0 || surface.classList.contains('zoomed')) return;
      start = event.clientX;
    });
    surface.addEventListener('pointermove', event => {
      if (start == null || Math.abs(event.clientX - start) < 38) return;
      surface.setPointerCapture(event.pointerId);
      swiped = true;
      select(current + (event.clientX < start ? 1 : -1));
      start = null;
    });
    surface.addEventListener('pointercancel', () => start = null);
    surface.addEventListener('pointerup', () => start = null);
    surface.addEventListener('pointerleave', () => start = null);
    surface.addEventListener('click', event => {
      if (swiped && event.detail) event.stopImmediatePropagation();
    }, true);
  }

  zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
  image.addEventListener('click', event => {
    const box = image.getBoundingClientRect();
    setZoom(!viewport.classList.contains('zoomed'),
      (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  });
  viewer.querySelector('.poster-close').addEventListener('click', () => viewer.close());
  viewport.addEventListener('click', event => {
    if (event.target === viewport) viewer.close();
  });
  viewer.addEventListener('close', () => posters[current].focus({preventScroll: true}));
  select(0);
})();
