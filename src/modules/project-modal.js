import { getIcon } from './icons.js';

function sanitizeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:)/i.test(raw)) return raw;
  return '';
}

export class ProjectModalController {
  constructor() {
    this.dialog = document.getElementById('case-study-modal');
    this.closeBtn = this.dialog?.querySelector('.modal-close-btn');
    this.secondaryCloseBtn = this.dialog?.querySelector('[data-close-modal]');

    this.titleEl = document.getElementById('modal-title');
    this.domainEl = document.getElementById('modal-domain');
    this.yearEl = document.getElementById('modal-year');
    this.descEl = document.getElementById('modal-desc');
    this.stackEl = document.getElementById('modal-stack');
    this.statusEl = document.getElementById('modal-status');
    this.actionsEl = document.getElementById('modal-actions');
    this.heroWrap = document.getElementById('modal-hero-media');
    this.canvasHero = document.getElementById('modal-canvas');
    this.imageHero = document.getElementById('modal-image');

    this.init();
  }

  init() {
    if (!this.dialog) return;

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }
    if (this.secondaryCloseBtn) {
      this.secondaryCloseBtn.addEventListener('click', () => this.close());
    }

    // Route native cancel (Escape) through animated top-layer exit
    this.dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.close();
    });

    // Backdrop click to close
    this.dialog.addEventListener('click', (e) => {
      const rect = this.dialog.getBoundingClientRect();
      const inside =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inside) {
        this.close();
      }
    });
  }

  open(project) {
    if (!this.dialog || !project) return;

    if (this.titleEl) this.titleEl.textContent = project.title || 'Project Details';
    if (this.domainEl) this.domainEl.textContent = project.featured ? 'Featured Project' : 'Project';
    if (this.yearEl) this.yearEl.textContent = project.status || 'Published';
    if (this.descEl) {
      this.descEl.textContent = project.detailedDescription || project.description || '';
    }

    const techs = Array.isArray(project.technologies) ? project.technologies.filter(Boolean) : [];
    if (this.stackEl) {
      this.stackEl.textContent = techs.length > 0 ? techs.join(', ') : 'Not specified yet';
    }
    if (this.statusEl) {
      this.statusEl.textContent = project.status || 'Published';
    }

    // Safe project hero image or procedural porcelain header
    const safeImg = sanitizeUrl(project.image) || (String(project.image || '').startsWith('/') ? project.image : '');
    if (safeImg && this.imageHero && this.canvasHero) {
      this.imageHero.src = safeImg;
      this.imageHero.alt = `${project.title} preview`;
      this.imageHero.hidden = false;
      this.canvasHero.hidden = true;
    } else if (this.canvasHero && this.imageHero) {
      this.imageHero.hidden = true;
      this.canvasHero.hidden = false;
      this.drawHeroCanvas(['#4D83B5', '#9BCBE8', '#EFA7BB']);
    }

    // Only show real links — never href="#"
    if (this.actionsEl) {
      const ghUrl = sanitizeUrl(project.githubUrl);
      const liveUrl = sanitizeUrl(project.liveUrl);
      const parts = [];

      if (ghUrl) {
        parts.push(
          `<a class="btn-primary btn-compact" href="${ghUrl}" target="_blank" rel="noopener noreferrer">
            <span class="icon-xs">${getIcon('github')}</span>
            <span>View on GitHub</span>
          </a>`
        );
      }
      if (liveUrl) {
        parts.push(
          `<a class="btn-secondary btn-compact" href="${liveUrl}" target="_blank" rel="noopener noreferrer">
            <span>Live Demo</span>
            <span class="icon-xs">${getIcon('external')}</span>
          </a>`
        );
      }
      parts.push(
        `<button type="button" class="btn-secondary btn-compact" data-modal-done>Close Details</button>`
      );

      this.actionsEl.innerHTML = parts.join('');
      const doneBtn = this.actionsEl.querySelector('[data-modal-done]');
      if (doneBtn) doneBtn.addEventListener('click', () => this.close());
    }

    this.dialog.showModal();
  }

  supportsTopLayerExit() {
    if (!window.CSS?.supports?.('overlay', 'auto') || !window.CSS?.supports?.('transition-behavior', 'allow-discrete')) {
      return false;
    }
    return false; // Use consistent data-closing fallback across all browsers
  }

  async close() {
    if (!this.dialog || !this.dialog.open) return;

    this.dialog.setAttribute('data-closing', '');
    const animations = this.dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 420)),
      ]);
    }
    if (!this.dialog.hasAttribute('data-closing')) return;
    this.dialog.removeAttribute('data-closing');
    this.dialog.close();
  }

  drawHeroCanvas(palette) {
    if (!this.canvasHero) return;
    const ctx = this.canvasHero.getContext('2d');
    const w = (this.canvasHero.width = this.canvasHero.offsetWidth || 800);
    const h = (this.canvasHero.height = this.canvasHero.offsetHeight || 220);

    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette[0] || '#4D83B5');
    grad.addColorStop(0.5, palette[1] || '#9BCBE8');
    grad.addColorStop(1, palette[2] || '#EFA7BB');

    ctx.save();
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.2 + i * 50, 0);
      ctx.lineTo(w * 0.6 + i * 40, h);
      ctx.lineTo(w * 0.4 + i * 30, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = palette[0] || '#4D83B5';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.4;
    for (let r = 28; r < 180; r += 34) {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
