export function initSwiper() {
  // Общие параметры для всех слайдеров
  const commonOptions = {};

  // Инициализация всех слайдеров с базовыми параметрами
  const sliders = document.querySelectorAll('.swiper-container');

  sliders.forEach((slider) => {
    // Проверка типа элемента
    if (slider instanceof HTMLElement) {
      // Уникальные параметры для каждого слайдера через класс
      let uniqueOptions = { ...commonOptions };

      if (slider.classList.contains('swiper-type-1')) {
        const swiperType1 = new Swiper(slider,
          uniqueOptions = {
            ...uniqueOptions,
            init: false,
            slidesPerView: 1,
            spaceBetween: 12,
            //observer: true,
            //observeParents: true,
            breakpoints: {
              650: {
                slidesPerView: 2,
              },
              1100: {
                slidesPerView: 3,
              },
            },
            navigation: {
              nextEl: slider.querySelector('.swiper-nav-type-1-btn.--next'),
              prevEl: slider.querySelector('.swiper-nav-type-1-btn.--prev'),
            },
            on: {
              init: function () {
                swiperType1.el.classList.remove('load');
              },
            },
          }
        );

        swiperType1.init();
        return;
      }

      if (slider.classList.contains('swiper-table-price')) {
        new Swiper(slider, {
          ...uniqueOptions,
          slidesPerView: 'auto',
          freeMode: true,
          watchOverflow: true,
          scrollbar: {
            el: slider.querySelector('.swiper-scrollbar'),
            draggable: true,
            hide: false,
          },
          on: {
            init: function () {
              slider.classList.remove('load');
            },
          },
        });
        return;
      }

      // Инициализируем слайдер с уникальными параметрами
      const swiper = new Swiper(slider, uniqueOptions);
    }
  });
}