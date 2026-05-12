// Utils
import { fixHeightOnResize } from './utils/fix-height-on-resize.js';

// Components
import Modal from './components/initModal.js';
import { initLandingHeroForm } from './components/initLandingHeroForm.js';
import { initLandingHeroMenu } from './components/initLandingHeroMenu.js';
import { initLandingHeroSearchScreen } from './components/initLandingHeroSearchScreen.js';
import { initLandingAboutVideo } from './components/initLandingAboutVideo.js';

document.addEventListener('DOMContentLoaded', function () {
  fixHeightOnResize();
  initLandingHeroForm();
  initLandingHeroMenu();
  initLandingHeroSearchScreen();
  initLandingAboutVideo();
});

// For Backend
window.modal = new Modal();
