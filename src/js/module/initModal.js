let isInitialized = false;

export function initModal() {
  if (isInitialized) return;
  isInitialized = true;

  function openModal(modalId) {
    closeModal();

    const modal = document.getElementById(modalId);
    if (!modal) return;

    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollBarWidth > 0) {
      //document.body.style.paddingRight = scrollBarWidth + 'px';
    }

    modal.classList.add('show');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.classList.remove('show');
    });

    document.body.classList.remove('modal-open');
    document.body.style.paddingRight = '';
  }

  let isPointerDownOnOverlay = false;

  document.addEventListener('mousedown', function (e) {
    const modal = e.target.closest('.modal.show');
    isPointerDownOnOverlay = Boolean(modal && e.target === modal);
  });

  document.addEventListener('touchstart', function (e) {
    const modal = e.target.closest('.modal.show');
    isPointerDownOnOverlay = Boolean(modal && e.target === modal);
  }, { passive: true });

  // Открытие / закрытие (делегирование — работает и после AJAX)
  document.addEventListener('click', function (e) {
    const openButton = e.target.closest('.js-open-modal');
    if (openButton) {
      e.preventDefault();
      const modalId = openButton.getAttribute('data-modal');
      if (modalId) {
        openModal(modalId);
      }
      return;
    }

    const closeButton = e.target.closest('.js-close-modal');
    if (closeButton) {
      closeModal();
      return;
    }

    // Закрытие только если и mousedown, и click были на оверлее
    const modal = e.target.closest('.modal');
    if (modal && e.target === modal && isPointerDownOnOverlay) {
      closeModal();
    }

    isPointerDownOnOverlay = false;
  });

  // Закрытие по Esc
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // если нужно дергать извне
  window.modal = {
    open: openModal,
    close: closeModal
  };
}
