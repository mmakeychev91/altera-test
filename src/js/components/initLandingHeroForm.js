import flatpickr from 'flatpickr';
import { Russian } from 'flatpickr/dist/esm/l10n/ru.js';

const MIN_PARTICIPANTS = 4;

let documentListenersBound = false;

function closeDropdown(root) {
  const trigger = root.querySelector('[data-hero-dropdown-trigger]');
  const panel = root.querySelector('[data-hero-dropdown-panel]');
  root.classList.remove('is-open');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  if (panel) panel.hidden = true;
}

function closeAllDropdowns() {
  document.querySelectorAll('[data-hero-dropdown].is-open').forEach((root) => {
    closeDropdown(root);
  });
}

function bindDocumentListeners() {
  if (documentListenersBound) return;
  documentListenersBound = true;

  document.addEventListener('mousedown', (event) => {
    document.querySelectorAll('[data-hero-dropdown].is-open').forEach((root) => {
      if (!root.contains(event.target)) {
        closeDropdown(root);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeAllDropdowns();
  });
}

function setupLocationDropdown(form) {
  const root = form.querySelector('[data-hero-dropdown="location"]');
  if (!root) return;

  const trigger = root.querySelector('[data-hero-dropdown-trigger]');
  const panel = root.querySelector('[data-hero-dropdown-panel]');
  const hiddenInput = root.querySelector('.js-hero-location-value');
  const label = root.querySelector('[data-hero-location-label]');
  const defaultLabel = label ? label.textContent.trim() : '';

  panel?.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  trigger?.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !root.classList.contains('is-open');
    closeAllDropdowns();
    if (!willOpen) {
      closeDropdown(root);
      return;
    }
    root.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    if (panel) panel.hidden = false;
  });

  root.querySelectorAll('.landing-field__option').forEach((option) => {
    option.addEventListener('click', () => {
      const value = option.dataset.value || '';
      const text = option.textContent.trim();
      if (hiddenInput) hiddenInput.value = value;
      if (label) label.textContent = text || defaultLabel;
      closeDropdown(root);
      clearFieldError(root.querySelector('.js-valid-hero-location'));
    });
  });
}

function setupParticipantsDropdown(form) {
  const root = form.querySelector('[data-hero-dropdown="participants"]');
  if (!root) return;

  const trigger = root.querySelector('[data-hero-dropdown-trigger]');
  const panel = root.querySelector('[data-hero-dropdown-panel]');
  const label = root.querySelector('[data-hero-participants-label]');
  const countEl = root.querySelector('[data-hero-participants-count]');
  const checkboxes = root.querySelectorAll('.js-hero-participant');

  panel?.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  trigger?.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !root.classList.contains('is-open');
    closeAllDropdowns();
    if (!willOpen) {
      closeDropdown(root);
      return;
    }
    root.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    if (panel) panel.hidden = false;
  });

  function updateCount() {
    const n = Array.from(checkboxes).filter((cb) => cb.checked).length;
    if (countEl) {
      countEl.textContent = `Выбрано: ${n}. Нужно минимум ${MIN_PARTICIPANTS}.`;
    }
    if (label) {
      label.textContent = n > 0 ? `Участники: ${n}` : 'Участники';
    }
    if (n >= MIN_PARTICIPANTS) {
      clearFieldError(root.querySelector('.js-valid-hero-participants'));
    }
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', updateCount);
  });
  updateCount();
}

function setupDateField(form) {
  const field = form.querySelector('[data-hero-field="date"]');
  const input = form.querySelector('#hero-date-range');
  const trigger = form.querySelector('[data-hero-date-trigger]');
  const label = form.querySelector('[data-hero-date-label]');
  if (!field || !input || !trigger || !label) return;

  const fieldWrap = field.querySelector('.landing-field__field');
  if (!fieldWrap) return;

  const defaultLabel = label.textContent.trim();

  const fp = flatpickr(input, {
    mode: 'range',
    locale: Russian,
    dateFormat: 'd.m.Y',
    clickOpens: false,
    allowInput: false,
    positionElement: fieldWrap,
    appendTo: document.body,
    onOpen: () => {
      trigger.setAttribute('aria-expanded', 'true');
      field.classList.add('is-calendar-open');
    },
    onClose: () => {
      trigger.setAttribute('aria-expanded', 'false');
      field.classList.remove('is-calendar-open');
    },
    onChange: (selectedDates) => {
      if (selectedDates.length === 2) {
        const str = selectedDates.map((d) => fp.formatDate(d, 'd.m.Y')).join(' — ');
        label.textContent = str;
        clearFieldError(field.querySelector('.js-valid-hero-date'));
      } else if (selectedDates.length === 1) {
        label.textContent = `${fp.formatDate(selectedDates[0], 'd.m.Y')} — …`;
      } else {
        label.textContent = defaultLabel;
      }
    },
    onReady: (_dates, _str, instance) => {
      instance.calendarContainer.classList.add('landing-hero__flatpickr');
    },
  });

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    closeAllDropdowns();
    fp.toggle();
  });
}

function showFieldError(el, message) {
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

function clearFieldError(el) {
  if (!el) return;
  el.textContent = '';
  el.hidden = true;
}

function setupSubmit(form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const locationInput = form.querySelector('.js-hero-location-value');
    const dateInput = form.querySelector('#hero-date-range');
    const participantBoxes = form.querySelectorAll('.js-hero-participant');

    let valid = true;

    const locErr = form.querySelector('.js-valid-hero-location');
    if (!locationInput?.value) {
      showFieldError(locErr, 'Выберите локацию из списка.');
      valid = false;
    } else {
      clearFieldError(locErr);
    }

    const dateErr = form.querySelector('.js-valid-hero-date');
    const fpInstance = dateInput?._flatpickr;
    if (!fpInstance || fpInstance.selectedDates.length !== 2) {
      showFieldError(dateErr, 'Укажите диапазон дат (выберите две даты).');
      valid = false;
    } else {
      clearFieldError(dateErr);
    }

    const partErr = form.querySelector('.js-valid-hero-participants');
    const count = Array.from(participantBoxes).filter((cb) => cb.checked).length;
    if (count < MIN_PARTICIPANTS) {
      showFieldError(partErr, `Отметьте минимум ${MIN_PARTICIPANTS} участников.`);
      valid = false;
    } else {
      clearFieldError(partErr);
    }

    if (!valid) return;

    closeAllDropdowns();
    fpInstance.close();

    const heroRoot = form.closest('.landing-hero');
    if (heroRoot) {
      heroRoot.classList.remove('landing-hero--search-open');
      const searchOpenBtn = heroRoot.querySelector('[data-hero-search-open]');
      if (searchOpenBtn) searchOpenBtn.setAttribute('aria-expanded', 'false');
      const searchPanel = heroRoot.querySelector('[data-hero-search-panel]');
      if (searchPanel && window.matchMedia('(max-width: 1279px)').matches) {
        searchPanel.setAttribute('aria-hidden', 'true');
      }
      document.body.style.overflow = heroRoot.classList.contains('landing-hero--menu-open') ? 'hidden' : '';
    }

    const successRoot = document.querySelector('[data-modal-target="hero-booking-success"]');
    if (successRoot && typeof window.modal?.open === 'function') {
      window.modal.open('hero-booking-success');
    }
  });
}

export function initLandingHeroForm() {
  bindDocumentListeners();

  document.querySelectorAll('.landing-hero__search').forEach((form) => {
    setupLocationDropdown(form);
    setupParticipantsDropdown(form);
    setupDateField(form);
    setupSubmit(form);
  });
}
