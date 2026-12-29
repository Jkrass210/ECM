/**
 * Ленивая загрузка и воспроизведение блока .js-video-player.
 *
 * Разметка:
 *   <div class="box-video js-video-player" data-video="video/video.mp4">
 *     <img ...>
 *     <button class="btn-reset btn-play js-video-player--trigger">...</button>
 *   </div>
 *
 * Поведение:
 * - Когда блок попадает в область видимости — внутрь добавляется <video> (без автозапуска).
 * - По клику на .js-video-player--trigger на video вешается класс "active" и начинается
 *   воспроизведение без панели управления и без звука.
 * - Поддерживает несколько блоков и элементы DOM, добавленные через AJAX (MutationObserver).
 */

const BLOCK_SELECTOR = '.js-video-player';
const TRIGGER_SELECTOR = '.js-video-player--trigger';
const INIT_ATTR = 'data-video-player-init';
const ACTIVE_CLASS = 'active';
const LOAD_CLASS = 'load';
const VISIBILITY_THRESHOLD = 0.3;

let started = false;

/**
 * @param {HTMLElement} block
 * @returns {string}
 */
function getVideoSrc(block) {
  return (block.dataset.video || '').trim();
}

/**
 * @param {HTMLElement} block
 */
function createVideo(block) {
  const videoSrc = getVideoSrc(block);

  if (!videoSrc || block.dataset.loaded === 'true') return;
  if (block.querySelector('video')) {
    block.dataset.loaded = 'true';
    return;
  }

  block.dataset.loaded = 'true';
  block.classList.add(LOAD_CLASS);

  const video = document.createElement('video');
  video.src = videoSrc;
  video.muted = true;
  video.playsInline = true;
  video.controls = true;
  video.preload = 'auto';
  video.setAttribute('disablepictureinpicture', '');
  video.setAttribute('controlslist', 'nodownload noplaybackrate');

  video.addEventListener('loadeddata', () => {
    block.classList.remove(LOAD_CLASS);
    block.dataset.ready = 'true';

    if (block.dataset.pendingPlay === 'true') {
      block.dataset.pendingPlay = 'false';
      playVideo(block);
    }
  });

  video.addEventListener('error', () => {
    block.classList.remove(LOAD_CLASS);
    block.dataset.ready = 'false';
    block.dataset.pendingPlay = 'false';
  });

  block.appendChild(video);
}

/**
 * @param {HTMLElement} block
 */
function playVideo(block) {
  const video = block.querySelector('video');

  if (!video) {
    block.dataset.pendingPlay = 'true';
    createVideo(block);
    return;
  }

  video.classList.add(ACTIVE_CLASS);

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      video.classList.remove(ACTIVE_CLASS);
    });
  }
}

/**
 * @param {HTMLElement} block
 * @param {IntersectionObserver} io
 */
function setupBlock(block, io) {
  if (!(block instanceof HTMLElement)) return;
  if (block.getAttribute(INIT_ATTR)) return;
  if (!getVideoSrc(block)) return;

  const trigger = block.querySelector(TRIGGER_SELECTOR);
  if (!trigger) return;

  block.setAttribute(INIT_ATTR, 'true');
  io.observe(block);

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    playVideo(block);
  });
}

/**
 * @param {Document|Element} root
 * @param {IntersectionObserver} io
 */
function scan(root, io) {
  if (!root) return;

  if (root instanceof HTMLElement && root.matches?.(BLOCK_SELECTOR)) {
    setupBlock(root, io);
  }

  root.querySelectorAll?.(BLOCK_SELECTOR).forEach((block) => {
    setupBlock(block, io);
  });
}

export function initVideoPlayer() {
  if (started) return;
  started = true;

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll(BLOCK_SELECTOR).forEach((block) => {
      if (!(block instanceof HTMLElement) || !getVideoSrc(block)) return;

      const trigger = block.querySelector(TRIGGER_SELECTOR);
      if (!trigger) return;

      createVideo(block);
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        playVideo(block);
      });
    });
    return;
  }

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        const block = entry.target;

        if (!entry.isIntersecting || block.dataset.loaded === 'true') return;

        createVideo(block);
        obs.unobserve(block);
      });
    },
    { threshold: VISIBILITY_THRESHOLD }
  );

  scan(document, io);

  if (!('MutationObserver' in window)) return;

  const mo = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        scan(node, io);
      });
    }
  });

  mo.observe(document.documentElement, { childList: true, subtree: true });
}
