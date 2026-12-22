import gsap from 'gsap';

export class OpeningSequence {
  constructor(onCompleteCallback) {
    this.onComplete = onCompleteCallback || (() => {});
    this.curtain = document.querySelector('.opening-curtain');
    this.characterPreview = document.querySelector('.curtain-character-preview');
    this.titleGlyphs = document.querySelectorAll('.curtain-title .glyph');
    this.signatureWrapper = document.querySelector('.curtain-signature-wrapper');
    this.signatureSvg = document.querySelector('.hero-signature-path');
    this.progressRing = document.querySelector('.curtain-progress-ring circle.progress-val');
    
    this.heroCharacterStage = document.querySelector('.hero-character-stage');
    this.heroEditorial = document.querySelector('.hero-editorial-left');

    this.timeline = null;
    this.isCompleted = false;

    this.init();
  }

  init() {
    // Check if user clicked skip button
    const skipBtn = document.getElementById('skip-intro-btn');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => this.forceComplete());
    }

    // Step-by-step cinematic opening sequence
    this.runSequence();
  }

  runSequence() {
    this.timeline = gsap.timeline({
      onComplete: () => this.finish()
    });

    // Step 1: Warm porcelain background is visible (CSS default)
    // Step 2: Subtle ambient movement establishes depth & progress ring fills
    if (this.progressRing) {
      this.timeline.to(this.progressRing, {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: 'power2.inOut'
      }, 0.2);
    }

    // Step 3: The illustrated character floats into the scene
    if (this.characterPreview) {
      this.timeline.to(this.characterPreview, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.1,
        ease: 'power3.out'
      }, 0.4);
    }

    // Step 4: The name "justAnushka." appears with carefully timed motion
    if (this.titleGlyphs.length > 0) {
      this.timeline.to(this.titleGlyphs, {
        y: '0%',
        duration: 0.85,
        stagger: 0.05,
        ease: 'power4.out'
      }, 0.8);
    }

    // Step 5: Handwritten-style signature enters as a separate animated element
    if (this.signatureWrapper) {
      this.timeline.to(this.signatureWrapper, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, 1.4);
    }

    // Draw SVG signature strokes
    const introSigPath = document.querySelector('.intro-signature-path');
    if (introSigPath) {
      this.timeline.to(introSigPath, {
        strokeDashoffset: 0,
        duration: 1.4,
        ease: 'power2.inOut'
      }, 1.5);
    }

    // Step 6: The composition settles into an inviting interactive scene
    // Fade out opening curtain and reveal the interactive spatial canvas
    this.timeline.to(this.curtain, {
      opacity: 0,
      duration: 0.9,
      ease: 'power2.inOut',
      delay: 0.6
    });
  }

  finish() {
    if (this.isCompleted) return;
    this.isCompleted = true;

    if (this.curtain) {
      this.curtain.classList.add('hidden');
    }

    // Trigger hero section entrance
    if (this.heroEditorial) {
      gsap.fromTo(this.heroEditorial.children, 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.0, stagger: 0.12, ease: 'power3.out' }
      );
    }

    if (this.heroCharacterStage) {
      gsap.fromTo(this.heroCharacterStage,
        { opacity: 0, scale: 0.92, y: 40 },
        { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'power3.out' }
      );
    }

    // Draw main hero signature
    if (this.signatureSvg) {
      gsap.to(this.signatureSvg, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: 'power2.out',
        delay: 0.3
      });
    }

    this.onComplete();
  }

  forceComplete() {
    if (this.timeline) {
      this.timeline.kill();
    }
    this.finish();
  }
}
