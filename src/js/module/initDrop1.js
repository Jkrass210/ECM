const DROPDOWN_SELECTOR = '.dropDown-type-1';
const BTN_SELECTOR = '.dropDown-type-1__btn';
const LIST_SELECTOR = '.dropDown-type-1__list';
const LINK_SELECTOR = '.dropDown-type-1__link';
const ACTIVE_CLASS = 'active';

let listenersBound = false;

function hasRequiredElements(dropdown) {
  return Boolean(
    dropdown.querySelector(BTN_SELECTOR) &&
    dropdown.querySelector(LIST_SELECTOR)
  );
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

  const link = target.closest(LINK_SELECTOR);
  if (link) {
    const dropdown = link.closest(DROPDOWN_SELECTOR);
    if (dropdown) {
      dropdown.classList.remove(ACTIVE_CLASS);
    }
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
 * Инициализирует dropDown-type-1 внутри root (document по умолчанию).
 * Безопасно для AJAX: повторный вызов не дублирует обработчики.
 *
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initDrop1(root = document) {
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
      'initDrop1: не найдены обязательные элементы (.dropDown-type-1__btn / .dropDown-type-1__list)',
      dropdown
    );
  });

  if (!hasValidDropdown) return false;

  bindListeners();
  return true;
}
