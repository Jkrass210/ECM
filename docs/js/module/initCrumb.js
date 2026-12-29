/**
 * Усечение хлебных крошек .crumb__list до 2 строк с многоточием.
 *
 * Разметка:
 *   <div class="crumb__list">
 *     <a href="/" class="crumb__item">Главная</a>
 *     <a href="/" class="crumb__item">услуги</a>
 *     <span class="crumb__item">Текущая страница</span>
 *   </div>
 *
 * Поведение:
 * - Сначала укорачивается текст последнего пункта.
 * - Если не хватает — скрываются промежуточные ссылки (первая и последняя остаются).
 * - При resize пересчитывается.
 * - Безопасно для повторного вызова (AJAX).
 */

const LIST_SELECTOR = '.crumb__list';
const ITEM_SELECTOR = '.crumb__item';
const MAX_LINES = 2;
const ELLIPSIS = '...';
const RESIZE_DEBOUNCE_MS = 100;

let listenersBound = false;
let resizeTimer = 0;

/**
 * Реальная высота строки текста крошек (учитывает line-height: normal).
 * @param {Element} list
 * @returns {number}
 */
function measureLineHeight(list) {
  const item = list.querySelector(ITEM_SELECTOR);
  const source = item || list;
  const style = getComputedStyle(source);
  const parsed = parseFloat(style.lineHeight);

  if (!Number.isNaN(parsed)) return parsed;

  const probe = document.createElement('span');
  probe.textContent = 'A';
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = [
    'position:absolute',
    'left:-99999px',
    'top:0',
    'visibility:hidden',
    'white-space:nowrap',
    'pointer-events:none',
    `font:${style.font}`,
    `letter-spacing:${style.letterSpacing}`,
    `text-transform:${style.textTransform}`,
    `line-height:${style.lineHeight}`,
  ].join(';');

  document.body.appendChild(probe);
  const height = probe.offsetHeight;
  probe.remove();

  return height || parseFloat(style.fontSize) || 12;
}

/**
 * Считает визуальные строки только по текстовым узлам.
 * Игнорирует точки-разделители (::after), из‑за которых раньше
 * одна строка ошибочно считалась несколькими.
 * @param {Element} list
 * @returns {number}
 */
function getLineCount(list) {
  const tolerance = Math.max(measureLineHeight(list) * 0.5, 4);
  const lineTops = [];
  const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);

  let node = walker.nextNode();

  while (node) {
    if (node.textContent.replace(/\s+/g, '').length > 0) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = range.getClientRects();

      for (let i = 0; i < rects.length; i += 1) {
        const rect = rects[i];

        if (rect.width === 0 || rect.height === 0) continue;

        const isSameLine = lineTops.some((top) => Math.abs(top - rect.top) <= tolerance);

        if (!isSameLine) {
          lineTops.push(rect.top);
        }
      }
    }

    node = walker.nextNode();
  }

  return lineTops.length;
}

/**
 * @param {Element} list
 * @returns {boolean}
 */
function fitsInMaxLines(list) {
  return getLineCount(list) <= MAX_LINES;
}

/**
 * @param {Element} list
 */
function storeOriginals(list) {
  list.querySelectorAll(ITEM_SELECTOR).forEach((item) => {
    if (item.dataset.crumbOriginal == null) {
      item.dataset.crumbOriginal = item.textContent.replace(/\s+/g, ' ').trim();
    }
  });
}

/**
 * @param {Element} item
 */
function restoreItem(item) {
  item.style.display = '';
  item.removeAttribute('title');

  if (item.dataset.crumbOriginal != null) {
    item.textContent = item.dataset.crumbOriginal;
  }
}

/**
 * @param {Element} list
 */
function restore(list) {
  list.querySelectorAll(ITEM_SELECTOR).forEach(restoreItem);
}

/**
 * @param {Element} item
 * @param {string} text
 * @param {string} original
 */
function setItemText(item, text, original) {
  item.textContent = text;

  if (text !== original) {
    item.setAttribute('title', original);
  } else {
    item.removeAttribute('title');
  }
}

/**
 * Бинарный поиск максимальной длины текста последнего пункта, которая помещается в 2 строки.
 * @param {Element} list
 * @param {Element} lastItem
 * @param {string} original
 */
function truncateLastItem(list, lastItem, original) {
  if (fitsInMaxLines(list)) return;

  let low = 0;
  let high = original.length;
  let best = 0;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const nextText = mid > 0 ? `${original.slice(0, mid)}${ELLIPSIS}` : ELLIPSIS;

    setItemText(lastItem, nextText, original);

    if (fitsInMaxLines(list)) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const finalText = best > 0 ? `${original.slice(0, best)}${ELLIPSIS}` : ELLIPSIS;
  setItemText(lastItem, finalText, original);
}

/**
 * @param {Element} list
 */
function truncateList(list) {
  storeOriginals(list);
  restore(list);

  if (fitsInMaxLines(list)) return;

  const items = [...list.querySelectorAll(ITEM_SELECTOR)];
  if (items.length === 0) return;

  const lastItem = items[items.length - 1];
  const original = lastItem.dataset.crumbOriginal || '';

  truncateLastItem(list, lastItem, original);

  if (fitsInMaxLines(list) || items.length < 3) return;

  for (let i = items.length - 2; i >= 1; i -= 1) {
    items[i].style.display = 'none';
    restoreItem(lastItem);
    truncateLastItem(list, lastItem, original);

    if (fitsInMaxLines(list)) return;
  }
}

function truncateAll() {
  document.querySelectorAll(LIST_SELECTOR).forEach(truncateList);
}

function handleResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(truncateAll, RESIZE_DEBOUNCE_MS);
}

function bindListeners() {
  if (listenersBound) return;

  listenersBound = true;
  window.addEventListener('resize', handleResize);

  if (document.fonts?.ready) {
    document.fonts.ready.then(truncateAll).catch(() => {});
  }
}

/**
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initCrumb(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const lists = scope.querySelectorAll(LIST_SELECTOR);

  if (lists.length === 0) return false;

  lists.forEach(truncateList);
  bindListeners();

  return true;
}
