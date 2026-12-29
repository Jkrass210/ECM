const DROPDOWN_SELECTOR = '.js-dropDown2';
const BTN_SELECTOR = '.js-dropDown2-btn';
const LIST_SELECTOR = '.js-dropDown2-list';
const OPTION_SELECTOR = '.js-dropDown2-option-btn';
const BTN_TEXT_SELECTOR = '.text';
const ACTIVE_CLASS = 'active';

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

    const isActive = dropdown.classList.contains(ACTIVE_CLASS);
    closeAllDropdowns();

    if (!isActive) {
      dropdown.classList.add(ACTIVE_CLASS);
    }

    return;
  }

  const option = target.closest(OPTION_SELECTOR);
  if (option) {
    const dropdown = option.closest(DROPDOWN_SELECTOR);
    if (!dropdown) return;

    const optionTextEl = option.querySelector(BTN_TEXT_SELECTOR);
    const btnTextEl = getButtonTextEl(dropdown);

    if (optionTextEl && btnTextEl) {
      btnTextEl.textContent = normalizeText(optionTextEl.textContent);
    }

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
 * Инициализирует dropDown-type-2 внутри root (document по умолчанию).
 * Безопасно для AJAX: повторный вызов не дублирует обработчики.
 *
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initDropDown2(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const dropdowns = scope.querySelectorAll(DROPDOWN_SELECTOR);

  if (dropdowns.length === 0) return false;

  let hasValidDropdown = false;

  dropdowns.forEach((dropdown) => {
    if (hasRequiredElements(dropdown)) {
      hasValidDropdown = true;
      return;
    }

    console.warn(
      'initDropDown2: не найдены обязательные элементы (.js-dropDown2-btn / .js-dropDown2-list)',
      dropdown
    );
  });

  if (!hasValidDropdown) return false;

  bindListeners();
  return true;
}
