/*
 * Adapted from Intuition Design System, js/promo-block.js.
 * Copyright (c) 2025, Intuition Team. MIT License.
 */
const galleries = document.querySelectorAll('.inline-gallery');

for (const gallery of galleries) {
  const frames = Array.from(gallery.children).filter(
    (element) => element.tagName === 'IMG' || element.tagName === 'P',
  );

  const project = gallery.parentElement;
  const caption = project?.querySelector(':scope > p');
  const images = frames.filter((frame) => frame.tagName === 'IMG');
  let activeFrame = images[0];

  const resizeMobileGallery = (frame = activeFrame) => {
    if (!frame?.naturalWidth || !window.matchMedia('(max-width: 768px)').matches) return;
    gallery.style.height = `${gallery.clientWidth * frame.naturalHeight / frame.naturalWidth}px`;
  };

  const indicators = document.createElement('div');
  indicators.className = 'gallery-indicators';
  indicators.setAttribute('aria-hidden', 'true');
  const dots = images.map((_, index) => {
    const dot = document.createElement('span');
    dot.className = 'gallery-indicator';
    if (index === 0) dot.classList.add('is-active');
    indicators.append(dot);
    return dot;
  });
  gallery.append(indicators);

  const showFrame = (index) => {
    if (!images.length) return;
    const nextIndex = (index + images.length) % images.length;
    images.forEach((frame, frameIndex) => {
      frame.style.visibility = frameIndex === nextIndex ? 'visible' : 'hidden';
    });
    activeFrame = images[nextIndex];
    dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === nextIndex));
    alignCaption(activeFrame);
    resizeMobileGallery(activeFrame);
  };

  // Keep the caption in normal flow for layout, but visually align it with
  // the currently displayed image inside the gallery frame.
  const alignCaption = (frame) => {
    if (!caption || frame?.tagName !== 'IMG' || !frame.naturalWidth || window.matchMedia('(max-width: 768px)').matches) return;

    // Measure the rendered image itself. Its CSS size and anchor differ for
    // vertical and horizontal projects, so natural aspect ratios are not enough.
    const galleryRect = gallery.getBoundingClientRect();
    const imageRect = frame.getBoundingClientRect();
    const bottomOffset = `${imageRect.bottom - galleryRect.bottom}px`;
    if (caption) {
      caption.style.top = bottomOffset;
      caption.style.left = '0px';
    }
  };

  images.forEach((frame) => {
    frame.addEventListener('load', () => {
      if (frame === activeFrame) alignCaption(frame);
      if (frame === activeFrame) resizeMobileGallery(frame);
    });
  });
  window.addEventListener('resize', () => {
    if (activeFrame) alignCaption(activeFrame);
    resizeMobileGallery();
  });
  if (activeFrame?.complete) alignCaption(activeFrame);
  if (activeFrame?.complete) resizeMobileGallery(activeFrame);

  if (images.length < 2) continue;

  const mobileGallery = window.matchMedia('(max-width: 768px)');
  let touchStart = null;

  gallery.addEventListener('pointerdown', (event) => {
    if (!mobileGallery.matches || event.pointerType !== 'touch') return;
    touchStart = { x: event.clientX, y: event.clientY };
  }, { passive: true });

  gallery.addEventListener('pointerup', (event) => {
    if (!mobileGallery.matches || event.pointerType !== 'touch' || !touchStart) return;
    const start = touchStart;
    touchStart = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const rect = gallery.getBoundingClientRect();

    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      showFrame(images.indexOf(activeFrame) + (dx < 0 ? 1 : -1));
      return;
    }

    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const tapX = event.clientX - rect.left;
      if (tapX <= rect.width * 0.25) showFrame(images.indexOf(activeFrame) - 1);
      else if (tapX >= rect.width * 0.75) showFrame(images.indexOf(activeFrame) + 1);
    }
  }, { passive: true });

  gallery.addEventListener('pointercancel', () => { touchStart = null; }, { passive: true });

  gallery.addEventListener(
    'pointermove',
    (event) => {
      if (mobileGallery.matches) return;
      const x = Math.max(
        0,
        Math.min(1, event.offsetX / gallery.clientWidth),
      );
      const index = Math.min(
        Math.trunc(x * images.length),
        images.length - 1,
      );

      gallery.style.setProperty('--x', x);
      gallery.style.setProperty('--index', index + 1);
      gallery.style.setProperty('--count', images.length);
      showFrame(index);
    },
    true,
  );
}
