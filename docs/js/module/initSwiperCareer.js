/**
 * Swiper карьеры: главный слайдер + превью (thumbs).
 *
 * Разметка:
 *   <div class="swiper-career-box">
 *     <div class="swiper-career-main swiper">...</div>
 *     <div class="swiper-career-preview swiper">...</div>
 *   </div>
 *
 * - .swiper-career-main — основной слайдер (fade + пагинация)
 * - .swiper-career-preview — превью / thumbs
 */

const BOX_SELECTOR = '.swiper-career-box';
const MAIN_SELECTOR = '.swiper-career-main';
const PREVIEW_SELECTOR = '.swiper-career-preview';
const PAGINATION_SELECTOR = '.swiper-pagination-type-1';

let observerStarted = false;

function isSwiperAlive(slider) {
  const instance = slider?.swiper;
  return Boolean(instance && instance.destroyed === false);
}

/**
 * Инициализирует career-слайдеры внутри заданного root (document по умолчанию).
 * Безопасно для AJAX: повторный вызов не ломает уже созданные инстансы.
 * @param {Document|Element} [root=document]
 */
export function initSwiperCareer(root = document) {
  const host = root instanceof Document ? root : root;
  if (!host?.querySelectorAll) return;

  const boxes = [];

  if (host instanceof HTMLElement && host.matches?.(BOX_SELECTOR)) {
    boxes.push(host);
  }

  host.querySelectorAll?.(BOX_SELECTOR).forEach((box) => {
    boxes.push(box);
  });

  boxes.forEach((box) => {
    if (!(box instanceof HTMLElement)) return;

    const main = box.querySelector(MAIN_SELECTOR);
    const preview = box.querySelector(PREVIEW_SELECTOR);

    if (!(main instanceof HTMLElement) || !(preview instanceof HTMLElement)) return;
    if (isSwiperAlive(main) || isSwiperAlive(preview)) return;

    const previewSwiper = new Swiper(preview, {
      slidesPerView: 5,
      spaceBetween: 10,
      watchSlidesProgress: true,
      slideToClickedSlide: true,
      on: {
        init: function () {
          preview.classList.remove('load');
        },
      },
    });

    // eslint-disable-next-line no-new
    new Swiper(main, {
      effect: 'fade',
      fadeEffect: {
        crossFade: true,
      },
      slidesPerView: 1,
      pagination: {
        el: main.querySelector(PAGINATION_SELECTOR),
        clickable: true,
      },
      thumbs: {
        swiper: previewSwiper,
      },
      on: {
        init: function () {
          main.classList.remove('load');
        },
      },
    });
  });
}

/**
 * Автоматически инициализирует career-слайдеры на динамически добавляемых DOM-узлах.
 * Вызывайте один раз при старте приложения.
 */
export function initSwiperCareerAuto() {
  if (observerStarted) return;
  observerStarted = true;

  initSwiperCareer(document);

  if (!('MutationObserver' in window)) return;

  const mo = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;

        if (node.matches?.(BOX_SELECTOR) || node.querySelector?.(BOX_SELECTOR)) {
          initSwiperCareer(node);
        }
      });
    }
  });

  mo.observe(document.documentElement, { childList: true, subtree: true });
}
