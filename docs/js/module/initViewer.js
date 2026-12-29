/**
 * Оверлей-просмотрщик изображений и PDF.
 *
 * Разметка:
 *   <a href="files/doc.pdf" data-viewer="gallery">...</a>
 *
 * Поведение:
 * - Клик по [data-viewer] открывает оверлей вместо перехода по href.
 * - Значение атрибута — имя группы; внутри группы работают стрелки и ← / →.
 * - Изображения рендерятся через <img>, PDF — через <iframe>.
 * - Закрытие: кнопка, клик по фону, Escape.
 */

const TRIGGER_SELECTOR = '[data-viewer]';
const OPEN_CLASS = 'is-open';
const BODY_LOCK_CLASS = 'modal-open';
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif', 'bmp'];
const PDF_EXT = ['pdf'];
const SPRITE = 'img/sprite.svg';

let isInitialized = false;
let overlay = null;
let contentEl = null;
let closeBtn = null;
let prevBtn = null;
let nextBtn = null;
let currentGroup = [];
let currentIndex = 0;
let lastTrigger = null;
let isPointerDownOnOverlay = false;

/**
 * @param {string} href
 * @returns {string}
 */
function getExtension(href) {
  const path = String(href || '').split('?')[0].split('#')[0];
  const last = path.split('.').pop();
  return last && last !== path ? last.toLowerCase() : '';
}

/**
 * @param {string} href
 * @returns {'image' | 'pdf' | 'unknown'}
 */
function getSourceType(href) {
  const ext = getExtension(href);

  if (IMAGE_EXT.includes(ext)) return 'image';
  if (PDF_EXT.includes(ext)) return 'pdf';
  return 'unknown';
}

/**
 * @param {Element} trigger
 * @returns {string}
 */
function getTitle(trigger) {
  const name = trigger.querySelector('.name');
  const text = name ? name.textContent.trim() : '';

  return text || trigger.getAttribute('title') || 'Просмотр файла';
}

/**
 * @param {string} symbolId
 * @param {number} width
 * @param {number} height
 * @returns {SVGSVGElement}
 */
function createIcon(symbolId, width, height) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `${SPRITE}#${symbolId}`);
  svg.appendChild(use);

  return svg;
}

/**
 * @param {string} className
 * @param {string} label
 * @returns {HTMLButtonElement}
 */
function createButton(className, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `btn-reset ${className}`;
  button.setAttribute('aria-label', label);
  return button;
}

function createOverlay() {
  overlay = document.createElement('div');
  overlay.className = 'viewer';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Просмотр файла');
  overlay.setAttribute('aria-hidden', 'true');

  closeBtn = createButton('viewer__close', 'Закрыть');
  closeBtn.appendChild(createIcon('close', 32, 32));

  prevBtn = createButton('viewer__prev', 'Предыдущий файл');
  prevBtn.appendChild(createIcon('arrowNavPrev', 28, 28));

  nextBtn = createButton('viewer__next', 'Следующий файл');
  nextBtn.appendChild(createIcon('arrowNavNext', 28, 28));

  contentEl = document.createElement('div');
  contentEl.className = 'viewer__content';

  overlay.append(closeBtn, prevBtn, nextBtn, contentEl);
  document.body.appendChild(overlay);
}

/**
 * @returns {boolean}
 */
function isOpen() {
  return Boolean(overlay && overlay.classList.contains(OPEN_CLASS));
}

function updateNav() {
  const hasGroup = currentGroup.length > 1;

  prevBtn.hidden = !hasGroup;
  nextBtn.hidden = !hasGroup;
  prevBtn.setAttribute('aria-hidden', hasGroup ? 'false' : 'true');
  nextBtn.setAttribute('aria-hidden', hasGroup ? 'false' : 'true');
  overlay.classList.toggle('viewer--single', !hasGroup);
}

/**
 * @param {number} index
 */
function renderSource(index) {
  const trigger = currentGroup[index];
  if (!trigger) return;

  const href = trigger.getAttribute('href') || '';
  const type = getSourceType(href);
  const title = getTitle(trigger);

  overlay.setAttribute('aria-label', title);
  contentEl.replaceChildren();

  if (type === 'pdf') {
    const frame = document.createElement('iframe');
    frame.className = 'viewer__frame';
    frame.src = href;
    frame.title = title;
    frame.setAttribute('width', '1920');
    frame.setAttribute('height', '1080');
    frame.setAttribute('allowfullscreen', '');
    contentEl.appendChild(frame);
    overlay.classList.add('viewer--pdf');
    overlay.classList.remove('viewer--image');
    return;
  }

  const image = document.createElement('img');
  image.className = 'viewer__image';
  image.src = href;
  image.alt = title;
  contentEl.appendChild(image);
  overlay.classList.add('viewer--image');
  overlay.classList.remove('viewer--pdf');
}

/**
 * @param {number} index
 */
function showIndex(index) {
  if (!currentGroup.length) return;

  const total = currentGroup.length;
  currentIndex = ((index % total) + total) % total;
  renderSource(currentIndex);
  updateNav();
}

/**
 * @param {HTMLElement} trigger
 */
function openViewer(trigger) {
  const groupName = trigger.getAttribute('data-viewer');
  if (groupName === null) return;

  const href = trigger.getAttribute('href');
  if (!href) return;

  lastTrigger = trigger;
  currentGroup = Array.from(document.querySelectorAll(TRIGGER_SELECTOR)).filter(
    (item) => item.getAttribute('data-viewer') === groupName
  );

  const index = currentGroup.indexOf(trigger);
  showIndex(index === -1 ? 0 : index);

  overlay.classList.add(OPEN_CLASS);
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add(BODY_LOCK_CLASS);
  closeBtn.focus();
}

function closeViewer() {
  if (!isOpen()) return;

  overlay.classList.remove(OPEN_CLASS);
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove(BODY_LOCK_CLASS);
  contentEl.replaceChildren();
  currentGroup = [];
  currentIndex = 0;

  if (lastTrigger && typeof lastTrigger.focus === 'function') {
    lastTrigger.focus();
  }
}

/**
 * @returns {HTMLElement[]}
 */
function getFocusableButtons() {
  return [closeBtn, prevBtn, nextBtn].filter((button) => !button.hidden);
}

export function initViewer() {
  if (isInitialized) return;
  isInitialized = true;

  createOverlay();

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest(TRIGGER_SELECTOR);

    if (trigger) {
      event.preventDefault();
      openViewer(trigger);
      return;
    }

    if (!isOpen()) return;

    if (event.target.closest('.viewer__close')) {
      closeViewer();
      return;
    }

    if (event.target.closest('.viewer__prev')) {
      showIndex(currentIndex - 1);
      return;
    }

    if (event.target.closest('.viewer__next')) {
      showIndex(currentIndex + 1);
      return;
    }

    if (event.target === overlay && isPointerDownOnOverlay) {
      closeViewer();
    }

    isPointerDownOnOverlay = false;
  });

  overlay.addEventListener('mousedown', (event) => {
    isPointerDownOnOverlay = event.target === overlay;
  });

  overlay.addEventListener('touchstart', (event) => {
    isPointerDownOnOverlay = event.target === overlay;
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeViewer();
      return;
    }

    if (event.key === 'ArrowLeft' && currentGroup.length > 1) {
      event.preventDefault();
      showIndex(currentIndex - 1);
      return;
    }

    if (event.key === 'ArrowRight' && currentGroup.length > 1) {
      event.preventDefault();
      showIndex(currentIndex + 1);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusableButtons();
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !overlay.contains(active))) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && (active === last || !overlay.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}
