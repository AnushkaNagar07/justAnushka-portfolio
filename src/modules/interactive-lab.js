export class InteractiveLab {
  constructor(audioSystem, webglScene) {
    this.audio = audioSystem;
    this.webgl = webglScene;

    this.initCanvasCards();
    this.initGuestSignaturePad();
  }

  initCanvasCards() {
    // 1. Shard Disruption Canvas
    const shardCanvas = document.getElementById('lab-canvas-shard');
    if (shardCanvas) this.setupShardCanvas(shardCanvas);

    // 2. Chromatic Prism Canvas
    const prismCanvas = document.getElementById('lab-canvas-prism');
    if (prismCanvas) this.setupPrismCanvas(prismCanvas);

    // 3. Spatial Wave Canvas
    const waveCanvas = document.getElementById('lab-canvas-wave');
    if (waveCanvas) this.setupWaveCanvas(waveCanvas);

    // 4. Harmonics Chime Canvas
    const chimeCanvas = document.getElementById('lab-canvas-chime');
    if (chimeCanvas) this.setupChimeCanvas(chimeCanvas);
  }

  setupShardCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.offsetWidth || 300;
    let height = canvas.height = canvas.offsetHeight || 190;
    let shards = [];

    function addShards(x, y) {
      for (let i = 0; i < 14; i++) {
        shards.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8 - 2,
          size: 6 + Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.2,
          color: ['#9BCBE8', '#EFA7BB', '#4D83B5', '#222321'][Math.floor(Math.random() * 4)],
          life: 1.0
        });
      }
    }

    addShards(width / 2, height / 2);

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      addShards(e.clientX - rect.left, e.clientY - rect.top);
      if (this.audio) this.audio.playGlassChime();
    });

    const triggerBtn = document.getElementById('btn-lab-shard');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        addShards(width / 2, height / 2);
        if (this.audio) this.audio.playGlassChime();
        if (this.webgl) this.webgl.triggerShatterExplosion();
      });
    }

    function loop() {
      ctx.fillStyle = '#F7F4EE';
      ctx.fillRect(0, 0, width, height);

      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.15; // gravity
        s.rot += s.vrot;
        s.life -= 0.015;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.8, s.size * 0.6);
        ctx.lineTo(-s.size * 0.8, s.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (s.life <= 0 || s.y > height + 20) {
          shards.splice(i, 1);
        }
      }

      if (shards.length < 4) {
        addShards(width / 2, height / 2);
      }

      requestAnimationFrame(loop);
    }
    loop();
  }

  setupPrismCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.offsetWidth || 300;
    let height = canvas.height = canvas.offsetHeight || 190;
    let t = 0;
    let mouse = { x: width / 2, y: height / 2 };

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    function loop() {
      t += 0.03;
      ctx.fillStyle = '#F7F4EE';
      ctx.fillRect(0, 0, width, height);

      // Draw chromatic aberrant concentric rings
      const rings = 4;
      for (let r = 0; r < rings; r++) {
        const radius = 25 + r * 22;
        
        // Red channel
        ctx.strokeStyle = 'rgba(239, 167, 187, 0.7)'; // soft pink
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(mouse.x + Math.sin(t + r) * 5, mouse.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Blue channel
        ctx.strokeStyle = 'rgba(77, 131, 181, 0.7)'; // accent blue
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(mouse.x - Math.sin(t + r) * 5, mouse.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Ink core
        ctx.strokeStyle = 'rgba(34, 35, 33, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      requestAnimationFrame(loop);
    }
    loop();
  }

  setupWaveCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.offsetWidth || 300;
    let height = canvas.height = canvas.offsetHeight || 190;
    let t = 0;

    function loop() {
      t += 0.04;
      ctx.fillStyle = '#F7F4EE';
      ctx.fillRect(0, 0, width, height);

      // Draw mathematical sine waves
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = w % 2 === 0 ? '#4D83B5' : '#9BCBE8';
        ctx.globalAlpha = 0.5 + w * 0.12;

        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.02 + t + w) * (20 + w * 6) + Math.cos(x * 0.01 - t) * 10;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(loop);
    }
    loop();
  }

  setupChimeCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.offsetWidth || 300;
    let height = canvas.height = canvas.offsetHeight || 190;

    const bells = [
      { x: width * 0.18, y: height * 0.5, r: 18, color: '#4D83B5', note: 261.63, pulse: 0 },
      { x: width * 0.34, y: height * 0.4, r: 16, color: '#9BCBE8', note: 329.63, pulse: 0 },
      { x: width * 0.50, y: height * 0.55, r: 22, color: '#222321', note: 392.00, pulse: 0 },
      { x: width * 0.66, y: height * 0.38, r: 15, color: '#EFA7BB', note: 440.00, pulse: 0 },
      { x: width * 0.82, y: height * 0.52, r: 20, color: '#4D83B5', note: 523.25, pulse: 0 }
    ];

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      bells.forEach(b => {
        const dist = Math.hypot(mx - b.x, my - b.y);
        if (dist <= b.r + 10) {
          b.pulse = 1.0;
          if (this.audio) this.audio.playGlassChime(b.note);
        }
      });
    });

    const loop = () => {
      ctx.fillStyle = '#F7F4EE';
      ctx.fillRect(0, 0, width, height);

      // Connecting cords
      ctx.beginPath();
      ctx.strokeStyle = '#D5C7B5';
      ctx.lineWidth = 1;
      bells.forEach((b, idx) => {
        if (idx === 0) ctx.moveTo(b.x, b.y);
        else ctx.lineTo(b.x, b.y);
      });
      ctx.stroke();

      bells.forEach(b => {
        b.pulse = Math.max(0, b.pulse - 0.03);

        ctx.save();
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + b.pulse * 8, 0, Math.PI * 2);
        ctx.fill();

        if (b.pulse > 0) {
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r + b.pulse * 24, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      requestAnimationFrame(loop);
    };
    loop();
  }

  initGuestSignaturePad() {
    const canvas = document.getElementById('guest-signature-canvas');
    const container = document.querySelector('.guest-pad-container');
    const clearBtn = document.getElementById('clear-signature-btn');

    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    function resizePad() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width || canvas.offsetWidth || 320));
      const h = Math.max(1, Math.floor(rect.height || canvas.offsetHeight || 180));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#222321';
    }

    resizePad();
    window.addEventListener('resize', resizePad);

    function startDraw(x, y) {
      isDrawing = true;
      lastX = x;
      lastY = y;
      container.classList.add('active');
    }

    function draw(x, y) {
      if (!isDrawing) return;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      lastX = x;
      lastY = y;
    }

    function stopDraw() {
      isDrawing = false;
    }

    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      startDraw(e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDrawing) return;
      const rect = canvas.getBoundingClientRect();
      draw(e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('mouseup', stopDraw);

    // Touch support for signing
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      startDraw(touch.clientX - rect.left, touch.clientY - rect.top);
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!isDrawing) return;
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      draw(touch.clientX - rect.left, touch.clientY - rect.top);
    }, { passive: false });

    canvas.addEventListener('touchend', stopDraw);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        container.classList.remove('active');
      });
    }
  }
}
