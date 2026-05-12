/**
 * Полноэкранная панель подбора тура (≤1279px): как выезд меню бургер.
 * На десктопе панель в потоке, кнопка открытия скрыта.
 * @param {HTMLElement} root
 */
function isSearchOverlayViewport() {
  return window.matchMedia('(max-width: 1279px)').matches;
}

function syncSearchPanelAria(panel, isOpen) {
  if (!panel) return;
  if (isSearchOverlayViewport()) {
    panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  } else {
    panel.removeAttribute('aria-hidden');
  }
}

function syncBodyScroll(root) {
  document.body.style.overflow =
    root.classList.contains('landing-hero--search-open') || root.classList.contains('landing-hero--menu-open')
      ? 'hidden'
      : '';
}

function bindHeroSearchScreen(root) {
  const openBtn = root.querySelector('[data-hero-search-open]');
  const closeBtn = root.querySelector('[data-hero-search-close]');
  const panel = root.querySelector('[data-hero-search-panel]');
  const menuOpenBtn = root.querySelector('[data-hero-menu-open]');
  const backdrop = root.querySelector('[data-hero-menu-backdrop]');

  if (!openBtn || !panel) {
    return;
  }

  const setOpen = (isOpen) => {
    if (isOpen) {
      root.classList.remove('landing-hero--menu-open');
      if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
      if (backdrop) backdrop.setAttribute('aria-hidden', 'true');
    }
    root.classList.toggle('landing-hero--search-open', isOpen);
    openBtn.setAttribute('aria-expanded', String(isOpen));
    syncSearchPanelAria(panel, isOpen);
    syncBodyScroll(root);
  };

  openBtn.addEventListener('click', () => {
    setOpen(!root.classList.contains('landing-hero--search-open'));
  });

  closeBtn?.addEventListener('click', () => {
    setOpen(false);
  });

  panel.addEventListener('click', (event) => {
    if (event.target === panel) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('landing-hero--search-open')) {
      setOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (!isSearchOverlayViewport() && root.classList.contains('landing-hero--search-open')) {
      setOpen(false);
    } else {
      syncSearchPanelAria(panel, root.classList.contains('landing-hero--search-open'));
    }
  });

  syncSearchPanelAria(panel, false);
}

export function initLandingHeroSearchScreen() {
  document.querySelectorAll('.landing-hero').forEach(bindHeroSearchScreen);
}
