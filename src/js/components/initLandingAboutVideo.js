const RUTUBE_EMBED_SRC =
  'https://rutube.ru/play/embed/a9d830603f7ebac12de4e2be53f8d6e9/?autoplay=true';

function mountRutubeIframe(wrap) {
  if (wrap.querySelector('iframe')) return;

  const iframe = document.createElement('iframe');
  iframe.width = '720';
  iframe.height = '405';
  iframe.src = RUTUBE_EMBED_SRC;
  iframe.style.border = 'none';
  iframe.setAttribute(
    'allow',
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
  );
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('title', 'Видео на Rutube');
  wrap.appendChild(iframe);
}

function bindAboutVideoModal(videoRoot, wrap) {
  let wasOpen = false;
  const observer = new MutationObserver(() => {
    const open = videoRoot.classList.contains('is-open');
    if (open && !wasOpen) {
      mountRutubeIframe(wrap);
    }
    if (wasOpen && !open) {
      wrap.innerHTML = '';
    }
    wasOpen = open;
  });
  observer.observe(videoRoot, { attributes: true, attributeFilter: ['class'] });
}

export function initLandingAboutVideo() {
  const playBtn = document.querySelector('[data-about-video-play]');
  const videoRoot = document.querySelector('.landing-about-video-modal');
  const wrap = document.querySelector('[data-about-video-wrap]');

  if (!playBtn || !videoRoot || !wrap || typeof window.modal?.open !== 'function') {
    return;
  }

  bindAboutVideoModal(videoRoot, wrap);

  playBtn.addEventListener('click', () => {
    window.modal.open('about-video');
  });
}
