export class CharacterController {
  constructor(cardElement, onShardBurst) {
    this.container = cardElement || document.querySelector('.character-card-container');
    this.stage = document.querySelector('.hero-character-stage');
    this.arch = document.querySelector('.character-sculptural-frame');
    this.onShardBurst = onShardBurst || (() => {});

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetRotX = 0;
    this.targetRotY = 0;
    this.currentRotX = 0;
    this.currentRotY = 0;

    this.time = 0;

    this.init();
  }

  init() {
    if (!this.container) return;

    window.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.container.addEventListener('click', this.triggerBurst.bind(this));

    this.render();
  }

  onMouseMove(e) {
    // Relative coordinates to window center (-1 to 1)
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = (e.clientY / window.innerHeight) * 2 - 1;

    // Max tilt angles (degrees)
    this.targetRotY = normX * 14;
    this.targetRotX = -normY * 12;
  }

  triggerBurst(e) {
    // Create playful visual shard burst around character
    this.createDomShards(e.clientX, e.clientY);
    this.onShardBurst();

    // Haptic bounce animation
    this.container.animate([
      { transform: `scale(1) translateZ(0)` },
      { transform: `scale(0.96) translateZ(-20px)` },
      { transform: `scale(1.04) translateZ(30px)` },
      { transform: `scale(1) translateZ(0)` }
    ], {
      duration: 500,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
    });
  }

  createDomShards(originX, originY) {
    const shardCount = 18;
    const colors = ['#9BCBE8', '#EFA7BB', '#FFFCF7', '#D5C7B5', '#4D83B5'];

    for (let i = 0; i < shardCount; i++) {
      const shard = document.createElement('div');
      shard.className = 'burst-shard';
      
      const size = 8 + Math.random() * 16;
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 180;
      const destX = Math.cos(angle) * distance;
      const destY = Math.sin(angle) * distance;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const rot = Math.random() * 720;

      shard.style.cssText = `
        position: fixed;
        left: ${originX}px;
        top: ${originY}px;
        width: ${size}px;
        height: ${size * (0.6 + Math.random() * 0.8)}px;
        background: ${color};
        clip-path: polygon(${Math.random() * 50}% 0%, 100% ${Math.random() * 50}%, ${50 + Math.random() * 50}% 100%, 0% 100%);
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%) scale(1) rotate(0deg);
        opacity: 0.9;
        transition: transform 0.8s cubic-bezier(0.19, 1, 0.22, 1), opacity 0.8s ease;
      `;

      document.body.appendChild(shard);

      // Trigger transition
      requestAnimationFrame(() => {
        shard.style.transform = `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) scale(0) rotate(${rot}deg)`;
        shard.style.opacity = '0';
      });

      setTimeout(() => shard.remove(), 850);
    }
  }

  render() {
    requestAnimationFrame(this.render.bind(this));

    this.time += 0.025;

    // Smooth inertia lerp for 3D tilt
    this.currentRotX += (this.targetRotX - this.currentRotX) * 0.08;
    this.currentRotY += (this.targetRotY - this.currentRotY) * 0.08;

    // Gentle natural floating levitation
    const levitateY = Math.sin(this.time) * 12;
    const levitateRotZ = Math.cos(this.time * 0.7) * 1.2;

    if (this.container) {
      this.container.style.transform = `
        translateY(${levitateY}px)
        rotateX(${this.currentRotX}deg)
        rotateY(${this.currentRotY}deg)
        rotateZ(${levitateRotZ}deg)
      `;
    }

    if (this.arch) {
      // Counter parallax on the sculptural stone frame for immense depth
      this.arch.style.transform = `
        translateY(${-levitateY * 0.4}px)
        rotateX(${-this.currentRotX * 0.3}deg)
        rotateY(${-this.currentRotY * 0.3}deg)
      `;
    }
  }
}
