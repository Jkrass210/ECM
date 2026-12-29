/**
 * Анимация счётчиков в блоке .js-count.
 *
 * Разметка:
 *   <div class="count js-count">
 *     <article class="count__item js-count--item">
 *       <span class="hidden js-count--number">15<i>лет</i></span>
 *       <span class="visible js-count--number-count">0<i></i></span>
 *     </article>
 *   </div>
 *
 * Поведение:
 * - Когда .js-count на 50% попадает в область видимости — запускается отсчёт.
 * - Числа идут от 0 до целевого значения за 3 секунды с замедлением к концу.
 * - После завершения в <i> счётчика подставляется суффикс из целевого номера.
 */

const BLOCK_SELECTOR = '.js-count';
const ITEM_SELECTOR = '.js-count--item';
const TARGET_SELECTOR = '.js-count--number';
const COUNTER_SELECTOR = '.js-count--number-count';
const ANIMATION_DURATION = 3000;
const VISIBILITY_THRESHOLD = 0.5;

/**
 * easeOutCubic — быстрый старт, замедление к концу.
 * @param {number} t прогресс 0..1
 * @returns {number}
 */
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * @param {Element} targetEl
 * @returns {{ value: number, suffix: string } | null}
 */
function parseTarget(targetEl) {
  const suffixEl = targetEl.querySelector('i');
  const suffix = suffixEl ? suffixEl.textContent.trim() : '';
  const raw = targetEl.textContent.replace(suffix, '').replace(/\s+/g, '').replace('+', '');
  const value = parseInt(raw, 10);

  if (Number.isNaN(value)) return null;

  return { value, suffix };
}

/**
 * Возвращает текстовый узел числа перед <i>, создаёт при необходимости.
 * @param {Element} counterEl
 * @returns {Text}
 */
function getNumberTextNode(counterEl) {
  const first = counterEl.firstChild;

  if (first && first.nodeType === Node.TEXT_NODE) return first;

  const textNode = document.createTextNode('0');
  counterEl.insertBefore(textNode, counterEl.firstChild);
  return textNode;
}

/**
 * @param {Element} item
 */
function animateItem(item) {
  const targetEl = item.querySelector(TARGET_SELECTOR);
  const counterEl = item.querySelector(COUNTER_SELECTOR);

  if (!targetEl || !counterEl) return;

  const parsed = parseTarget(targetEl);
  if (!parsed) return;

  const { value: targetValue, suffix } = parsed;
  const numberNode = getNumberTextNode(counterEl);
  const suffixEl = counterEl.querySelector('i') || counterEl.appendChild(document.createElement('i'));
  const startTime = performance.now();

  const tick = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
    const eased = easeOutCubic(progress);
    const current = Math.round(targetValue * eased);

    numberNode.textContent = String(current);

    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }

    numberNode.textContent = String(targetValue);
    suffixEl.textContent = suffix;
  };

  requestAnimationFrame(tick);
}

/**
 * @param {Element} block
 */
function startBlock(block) {
  if (block.dataset.countAnimated === 'true') return;

  block.dataset.countAnimated = 'true';
  block.querySelectorAll(ITEM_SELECTOR).forEach(animateItem);
}

/**
 * @param {Document|Element} root
 * @returns {boolean}
 */
export function initCount(root = document) {
  const scope = root instanceof Document ? root : root;

  if (!scope?.querySelectorAll) return false;

  const blocks = scope.querySelectorAll(BLOCK_SELECTOR);

  if (blocks.length === 0) return false;

  if (!('IntersectionObserver' in window)) {
    blocks.forEach(startBlock);
    return true;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        startBlock(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: VISIBILITY_THRESHOLD }
  );

  blocks.forEach((block) => {
    if (block.dataset.countAnimated === 'true') return;
    observer.observe(block);
  });

  return true;
}
