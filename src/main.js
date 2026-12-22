import { PORTFOLIO_DATA } from './data/portfolio.js';
import { WebGLScene } from './modules/webgl-scene.js';
import { HorizontalScrollEngine } from './modules/horizontal-scroll.js';
import { OpeningSequence } from './modules/opening-sequence.js';
import { CharacterController } from './modules/character-controller.js';
import { AudioSystem } from './modules/audio-system.js';
import { ProjectModalController } from './modules/project-modal.js';
import { InteractiveLab } from './modules/interactive-lab.js';
import { CustomCursor } from './modules/custom-cursor.js';
import { CodingStatsService } from './modules/coding-stats.js';
import { ContactController } from './modules/contact-controller.js';
import {
  renderAboutSection,
  renderSkillsSection,
  renderCodingProfilesShell,
  updateProfileCard,
  renderProjectsSection,
  renderHobbiesSection,
  renderContactSection,
} from './modules/sections-renderer.js';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Sync metadata & hero identity from centralized data
  document.title = PORTFOLIO_DATA.meta.pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', PORTFOLIO_DATA.meta.metaDescription);

  const heroEyebrow = document.getElementById('hero-eyebrow');
  const heroAcademic = document.getElementById('hero-academic');
  const heroSupporting = document.getElementById('hero-supporting');
  const sigTop = document.getElementById('sig-cap-top');
  const sigBottom = document.getElementById('sig-cap-bottom');

  if (heroEyebrow) heroEyebrow.textContent = PORTFOLIO_DATA.identity.eyebrow;
  if (heroAcademic) heroAcademic.textContent = PORTFOLIO_DATA.identity.introAcademic;
  if (heroSupporting) heroSupporting.textContent = PORTFOLIO_DATA.identity.introSupporting;
  if (sigTop) sigTop.textContent = PORTFOLIO_DATA.identity.signatureCaptionTop;
  if (sigBottom) sigBottom.textContent = PORTFOLIO_DATA.identity.signatureCaptionBottom;

  // 1. Render all dynamic portfolio sections before binding controllers
  const modalController = new ProjectModalController();
  renderAboutSection();
  renderSkillsSection();
  renderCodingProfilesShell();
  renderProjectsSection((project) => {
    modalController.open(project);
    audioSystem.playGlassChime(440);
  });
  renderHobbiesSection();
  renderContactSection();

  // 2. Audio System
  const audioSystem = new AudioSystem();
  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioLabel = document.getElementById('audio-btn-label');

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const active = audioSystem.toggle();
      audioBtn.classList.toggle('active', active);
      audioBtn.setAttribute('aria-pressed', String(active));
      if (audioLabel) {
        audioLabel.textContent = active ? 'Ambient Active' : 'Ambient Sound';
      }
    });
  }

  // 3. WebGL 3D Background & Glass Shard Scattering
  const canvasEl = document.getElementById('webgl-canvas');
  const webglScene = new WebGLScene(canvasEl);

  // 4. Custom Kinetic Cursor (delegated events)
  new CustomCursor();

  // 5. Mobile Navigation Drawer
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const menuClose = document.getElementById('mobile-nav-close');
  const menuDrawer = document.getElementById('mobile-nav-drawer');
  const menuBackdrop = document.getElementById('mobile-nav-backdrop');

  function setMobileMenuOpen(open) {
    if (!menuDrawer || !menuBackdrop || !menuToggle) return;
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuBackdrop.hidden = !open;
    document.body.classList.toggle('mobile-menu-open', open);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuDrawer?.classList.contains('open');
      setMobileMenuOpen(!isOpen);
    });
  }
  if (menuClose) menuClose.addEventListener('click', () => setMobileMenuOpen(false));
  if (menuBackdrop) menuBackdrop.addEventListener('click', () => setMobileMenuOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuDrawer?.classList.contains('open')) {
      setMobileMenuOpen(false);
    }
  });

  // 6. Horizontal Scroll Engine (switches cleanly to vertical flow <= 960px)
  const scrollEngine = new HorizontalScrollEngine({
    onUpdate: (progress, velocity) => {
      webglScene.updateScroll(progress, velocity);
    },
    onMilestoneChange: (_idx, fromMobileClick) => {
      if (fromMobileClick) setMobileMenuOpen(false);
    },
  });

  // 7. Character Controller & Shard Burst
  const characterCard = document.getElementById('character-card');
  new CharacterController(characterCard, () => {
    webglScene.triggerShatterExplosion();
    audioSystem.playGlassChime(659.25);
  });

  // 8. Preserved Guest Signature Pad
  new InteractiveLab(audioSystem, webglScene);

  // 9. Contact Copy Email Controller
  new ContactController(PORTFOLIO_DATA.contact.email);

  // 10. HUD & Section Quick Navigation
  const shatterBtn = document.getElementById('shatter-now-btn');
  if (shatterBtn) {
    shatterBtn.addEventListener('click', () => {
      webglScene.triggerShatterExplosion();
      audioSystem.playShatterChord();
    });
  }

  const brandLogo = document.getElementById('brand-logo');
  if (brandLogo) {
    brandLogo.addEventListener('click', () => scrollEngine.scrollToMilestone(0));
  }

  const btnAbout = document.getElementById('btn-explore-about');
  if (btnAbout) {
    btnAbout.addEventListener('click', () => scrollEngine.scrollToMilestone(1));
  }

  const btnProfiles = document.getElementById('btn-explore-profiles');
  if (btnProfiles) {
    btnProfiles.addEventListener('click', () => scrollEngine.scrollToMilestone(3));
  }

  const btnReturn = document.getElementById('btn-return-origin');
  if (btnReturn) {
    btnReturn.addEventListener('click', () => {
      scrollEngine.scrollToMilestone(0);
      webglScene.triggerShatterExplosion();
      audioSystem.playGlassChime(523.25);
    });
  }

  // 11. Coding Statistics — loaded asynchronously without blocking intro sequence
  const statsService = new CodingStatsService();
  const refreshBtn = document.getElementById('refresh-stats-btn');

  async function fetchAllStats(forceRefresh = false) {
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.classList.add('is-spinning');
    }
    await statsService.loadAll((profile, payload) => {
      updateProfileCard(profile, payload);
    }, forceRefresh);
    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove('is-spinning');
    }
    scrollEngine.calculateBounds();
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      fetchAllStats(true);
    });
  }

  // Start non-blocking fetch after first paint
  setTimeout(() => {
    fetchAllStats(false);
  }, 50);

  // 12. Preserved 6-Step Opening Sequence
  new OpeningSequence(() => {
    scrollEngine.calculateBounds();
    audioSystem.playGlassChime(523.25);
  });
});
