/* =============================================
   JAMAL BILALOV — main.js
   Canvas BG · Parallax · Scroll Reveal · Counters
   ============================================= */

(function () {
  'use strict';

  /* ─── CANVAS BACKGROUND (Editing Timeline) ─── */
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, animFrame;
  let clips = [], bars = [], views = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  // Colour palette matching CSS vars
  const GOLD  = 'rgba(240,165,0,';
  const BLUE  = 'rgba(59,130,246,';
  const PURP  = 'rgba(124,58,237,';
  const WHITE = 'rgba(245,245,240,';
  const GREEN = 'rgba(34,197,94,';

  /* ── Timeline clip rows ── */
  function createClips() {
    clips = [];
    const numRows = 5;
    const rowH    = 18;
    const gap     = 10;
    const startY  = H * .42;

    for (let r = 0; r < numRows; r++) {
      const y = startY + r * (rowH + gap);
      const cols = [GOLD, BLUE, PURP, GREEN, GOLD, BLUE][r % 6];
      let x = -Math.random() * 300;
      while (x < W + 200) {
        const w = 40 + Math.random() * 160;
        clips.push({ x, y, w, h: rowH, color: cols, speed: .18 + Math.random() * .22, alpha: .12 + Math.random() * .18 });
        x += w + 4 + Math.random() * 12;
      }
    }
  }

  /* ── Upload bars (vertical) ── */
  function createBars() {
    bars = [];
    for (let i = 0; i < 6; i++) {
      bars.push({
        x: (W / 7) * (i + .5) + (Math.random() - .5) * 60,
        maxH: 80 + Math.random() * 120,
        currH: 0,
        growing: true,
        speed: .6 + Math.random() * 1.2,
        color: [GOLD, BLUE, PURP][i % 3],
        alpha: .08 + Math.random() * .1,
      });
    }
  }

  /* ── Floating view-count dots ── */
  function createViews() {
    views = [];
    for (let i = 0; i < 12; i++) {
      views.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1 + Math.random() * 2,
        vy: -.15 - Math.random() * .3,
        alpha: 0,
        maxAlpha: .2 + Math.random() * .3,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    const step = 60;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  function drawGlow(cx, cy, radius, color) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, color + '.12)');
    g.addColorStop(1, color + '0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  let tick = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    tick++;

    drawGrid();

    // Ambient glows
    drawGlow(W * .15, H * .3, 320, GOLD);
    drawGlow(W * .8, H * .7, 280, BLUE);
    drawGlow(W * .5, H * .5, 200, PURP);

    // Timeline row header
    const labelY = H * .42 - 20;
    ctx.fillStyle = 'rgba(240,165,0,0.35)';
    ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.letterSpacing = '2px';
    ctx.fillText('TIMELINE', 16, labelY);

    // Playhead
    const phX = ((tick * .5) % (W + 40)) - 20;
    ctx.strokeStyle = 'rgba(245,245,240,0.5)';
    ctx.lineWidth   = 1.5;
    ctx.beginPath(); ctx.moveTo(phX, H * .38); ctx.lineTo(phX, H * .8); ctx.stroke();
    ctx.fillStyle = 'rgba(245,245,240,0.7)';
    ctx.beginPath();
    ctx.moveTo(phX - 5, H * .38);
    ctx.lineTo(phX + 5, H * .38);
    ctx.lineTo(phX, H * .38 + 8);
    ctx.closePath(); ctx.fill();

    // Timeline clips
    clips.forEach(c => {
      c.x += c.speed;
      if (c.x > W + 200) c.x = -c.w - 10;
      ctx.fillStyle = c.color + c.alpha + ')';
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, 3);
      ctx.fill();
      // Clip label line
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(c.x + 6, c.y + 6, c.w * .5, 2);
    });

    // Upload bars
    bars.forEach(b => {
      if (b.growing) {
        b.currH = Math.min(b.currH + b.speed, b.maxH);
        if (b.currH >= b.maxH) { b.growing = false; }
      } else {
        b.currH = Math.max(b.currH - b.speed * .4, 0);
        if (b.currH <= 0) { b.maxH = 80 + Math.random() * 120; b.growing = true; }
      }
      const by = H * .28 - b.currH;
      ctx.fillStyle = b.color + b.alpha + ')';
      ctx.beginPath();
      ctx.roundRect(b.x - 4, by, 8, b.currH, 2);
      ctx.fill();
    });

    // Floating circles (view counts)
    views.forEach(v => {
      v.y += v.vy;
      v.alpha = Math.abs(Math.sin(tick * .01 + v.phase)) * v.maxAlpha;
      if (v.y < -10) { v.y = H + 10; v.x = Math.random() * W; }
      ctx.fillStyle = GOLD + v.alpha + ')';
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill();
    });

    // Scanning line
    const scanY = ((tick * .8) % (H + 40)) - 20;
    const sg = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
    sg.addColorStop(0, 'transparent');
    sg.addColorStop(.5, 'rgba(59,130,246,0.04)');
    sg.addColorStop(1, 'transparent');
    ctx.fillStyle = sg;
    ctx.fillRect(0, scanY - 40, W, 80);

    animFrame = requestAnimationFrame(draw);
  }

  function initCanvas() {
    resize();
    createClips(); createBars(); createViews();
    draw();
  }

  window.addEventListener('resize', () => {
    resize(); createClips(); createBars(); createViews();
  });

  /* ─── PARTICLES ─── */
  function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        bottom: ${Math.random() * 20}%;
        width: ${1 + Math.random() * 2}px;
        height: ${1 + Math.random() * 2}px;
        animation-duration: ${6 + Math.random() * 14}s;
        animation-delay: ${Math.random() * 10}s;
        opacity: 0;
        background: ${Math.random() > .5 ? '#f0a500' : '#3b82f6'};
      `;
      container.appendChild(p);
    }
  }

  /* ─── PARALLAX ─── */
  let mouseX = 0, mouseY = 0;
  let targetMX = 0, targetMY = 0;

  function initParallax() {
    window.addEventListener('mousemove', e => {
      targetMX = (e.clientX / window.innerWidth  - .5) * 2;
      targetMY = (e.clientY / window.innerHeight - .5) * 2;
    });

    function tick() {
      mouseX += (targetMX - mouseX) * .06;
      mouseY += (targetMY - mouseY) * .06;

      const l1 = document.getElementById('layer1');
      const l2 = document.getElementById('layer2');
      if (l1) l1.style.transform = `translate(${mouseX * 18}px, ${mouseY * 12}px)`;
      if (l2) l2.style.transform = `translate(${mouseX * 10}px, ${mouseY * 7}px)`;

      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ─── NAV SCROLL ─── */
  function initNav() {
    const nav    = document.getElementById('nav');
    const burger = document.getElementById('burger');
    const menu   = document.getElementById('mobileMenu');
    const mLinks = document.querySelectorAll('.mobile-link');

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });

    burger.addEventListener('click', () => {
      menu.classList.toggle('open');
      const spans = burger.querySelectorAll('span');
      if (menu.classList.contains('open')) {
        spans[0].style.cssText = 'transform:rotate(45deg) translate(5px,5px)';
        spans[1].style.opacity = '0';
        spans[2].style.cssText = 'transform:rotate(-45deg) translate(5px,-5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });

    mLinks.forEach(l => l.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }));
  }

  /* ─── SCROLL REVEAL ─── */
  function initReveal() {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: .12 });
    els.forEach(el => obs.observe(el));
  }

  /* ─── COUNTER ANIMATION ─── */
  function animateCounter(el) {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = Math.floor(ease * target);
      el.textContent = val + suffix;
      if (t < 1) requestAnimationFrame(update);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(update);
  }

  function initCounters() {
    const counters = document.querySelectorAll('.stat__num[data-target]');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: .5 });
    counters.forEach(el => obs.observe(el));
  }

  /* ─── VIEW COUNTER (floating card) ─── */
  function initViewCounter() {
    const el = document.getElementById('viewCounter');
    if (!el) return;
    let val = 1200000;
    setInterval(() => {
      val += Math.floor(Math.random() * 1200 + 200);
      el.textContent = (val / 1000000).toFixed(2) + 'M';
    }, 1800);
    el.textContent = '1.20M';
  }

  /* ─── FORM SUBMIT ─── */
  function initForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button[type=submit]');
      const orig = btn.textContent;
      btn.textContent = 'Отправлено!';
      btn.style.background = '#22c55e';
      btn.style.color = '#fff';
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
        btn.style.color = '';
        form.reset();
      }, 3000);
    });
  }

  /* ─── SECTION ACTIVE LINK ─── */
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav__links a');
    window.addEventListener('scroll', () => {
      let cur = '';
      sections.forEach(s => {
        if (window.scrollY >= s.offsetTop - 120) cur = s.id;
      });
      links.forEach(l => {
        l.style.color = l.getAttribute('href') === '#' + cur ? 'var(--white)' : '';
      });
    });
  }

  /* ─── WORK CARD TILT ─── */
  function initCardTilt() {
    document.querySelectorAll('.work-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width  - .5;
        const y = (e.clientY - rect.top)  / rect.height - .5;
        card.style.transform = `translateY(-6px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ─── INIT ─── */
  function init() {
    initCanvas();
    initParticles();
    initParallax();
    initNav();
    initReveal();
    initCounters();
    initViewCounter();
    initForm();
    initActiveNav();
    initCardTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();