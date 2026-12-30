/**
 * BIOSENSOR LAB 2026 - Interactive Cyber-Biomedical Background Canvas
 * Renders molecular lattice grids, floating ion channels, and subtle bioelectric pulse sweeps.
 */

export class BackgroundCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 55;
    this.mouse = { x: null, y: null, radius: 150 };
    this.sweepX = 0;
    this.sweepSpeed = 2.0;

    this.init();
    this.bindEvents();
    this.animate();
  }

  init() {
    this.resize();
    this.particles = [];
    
    // Create molecular / ion particles
    const ionLabels = ['Na⁺', 'K⁺', 'Ca²⁺', 'Cl⁻', 'H⁺', 'e⁻', 'GOD', 'LOx', 'FAD'];
    const colors = [
      'rgba(16, 185, 129, ', // emerald
      'rgba(6, 182, 212, ',  // cyan
      'rgba(139, 92, 246, ', // violet
      'rgba(244, 63, 94, '   // pulse rose
    ];

    for (let i = 0; i < this.particleCount; i++) {
      const colorBase = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2.2 + 1.2,
        colorBase: colorBase,
        label: Math.random() > 0.6 ? ionLabels[Math.floor(Math.random() * ionLabels.length)] : null,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  animate() {
    if (!this.canvas || !this.ctx) return;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw subtle biomedical grid
    this.drawGrid();

    // 2. Draw sweep line
    this.drawSweepLine();

    // 3. Update and connect molecular nodes
    const now = Date.now() * 0.002;
    for (let i = 0; i < this.particles.length; i++) {
      const p1 = this.particles[i];

      p1.x += p1.vx;
      p1.y += p1.vy;

      // Wrap edges
      if (p1.x < 0) p1.x = this.canvas.width;
      if (p1.x > this.canvas.width) p1.x = 0;
      if (p1.y < 0) p1.y = this.canvas.height;
      if (p1.y > this.canvas.height) p1.y = 0;

      // Mouse gentle repulsion / pull
      if (this.mouse.x !== null) {
        const dx = this.mouse.x - p1.x;
        const dy = this.mouse.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.mouse.radius) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p1.x -= (dx / dist) * force * 1.5;
          p1.y -= (dy / dist) * force * 1.5;
        }
      }

      // Draw particle
      const glow = Math.sin(now + p1.pulseOffset) * 0.25 + 0.75;
      this.ctx.beginPath();
      this.ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p1.colorBase + (0.5 * glow) + ')';
      this.ctx.fill();

      // Render ion tag
      if (p1.label) {
        this.ctx.font = '9px "JetBrains Mono", monospace';
        this.ctx.fillStyle = p1.colorBase + (0.35 * glow) + ')';
        this.ctx.fillText(p1.label, p1.x + 5, p1.y - 4);
      }

      // Connect nearby particles with molecular bonds
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          const alpha = (1 - dist / 110) * 0.18;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
          this.ctx.lineWidth = 0.8;
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }

  drawGrid() {
    const step = 60;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.018)';
    this.ctx.lineWidth = 1;

    for (let x = 0; x < this.canvas.width; x += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    for (let y = 0; y < this.canvas.height; y += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  drawSweepLine() {
    this.sweepX += this.sweepSpeed;
    if (this.sweepX > this.canvas.width + 100) {
      this.sweepX = -100;
    }

    const grad = this.ctx.createLinearGradient(this.sweepX - 80, 0, this.sweepX, 0);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    grad.addColorStop(0.8, 'rgba(16, 185, 129, 0.04)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0.08)');

    this.ctx.fillStyle = grad;
    this.ctx.fillRect(this.sweepX - 80, 0, 80, this.canvas.height);
  }
}
