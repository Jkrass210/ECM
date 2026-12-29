import { testWebP } from './module/testWebP.js';
import { initDrop1 } from './module/initDrop1.js';
import { initBurgerMenu } from './module/initBurgerMenu.js';
import { initFormValidation } from './module/initFormValidation.js';
import { initModal } from './module/initModal.js';
import { initScrollHeader } from './module/initScrollHeader.js';
import { initLazyVideo } from './module/initLazyVideo.js';
import { initCardHoverVideo } from './module/initCardHoverVideo.js';
import { initVideoPlayer } from './module/initVideoPlayer.js';
import { initCount } from './module/initCount.js';
import { initFilterDropdown } from './module/initFilterDropdown.js';
import { initSwiperCareerAuto } from './module/initSwiperCareer.js';
import { initTabs1 } from './module/initTabs1.js';
import { initDropDown2 } from './module/initDropDown2.js';
import { initSwiper } from './module/swiper.js';
import { initCrumb } from './module/initCrumb.js';
/* import { initViewer } from './module/initViewer.js'; */


testWebP(function (support) {
  if (support == true) {
    document.querySelector('body').classList.add('webp');
    console.log("выполнился webp")
  } else {
    document.querySelector('body').classList.add('no-webp');
  }
});

initDrop1();
initBurgerMenu();
initFormValidation();
initModal();
initScrollHeader();
initLazyVideo();
initCardHoverVideo();
initVideoPlayer();
initCount();
initFilterDropdown();
initSwiperCareerAuto();
initTabs1();
initDropDown2();
initSwiper();
initCrumb();
/* initViewer(); */