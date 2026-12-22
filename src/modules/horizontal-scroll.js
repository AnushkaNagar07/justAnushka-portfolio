export class HorizontalScrollEngine {
  constructor(options = {}) {
    this.viewport = options.viewport || document.querySelector('.horizontal-viewport');
    this.track = options.track || document.querySelector('.horizontal-track');
    this.panels = Array.from(document.querySelectorAll('.environment-panel'));
    this.progressBar = options.progressBar || document.querySelector('.scroll-thumb');
    this.milestones = Array.from(options.milestones || document.querySelectorAll('.nav-milestone'));
    this.mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));
    this.onUpdate = options.onUpdate || (() => {});
    this.onMilestoneChange = options.onMilestoneChange || (() => {});

    // Responsive breakpoint matching CSS (<= 960px switches to natural vertical flow)
    this.verticalMedia = window.matchMedia('(max-width: 960px)');
    this.isVertical = this.verticalMedia.matches;

    // Horizontal scroll physics
    this.currentX = 0;
    this.targetX = 0;
    this.maxScroll = 0;
    this.velocity = 0;
    this.ease = 0.085;
    this.isDragging = false;
    this.startX = 0;
    this.dragStartScrollX = 0;
    this.panelOffsets = [];

    this.activeMilestoneIdx = 0;
    this.rafId = null;

    this.init();
  }

  init() {
    this.handleModeChange = this.handleModeChange.bind(this);
    this.calculateBounds = this.calculateBounds.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onDragStart = this.onDragStart.bind(this);
    this.onDragMove = this.onDragMove.bind(this);
    this.onDragEnd = this.onDragEnd.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onVerticalScroll = this.onVerticalScroll.bind(this);
    this.render = this.render.bind(this);

    if (typeof this.verticalMedia.addEventListener === 'function') {
      this.verticalMedia.addEventListener('change', this.handleModeChange);
    } else if (typeof this.verticalMedia.addListener === 'function') {
      this.verticalMedia.addListener(this.handleModeChange);
    }

    this.calculateBounds();
    window.addEventListener('resize', this.calculateBounds);
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('scroll', this.onVerticalScroll, { passive: true });

    if (this.viewport) {
      this.viewport.addEventListener('mousedown', this.onDragStart);
      this.viewport.addEventListener('touchstart', this.onTouchStart, { passive: true });
    }
    window.addEventListener('mousemove', this.onDragMove);
    window.addEventListener('mouseup', this.onDragEnd);
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd);

    // Desktop milestone buttons
    this.milestones.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        this.scrollToMilestone(index);
      });
    });

    // Mobile drawer milestone buttons
    this.mobileLinks.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        this.scrollToMilestone(index);
        this.onMilestoneChange(index, true);
      });
    });

    // Timeline track direct click
    const scrollTrack = document.querySelector('.scroll-track');
    if (scrollTrack) {
      scrollTrack.addEventListener('click', (e) => {
        const rect = scrollTrack.getBoundingClientRect();
        const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (this.isVertical) {
          const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: clickRatio * maxY, behavior: 'smooth' });
        } else {
          this.targetX = clickRatio * this.maxScroll;
        }
      });
    }

    // Recompute offsets shortly after fonts/images settle
    window.addEventListener('load', this.calculateBounds, { once: true });

    this.render();
  }

  handleModeChange(e) {
    this.isVertical = e.matches;
    if (this.isVertical && this.track) {
      this.track.style.transform = '';
      this.velocity = 0;
      this.onVerticalScroll();
    } else {
      this.calculateBounds();
      const targetOffset = this.panelOffsets[this.activeMilestoneIdx] ?? 0;
      this.currentX = Math.min(this.maxScroll, targetOffset);
      this.targetX = this.currentX;
    }
  }

  calculateBounds() {
    if (!this.track || this.isVertical) return;
    this.maxScroll = Math.max(0, this.track.scrollWidth - window.innerWidth);
    this.panelOffsets = this.panels.map((panel) =>
      Math.min(this.maxScroll, Math.max(0, panel.offsetLeft))
    );
    this.targetX = Math.max(0, Math.min(this.maxScroll, this.targetX));
    this.currentX = Math.max(0, Math.min(this.maxScroll, this.currentX));
  }

  canScrollVerticallyInside(el, deltaY) {
    let node = el;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains('environment-panel')) {
        const overflows = node.scrollHeight > node.clientHeight + 2;
        if (!overflows) return false;
        if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 2) {
          return true;
        }
        if (deltaY < 0 && node.scrollTop > 2) {
          return true;
        }
        return false;
      }
      node = node.parentElement;
    }
    return false;
  }

  onWheel(e) {
    if (this.isVertical) return;

    // Allow native scrolling inside open dialogs
    if (e.target.closest('dialog[open]') || e.target.closest('.modal-inner-container')) {
      return;
    }

    // Allow vertical scroll inside a panel that genuinely needs it before advancing horizontally
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && this.canScrollVerticallyInside(e.target, e.deltaY)) {
      return;
    }

    e.preventDefault();

    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 1.25;
    this.targetX = Math.max(0, Math.min(this.maxScroll, this.targetX + delta));
  }

  onDragStart(e) {
    if (this.isVertical) return;
    if (
      e.target.closest('button') ||
      e.target.closest('a') ||
      e.target.closest('#guest-signature-canvas') ||
      e.target.closest('dialog') ||
      e.target.closest('.profile-card') ||
      e.target.closest('.contact-email-card')
    ) {
      return;
    }
    this.isDragging = true;
    this.startX = e.clientX;
    this.dragStartScrollX = this.targetX;
    document.body.style.cursor = 'grabbing';
  }

  onDragMove(e) {
    if (this.isVertical || !this.isDragging) return;
    const diff = (this.startX - e.clientX) * 1.4;
    this.targetX = Math.max(0, Math.min(this.maxScroll, this.dragStartScrollX + diff));
  }

  onDragEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    document.body.style.cursor = '';
  }

  onTouchStart(e) {
    if (this.isVertical) return;
    if (e.target.closest('#guest-signature-canvas') || e.target.closest('dialog')) return;
    if (e.touches.length === 1) {
      this.isDragging = true;
      this.startX = e.touches[0].clientX;
      this.dragStartScrollX = this.targetX;
    }
  }

  onTouchMove(e) {
    if (this.isVertical || !this.isDragging || e.touches.length !== 1) return;
    const diff = (this.startX - e.touches[0].clientX) * 1.4;
    this.targetX = Math.max(0, Math.min(this.maxScroll, this.dragStartScrollX + diff));
  }

  onTouchEnd() {
    this.isDragging = false;
  }

  onKeyDown(e) {
    if (document.querySelector('dialog[open]')) return;
    if (e.target.matches('input, textarea, select')) return;

    if (this.isVertical) {
      if (e.key === 'Home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'End') {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      this.targetX = Math.min(this.maxScroll, this.targetX + window.innerWidth * 0.5);
    } else if (e.key === 'ArrowLeft') {
      this.targetX = Math.max(0, this.targetX - window.innerWidth * 0.5);
    } else if (e.key === 'PageDown') {
      this.scrollToMilestone(Math.min(this.panels.length - 1, this.activeMilestoneIdx + 1));
    } else if (e.key === 'PageUp') {
      this.scrollToMilestone(Math.max(0, this.activeMilestoneIdx - 1));
    } else if (e.key === 'Home') {
      this.targetX = 0;
    } else if (e.key === 'End') {
      this.targetX = this.maxScroll;
    }
  }

  onVerticalScroll() {
    if (!this.isVertical) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, scrollTop / maxY));

    if (this.progressBar) {
      this.progressBar.style.width = `${progress * 100}%`;
    }

    // Track active section based on viewport midpoint
    const probe = scrollTop + window.innerHeight * 0.35;
    let activeIdx = 0;
    this.panels.forEach((panel, idx) => {
      if (panel.offsetTop <= probe) {
        activeIdx = idx;
      }
    });

    this.setActiveMilestone(activeIdx);
    this.onUpdate(progress, 0);
  }

  scrollToMilestone(index) {
    if (index < 0 || index >= this.panels.length) return;

    if (this.isVertical) {
      const panel = this.panels[index];
      if (panel) {
        const headerOffset = 64;
        const top = Math.max(0, panel.getBoundingClientRect().top + window.scrollY - headerOffset + 4);
        window.scrollTo({ top, behavior: 'smooth' });
      }
      return;
    }

    this.calculateBounds();
    const target = this.panelOffsets[index] ?? 0;
    this.targetX = Math.max(0, Math.min(this.maxScroll, target));
  }

  setActiveMilestone(idx) {
    if (idx === this.activeMilestoneIdx) return;
    this.activeMilestoneIdx = idx;

    this.milestones.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'true' : 'false');
    });

    this.mobileLinks.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'true' : 'false');
    });

    this.onMilestoneChange(idx, false);
  }

  render() {
    this.rafId = requestAnimationFrame(this.render);

    if (this.isVertical) return;

    const prevX = this.currentX;
    this.currentX += (this.targetX - this.currentX) * this.ease;
    this.velocity = this.currentX - prevX;

    // Gentle spatial velocity skew (Jesper Landberg-inspired, restrained for readability)
    const skew = Math.abs(this.velocity) < 0.05
      ? 0
      : Math.max(-2.6, Math.min(2.6, -this.velocity * 0.065));

    this.track.style.transform =
      skew === 0
        ? `translate3d(${-this.currentX.toFixed(2)}px, 0, 0)`
        : `translate3d(${-this.currentX.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(3)}deg)`;

    const progress = this.maxScroll > 0 ? this.currentX / this.maxScroll : 0;

    if (this.progressBar) {
      this.progressBar.style.width = `${progress * 100}%`;
    }

    // Closest panel offset for active indicator
    let closestIdx = 0;
    let minDistance = Infinity;
    this.panelOffsets.forEach((offset, idx) => {
      const dist = Math.abs(this.currentX - offset);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    this.setActiveMilestone(closestIdx);
    this.onUpdate(progress, this.velocity);
  }
}
