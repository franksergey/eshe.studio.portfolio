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

  if (frames.length < 2) continue;

  gallery.addEventListener(
    'pointermove',
    (event) => {
      const x = Math.max(
        0,
        Math.min(1, event.offsetX / gallery.clientWidth),
      );
      const index = Math.min(
        Math.trunc(x * frames.length),
        frames.length - 1,
      );

      gallery.style.setProperty('--x', x);
      gallery.style.setProperty('--index', index + 1);
      gallery.style.setProperty('--count', frames.length);

      frames.forEach((frame, frameIndex) => {
        frame.style.visibility = frameIndex === index ? 'visible' : 'hidden';
      });
      activeFrame = frames[index];
      dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
      alignCaption(frames[index]);
      resizeMobileGallery(frames[index]);
    },
    true,
  );
}
