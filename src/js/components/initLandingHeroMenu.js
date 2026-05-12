/**
 * Мобильное меню hero: бургер, выезд `nav`, затемнение, Escape / клик по фону.
 * @param {HTMLElement} root
 */
function bindHeroMenu(root) {
  const openBtn = root.querySelector('[data-hero-menu-open]');
  const backdrop = root.querySelector('[data-hero-menu-backdrop]');
  const closeBtn = root.querySelector('[data-hero-menu-close]');
  const nav = root.querySelector('#landing-hero-nav');

  if (!openBtn || !nav) {
    return;
  }

  const setOpen = (isOpen) => {
    if (isOpen) {
      root.classList.remove('landing-hero--search-open');
      const searchOpenBtn = root.querySelector('[data-hero-search-open]');
      if (searchOpenBtn) searchOpenBtn.setAttribute('aria-expanded', 'false');
    }
    root.classList.toggle('landing-hero--menu-open', isOpen);
    openBtn.setAttribute('aria-expanded', String(isOpen));
    if (backdrop) {
      backdrop.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }
    document.body.style.overflow =
      isOpen || root.classList.contains('landing-hero--search-open') ? 'hidden' : '';
  };

  openBtn.addEventListener('click', () => {
    setOpen(!root.classList.contains('landing-hero--menu-open'));
  });

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      setOpen(false);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      setOpen(false);
    });
  }

  nav.addEventListener('click', (event) => {
    if (event.target === nav) {
      setOpen(false);
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('landing-hero--menu-open')) {
      setOpen(false);
    }
  });
}

export function initLandingHeroMenu() {
  document.querySelectorAll('.landing-hero').forEach(bindHeroMenu);
}
