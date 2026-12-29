/**
 * Ленивое подключение видео в сервисных карточках; воспроизведение при каждом наведении.
 *
 * Разметка:
 *   <article class="card-service js-card-hover-video--trigger">
 *     ...
 *     <span class="card-service__video js-card-hover-video" data-video-local="video/video.mp4"></span>
 *   </article>
 *
 * Поведение:
 * - Работает только при ширине экрана ≥ 1000px (ниже блок скрыт — видео не грузим).
 * - Загрузка начинается, когда блок с видео попадает в область видимости (IntersectionObserver).
 * - Добавляет/удаляет класс "load", как initLazyVideo (без автозапуска при загрузке).
 * - При каждом наведении на .js-card-hover-video--trigger видео стартует с начала;
 *   после окончания останавливается на последнем кадре до следующего наведения.
 * - Поддерживает несколько карточек и элементы DOM, добавленные через AJAX (MutationObserver).
 */

const TRIGGER_SELECTOR = '.js-card-hover-video--trigger';
const VIDEO_BOX_SELECTOR = '.js-card-hover-video';
const INIT_ATTR = 'data-card-hover-video-init';
const LOAD_CLASS = 'load';
const VISIBLE_CLASS = 'is-visible';
const MIN_WIDTH = 1000;
const DESKTOP_MQ = `(min-width: ${MIN_WIDTH}px)`;

let started = false;

function isDesktop() {
  return window.matchMedia(DESKTOP_MQ).matches;
}

function getVideoBox(trigger) {
  return trigger.querySelector(VIDEO_BOX_SELECTOR);
}

function isReady(videoBox) {
  return videoBox.dataset.ready === 'true';
}

function tryPlay(trigger) {
  if (!isDesktop()) return;

  const videoBox = getVideoBox(trigger);
  if (!videoBox || !isReady(videoBox)) return;

  const video = videoBox.querySelector('video');
  if (!video) return;

  videoBox.dataset.playing = 'true';
  videoBox.classList.add(VISIBLE_CLASS);
  video.currentTime = 0;

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      videoBox.dataset.playing = 'false';
    });
  }
}

function createVideo(videoBox) {
  if (!isDesktop()) return;

  const videoLocalSrc = videoBox.dataset.videoLocal;
  if (!videoLocalSrc || videoBox.dataset.loaded === 'true') return;

  videoBox.dataset.loaded = 'true';
  videoBox.classList.add(LOAD_CLASS);

  const video = document.createElement('video');
  video.src = videoLocalSrc;
  video.muted = true;
  video.playsInline = true;
  video.controls = false;
  video.preload = 'auto';
  video.setAttribute('disablepictureinpicture', '');
  video.setAttribute('controlslist', 'nodownload noplaybackrate');

  video.addEventListener('loadeddata', () => {
    videoBox.classList.remove(LOAD_CLASS);
    videoBox.dataset.ready = 'true';

    const trigger = videoBox.closest(TRIGGER_SELECTOR);
    if (trigger && videoBox.dataset.hover === 'true') {
      tryPlay(trigger);
    }
  });

  video.addEventListener('error', () => {
    videoBox.classList.remove(LOAD_CLASS);
    videoBox.dataset.ready = 'false';
    videoBox.dataset.playing = 'false';
  });

  video.addEventListener('ended', () => {
    video.pause();
    videoBox.dataset.playing = 'false';
    videoBox.classList.add(VISIBLE_CLASS);
  });

  videoBox.appendChild(video);
}

function pauseAllVideos() {
  document.querySelectorAll(VIDEO_BOX_SELECTOR).forEach((videoBox) => {
    const video = videoBox.querySelector('video');
    if (video && !video.paused) {
      video.pause();
      videoBox.dataset.playing = 'false';
    }
  });
}

function syncObservers(io) {
  document.querySelectorAll(TRIGGER_SELECTOR).forEach((trigger) => {
    const videoBox = getVideoBox(trigger);
    if (!videoBox || videoBox.dataset.loaded === 'true') return;

    if (isDesktop()) {
      io.observe(videoBox);
    } else {
      io.unobserve(videoBox);
    }
  });
}

function setupTrigger(trigger, io) {
  if (!(trigger instanceof HTMLElement)) return;
  if (trigger.getAttribute(INIT_ATTR)) return;

  const videoBox = getVideoBox(trigger);
  if (!videoBox || !videoBox.dataset.videoLocal) return;

  trigger.setAttribute(INIT_ATTR, 'true');

  if (isDesktop()) {
    io.observe(videoBox);
  }

  trigger.addEventListener('mouseenter', () => {
    videoBox.dataset.hover = 'true';
    tryPlay(trigger);
  });

  trigger.addEventListener('mouseleave', () => {
    videoBox.dataset.hover = 'false';
  });
}

function scan(root, io) {
  if (!root) return;

  if (root instanceof HTMLElement && root.matches?.(TRIGGER_SELECTOR)) {
    setupTrigger(root, io);
  }

  root.querySelectorAll?.(TRIGGER_SELECTOR).forEach((trigger) => {
    setupTrigger(trigger, io);
  });
}

export function initCardHoverVideo() {
  if (started) return;
  started = true;

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        const videoBox = entry.target;

        if (!entry.isIntersecting || videoBox.dataset.loaded === 'true') return;
        if (!isDesktop()) return;

        createVideo(videoBox);
        obs.unobserve(videoBox);
      });
    },
    { threshold: 0.3 }
  );

  scan(document, io);

  const mq = window.matchMedia(DESKTOP_MQ);
  const onMqChange = () => {
    if (mq.matches) {
      syncObservers(io);
    } else {
      pauseAllVideos();
      syncObservers(io);
    }
  };

  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', onMqChange);
  } else if (typeof mq.addListener === 'function') {
    mq.addListener(onMqChange);
  }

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
