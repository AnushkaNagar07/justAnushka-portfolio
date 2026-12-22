export class CustomCursor {
  constructor() {
    this.dot = document.querySelector('.cursor-dot');
    this.follower = document.querySelector('.cursor-follower');

    this.mouse = { x: -100, y: -100 };
    this.followerPos = { x: -100, y: -100 };
    this.dotScale = 1;

    this.init();
  }

  init() {
    if (!this.dot || !this.follower) return;

    // Hide custom cursor on touch/coarse pointer devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.dot.style.display = 'none';
      this.follower.style.display = 'none';
      return;
    }

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.updateDotTransform();
    });

    this.setupDelegatedInteractivity();
    this.render();
  }

  updateDotTransform() {
    this.dot.style.transform = `translate3d(${this.mouse.x}px, ${this.mouse.y}px, 0) translate(-50%, -50%) scale(${this.dotScale})`;
  }

  setupDelegatedInteractivity() {
    document.addEventListener('pointerover', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      if (target.closest('.shatter-trigger, .character-card-container')) {
        this.follower.classList.add('hovering-interactive');
        this.follower.classList.remove('hovering-card');
        this.follower.textContent = 'SHATTER';
        this.dotScale = 1.25;
        this.updateDotTransform();
      } else if (target.closest('.work-card')) {
        this.follower.classList.add('hovering-card');
        this.follower.classList.remove('hovering-interactive');
        this.follower.textContent = 'VIEW';
        this.dotScale = 1.2;
        this.updateDotTransform();
      } else if (target.closest('button, a, .contact-row, .profile-card, .skill-item-tile')) {
        this.follower.classList.remove('hovering-card', 'hovering-interactive');
        this.follower.textContent = '';
        this.dotScale = 1.45;
        this.updateDotTransform();
      }
    });

    document.addEventListener('pointerout', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const interactive = target.closest(
        '.shatter-trigger, .character-card-container, .work-card, button, a, .contact-row, .profile-card, .skill-item-tile'
      );
      if (interactive && !interactive.contains(e.relatedTarget)) {
        this.follower.classList.remove('hovering-card', 'hovering-interactive');
        this.follower.textContent = '';
        this.dotScale = 1;
        this.updateDotTransform();
      }
    });
  }

  render() {
    requestAnimationFrame(this.render.bind(this));

    this.followerPos.x += (this.mouse.x - this.followerPos.x) * 0.15;
    this.followerPos.y += (this.mouse.y - this.followerPos.y) * 0.15;

    this.follower.style.transform = `translate3d(${this.followerPos.x}px, ${this.followerPos.y}px, 0) translate(-50%, -50%)`;
  }
}
