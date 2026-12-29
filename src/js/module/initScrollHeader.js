const HEADER_SELECTOR = '.js-header';
const SCROLL_CLASS = 'scroll';

let listenersBound = false;

function updateScrollClass() {
  const isScrolled = window.scrollY > 0;

  document.querySelectorAll(HEADER_SELECTOR).forEach((header) => {
    header.classList.toggle(SCROLL_CLASS, isScrolled);
  });
}

function handleScroll() {
  updateScrollClass();
}

function bindListeners() {
  if (listenersBound) return;

  listenersBound = true;
  window.addEventListener('scroll', handleScroll, { passive: true });
}

/**
 * Добавляет класс .scroll на .js-header при прокрутке страницы.
 * Безопасно для AJAX: повторный вызов не дублирует обработчики.
 *
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initScrollHeader(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const headers = scope.querySelectorAll(HEADER_SELECTOR);

  if (headers.length === 0) return false;

  bindListeners();
  updateScrollClass();

  return true;
}
