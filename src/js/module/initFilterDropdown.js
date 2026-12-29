const DROPDOWN_SELECTOR = '.js-filter-dropdown';
const BTN_SELECTOR = '.js-filter-dropdown--btn';
const LIST_SELECTOR = '.js-filter-dropdown--list';
const LINK_SELECTOR = '.js-filter-dropdown--link';
const BTN_TEXT_SELECTOR = '.text';
const ACTIVE_CLASS = 'active';
const DISABLED_CLASS = 'disabled';

let listenersBound = false;

function normalizeText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function hasRequiredElements(dropdown) {
  return Boolean(
    dropdown.querySelector(BTN_SELECTOR) &&
    dropdown.querySelector(LIST_SELECTOR)
  );
}

function getButtonTextEl(dropdown) {
  const btn = dropdown.querySelector(BTN_SELECTOR);
  if (!btn) return null;
  return btn.querySelector(BTN_TEXT_SELECTOR);
}

function syncDisabledLinks(dropdown) {
  const textEl = getButtonTextEl(dropdown);
  if (!textEl) return;

  const currentText = normalizeText(textEl.textContent);

  dropdown.querySelectorAll(LINK_SELECTOR).forEach((link) => {
    const isMatch = normalizeText(link.textContent) === currentText;
    link.classList.toggle(DISABLED_CLASS, isMatch);
  });
}

function closeAllDropdowns() {
  document.querySelectorAll(`${DROPDOWN_SELECTOR}.${ACTIVE_CLASS}`).forEach((dropdown) => {
    dropdown.classList.remove(ACTIVE_CLASS);
  });
}

function handleClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const btn = target.closest(BTN_SELECTOR);
  if (btn) {
    const dropdown = btn.closest(DROPDOWN_SELECTOR);
    if (!dropdown || !hasRequiredElements(dropdown)) return;

    syncDisabledLinks(dropdown);

    const isActive = dropdown.classList.contains(ACTIVE_CLASS);
    closeAllDropdowns();

    if (!isActive) {
      dropdown.classList.add(ACTIVE_CLASS);
    }

    return;
  }

  const link = target.closest(LINK_SELECTOR);
  if (link) {
    const dropdown = link.closest(DROPDOWN_SELECTOR);
    if (!dropdown) return;

    const textEl = getButtonTextEl(dropdown);
    if (textEl) {
      textEl.textContent = normalizeText(link.textContent);
    }

    syncDisabledLinks(dropdown);
    dropdown.classList.remove(ACTIVE_CLASS);
    return;
  }

  if (!target.closest(LIST_SELECTOR)) {
    closeAllDropdowns();
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    closeAllDropdowns();
  }
}

function bindListeners() {
  if (listenersBound) return;

  listenersBound = true;
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
}

/**
 * Инициализирует filter-dropdown внутри root (document по умолчанию).
 * Безопасно для AJAX: повторный вызов не дублирует обработчики.
 *
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initFilterDropdown(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const dropdowns = scope.querySelectorAll(DROPDOWN_SELECTOR);

  if (dropdowns.length === 0) return false;

  let hasValidDropdown = false;

  dropdowns.forEach((dropdown) => {
    if (!hasRequiredElements(dropdown)) {
      console.warn(
        'initFilterDropdown: не найдены обязательные элементы (.js-filter-dropdown--btn / .js-filter-dropdown--list)',
        dropdown
      );
      return;
    }

    hasValidDropdown = true;
    syncDisabledLinks(dropdown);
  });

  if (!hasValidDropdown) return false;

  bindListeners();
  return true;
}
