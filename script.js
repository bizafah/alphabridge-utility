document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  document.querySelectorAll('[data-download]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-download');
      showToast(`Starting download for KeepAwake (${label})...`);
    });
  });

  // Shift background gradient as user scrolls down
  function updateScrollGradient() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    document.body.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  window.addEventListener('scroll', updateScrollGradient, { passive: true });
  updateScrollGradient();

  // Subtle 3D tilt on card hover
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 7).toFixed(2);
      const rotateY = (x * 7).toFixed(2);
      card.style.transform = `translateY(-8px) translateZ(12px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Volumetric Blue Black-Hole Horizon & Rising-Up Animation
  const canvas = document.getElementById('cosmic-canvas');
  const showcaseFrame = document.querySelector('.showcase-frame');

  if (canvas && showcaseFrame) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Pre-generate deterministic starfield
    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.3 + 0.35,
      alpha: Math.random() * 0.55 + 0.15,
      speed: Math.random() * 1.8 + 0.8,
      phase: Math.random() * Math.PI * 2
    }));

    function getRestingTop(el) {
      let top = 0;
      let curr = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent;
      }
      return top;
    }

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = 780;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const startTime = performance.now();
    const riseDuration = 2800; // ms

    function render(now) {
      const elapsed = now - startTime;
      const rawT = Math.min(elapsed / riseDuration, 1);
      // Smooth ease-out-quart for rising up
      const rise = 1 - Math.pow(1 - rawT, 4);
      const pulse = 1 + Math.sin(now * 0.0014) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const horizonY = getRestingTop(showcaseFrame);
      const cx = width * 0.5;
      // Black hole starts submerged and rises high above the showcase top edge
      const bhY = horizonY + 170 - rise * 175;
      const intensity = 0.15 + rise * 0.95;
      const scale = width < 640 ? 0.72 : 1;

      // 1. Twinkling cosmic stars in the upper void
      ctx.save();
      for (const s of stars) {
        const sx = s.x * width;
        const sy = s.y * (horizonY + 40);
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0015 * s.speed + s.phase);
        ctx.fillStyle = `rgba(191, 219, 254, ${(s.alpha * twinkle * intensity).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Volumetric outer blue atmospheric corona (expanded & brighter)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const outerCorona = ctx.createRadialGradient(
        cx, bhY, 55 * scale,
        cx, bhY, 560 * scale * pulse
      );
      outerCorona.addColorStop(0, `rgba(147, 197, 253, ${(0.45 * intensity).toFixed(3)})`);
      outerCorona.addColorStop(0.32, `rgba(59, 130, 246, ${(0.32 * intensity).toFixed(3)})`);
      outerCorona.addColorStop(0.64, `rgba(29, 78, 216, ${(0.12 * intensity).toFixed(3)})`);
      outerCorona.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outerCorona;
      ctx.beginPath();
      ctx.arc(cx, bhY, 570 * scale * pulse, 0, Math.PI * 2);
      ctx.fill();

      // 3. Sweeping horizontal relativistic accretion wings along the horizon
      ctx.save();
      ctx.translate(cx, horizonY - 2);
      ctx.scale(4.4 * scale, 0.44 * scale);
      const wingGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 165);
      wingGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * intensity).toFixed(3)})`);
      wingGlow.addColorStop(0.24, `rgba(147, 197, 253, ${(0.75 * intensity).toFixed(3)})`);
      wingGlow.addColorStop(0.55, `rgba(37, 99, 235, ${(0.36 * intensity).toFixed(3)})`);
      wingGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = wingGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 170, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Razor-thin wide horizon flare
      ctx.save();
      ctx.translate(cx, horizonY);
      ctx.scale(6.2 * scale, 0.13 * scale);
      const thinFlare = ctx.createRadialGradient(0, 0, 10, 0, 0, 145);
      thinFlare.addColorStop(0, `rgba(255, 255, 255, ${(1.0 * intensity).toFixed(3)})`);
      thinFlare.addColorStop(0.3, `rgba(147, 197, 253, ${(0.7 * intensity).toFixed(3)})`);
      thinFlare.addColorStop(0.7, `rgba(37, 99, 235, ${(0.24 * intensity).toFixed(3)})`);
      thinFlare.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = thinFlare;
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Lensed Gargantua photon ring around the larger black hole
      const coreR = 115 * scale;
      const ringGrad = ctx.createRadialGradient(
        cx, bhY, coreR * 0.86,
        cx, bhY, coreR * 2.4 * pulse
      );
      ringGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      ringGrad.addColorStop(0.1, `rgba(255, 255, 255, ${(1.0 * intensity).toFixed(3)})`);
      ringGrad.addColorStop(0.22, `rgba(191, 219, 254, ${(0.95 * intensity).toFixed(3)})`);
      ringGrad.addColorStop(0.42, `rgba(59, 130, 246, ${(0.65 * intensity).toFixed(3)})`);
      ringGrad.addColorStop(0.7, `rgba(29, 78, 216, ${(0.24 * intensity).toFixed(3)})`);
      ringGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ringGrad;
      ctx.beginPath();
      ctx.arc(cx, bhY, coreR * 2.45 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 5. Event horizon pitch-dark sphere (contrasts against the blinding photon ring)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, horizonY + 1);
      ctx.clip();

      const holeGrad = ctx.createRadialGradient(
        cx, bhY - coreR * 0.1, coreR * 0.15,
        cx, bhY, coreR * 1.03
      );
      holeGrad.addColorStop(0, '#01040e');
      holeGrad.addColorStop(0.84, '#02081c');
      holeGrad.addColorStop(0.96, 'rgba(30, 64, 175, 0.45)');
      holeGrad.addColorStop(1, 'rgba(191, 219, 254, 0)');

      ctx.fillStyle = holeGrad;
      ctx.beginPath();
      ctx.arc(cx, bhY, coreR * 1.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }
});
