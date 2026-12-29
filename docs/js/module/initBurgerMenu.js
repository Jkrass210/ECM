const BTN_SELECTOR = '.js-burger-btn';
const MENU_SELECTOR = '.js-burger-menu';
const HEADER_SELECTOR = '.header';
const ACTIVE_CLASS = 'active';

let listenersBound = false;

function getBurgerPair(btn) {
  if (!(btn instanceof Element)) return null;

  const header = btn.closest(HEADER_SELECTOR);
  if (!header) return null;

  const menu = header.querySelector(MENU_SELECTOR);
  if (!menu) return null;

  return { btn, menu };
}

function closeAllBurgerMenus() {
  document.querySelectorAll(`${BTN_SELECTOR}.${ACTIVE_CLASS}`).forEach((btn) => {
    btn.classList.remove(ACTIVE_CLASS);
  });

  document.querySelectorAll(`${MENU_SELECTOR}.${ACTIVE_CLASS}`).forEach((menu) => {
    menu.classList.remove(ACTIVE_CLASS);
  });
}

function toggleBurger(btn) {
  const pair = getBurgerPair(btn);
  if (!pair) return;

  const { btn: button, menu } = pair;
  const isActive = button.classList.contains(ACTIVE_CLASS);

  closeAllBurgerMenus();

  if (!isActive) {
    button.classList.add(ACTIVE_CLASS);
    menu.classList.add(ACTIVE_CLASS);
  }
}

function handleClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const btn = target.closest(BTN_SELECTOR);
  if (!btn) return;

  if (!getBurgerPair(btn)) return;

  event.preventDefault();
  toggleBurger(btn);
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    closeAllBurgerMenus();
  }
}

function bindListeners() {
  if (listenersBound) return;

  listenersBound = true;
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
}

/**
 * Инициализирует бургер-меню внутри root (document по умолчанию).
 * Безопасно для AJAX: повторный вызов не дублирует обработчики.
 *
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initBurgerMenu(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const buttons = scope.querySelectorAll(BTN_SELECTOR);

  if (buttons.length === 0) return false;

  let hasValidPair = false;

  buttons.forEach((btn) => {
    if (getBurgerPair(btn)) {
      hasValidPair = true;
      return;
    }

    console.warn(
      'initBurgerMenu: не найдены обязательные элементы (.js-burger-menu внутри .header)',
      btn
    );
  });

  if (!hasValidPair) return false;

  bindListeners();
  return true;
}
