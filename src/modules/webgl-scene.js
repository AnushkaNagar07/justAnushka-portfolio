import * as THREE from 'three';

export class WebGLScene {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    
    // Shards & Particles
    this.shardsGroup = new THREE.Group();
    this.shards = [];
    this.dustParticles = null;
    this.floatingRings = [];

    // Interaction & Animation states
    this.scrollProgress = 0;
    this.scrollVelocity = 0;
    this.targetVelocity = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    
    this.isShattered = false;
    this.shatterExplosionProgress = 0;
    this.shatterTarget = 0;

    this.clock = new THREE.Clock();

    this.init();
  }

  init() {
    // 1. Scene setup
    this.scene = new THREE.Scene();
    
    // Background is transparent so CSS porcelain #F7F4EE shows through
    const width = window.innerWidth;
    const height = window.innerHeight;

    // 2. Camera setup with cinematic depth
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 14);

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // 4. Lighting - delicate porcelain & sky blue highlights
    const ambientLight = new THREE.AmbientLight(0xfffcf7, 1.2);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5, 8, 10);
    this.scene.add(keyLight);

    const rimLightBlue = new THREE.PointLight(0x9bcbe8, 3.5, 30);
    rimLightBlue.position.set(-8, 4, 5);
    this.scene.add(rimLightBlue);

    const rimLightPink = new THREE.PointLight(0xefa7bb, 2.8, 30);
    rimLightPink.position.set(8, -4, 6);
    this.scene.add(rimLightPink);

    // 5. Build 3D Glass Shard Geometries
    this.createGlassShards();

    // 6. Build Ambient Crystalline Dust
    this.createDustParticles();

    // 7. Event listeners
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));

    // 8. Start Loop
    this.animate();
  }

  createGlassShards() {
    // We create faceted, glass-like shards with refractive material
    const shardCount = 34;
    
    // Luxury glass material with transmission and soft dispersion
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      opacity: 1,
      transparent: true,
      roughness: 0.08,
      metalness: 0.05,
      ior: 1.52,
      thickness: 0.6,
      specularIntensity: 1.2,
      specularColor: 0xfffcf7,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      attenuationColor: 0x9bcbe8,
      attenuationDistance: 4.0
    });

    const pinkGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfffcf7,
      transmission: 0.88,
      opacity: 1,
      transparent: true,
      roughness: 0.12,
      ior: 1.48,
      thickness: 0.5,
      attenuationColor: 0xefa7bb,
      attenuationDistance: 3.5
    });

    for (let i = 0; i < shardCount; i++) {
      // Create irregular triangular and polygon shard geometries
      const shardGeo = new THREE.BufferGeometry();
      
      const size = 0.34 + Math.random() * 0.68;
      const aspect = 0.5 + Math.random() * 1.5;
      
      // Irregular prism coordinates
      const vertices = new Float32Array([
        // Front triangle
        0, size * aspect, 0,
        -size, -size * aspect * 0.6, 0.08,
        size * 0.8, -size * aspect * 0.4, -0.06,

        // Back triangle
        0, size * aspect, -0.15,
        size * 0.8, -size * aspect * 0.4, -0.12,
        -size, -size * aspect * 0.6, -0.1,

        // Connecting faces
        0, size * aspect, 0,
        size * 0.8, -size * aspect * 0.4, -0.06,
        size * 0.8, -size * aspect * 0.4, -0.12,

        -size, -size * aspect * 0.6, 0.08,
        0, size * aspect, 0,
        0, size * aspect, -0.15,
      ]);

      shardGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      shardGeo.computeVertexNormals();

      const mat = (i % 4 === 0) ? pinkGlassMaterial : glassMaterial;
      const mesh = new THREE.Mesh(shardGeo, mat);

      // Base spatial coordinates spread along the horizontal continuum
      const baseX = (i - shardCount / 2) * 1.8 + (Math.random() - 0.5) * 3;
      const baseY = (Math.random() - 0.5) * 9;
      const baseZ = (Math.random() - 0.5) * 6 - 1;

      mesh.position.set(baseX, baseY, baseZ);
      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      // Store initial transformation data for scattering & reforming
      mesh.userData = {
        basePos: new THREE.Vector3(baseX, baseY, baseZ),
        scatterDir: new THREE.Vector3(
          (Math.random() - 0.5) * 16,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.3) * 14
        ),
        baseRot: mesh.rotation.clone(),
        rotSpeed: {
          x: (Math.random() - 0.5) * 0.8,
          y: (Math.random() - 0.5) * 0.8,
          z: (Math.random() - 0.5) * 0.8
        },
        driftSpeed: 0.5 + Math.random() * 0.8,
        driftPhase: Math.random() * Math.PI * 2
      };

      this.shards.push(mesh);
      this.shardsGroup.add(mesh);
    }

    this.scene.add(this.shardsGroup);
  }

  createDustParticles() {
    const count = 180;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const color1 = new THREE.Color('#9BCBE8'); // sky blue
    const color2 = new THREE.Color('#EFA7BB'); // soft pink
    const color3 = new THREE.Color('#D5C7B5'); // sand

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;

      const pick = Math.random();
      const col = pick < 0.4 ? color1 : (pick < 0.7 ? color2 : color3);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.NormalBlending
    });

    this.dustParticles = new THREE.Points(geometry, material);
    this.scene.add(this.dustParticles);
  }

  triggerShatterExplosion() {
    this.shatterTarget = 1.0;
    setTimeout(() => {
      this.shatterTarget = 0.0;
    }, 1400);
  }

  updateScroll(progress, velocity) {
    this.scrollProgress = progress; // 0 to 1
    this.targetVelocity = velocity;
  }

  onMouseMove(e) {
    this.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const elapsedTime = this.clock.getElapsedTime();

    // Smooth damp mouse
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    // Smooth damp scroll velocity
    this.scrollVelocity += (this.targetVelocity - this.scrollVelocity) * 0.08;

    // Smooth shatter explosion progress
    this.shatterExplosionProgress += (this.shatterTarget - this.shatterExplosionProgress) * 0.08;

    // Camera responds with parallax & Jesper Landberg-inspired spatial tilt
    this.camera.position.x = (this.scrollProgress - 0.5) * 18 + this.mouseX * 0.8;
    this.camera.position.y = this.mouseY * 0.6;
    this.camera.rotation.z = -this.scrollVelocity * 0.0004;
    this.camera.rotation.y = -this.mouseX * 0.04;
    this.camera.rotation.x = this.mouseY * 0.03;

    // Animate each glass shard
    const shatterFactor = this.shatterExplosionProgress;
    const velInfluence = Math.min(Math.abs(this.scrollVelocity) * 0.002, 0.8);

    for (let i = 0; i < this.shards.length; i++) {
      const shard = this.shards[i];
      const u = shard.userData;

      // Ambient breathing drift
      const driftY = Math.sin(elapsedTime * u.driftSpeed + u.driftPhase) * 0.3;
      const driftX = Math.cos(elapsedTime * 0.5 + u.driftPhase) * 0.2;

      // Dynamic position: Base + drift + explosion displacement + velocity skew
      shard.position.x = u.basePos.x + driftX + u.scatterDir.x * shatterFactor - this.scrollVelocity * 0.001;
      shard.position.y = u.basePos.y + driftY + u.scatterDir.y * shatterFactor;
      shard.position.z = u.basePos.z + u.scatterDir.z * shatterFactor + Math.sin(elapsedTime + i) * 0.2;

      // Dynamic rotation
      shard.rotation.x = u.baseRot.x + elapsedTime * u.rotSpeed.x + shatterFactor * 4;
      shard.rotation.y = u.baseRot.y + elapsedTime * u.rotSpeed.y + this.scrollProgress * 2;
      shard.rotation.z = u.baseRot.z + elapsedTime * u.rotSpeed.z + velInfluence;
    }

    // Animate dust particles
    if (this.dustParticles) {
      this.dustParticles.rotation.y = elapsedTime * 0.015;
      this.dustParticles.rotation.x = Math.sin(elapsedTime * 0.02) * 0.05;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
