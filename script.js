/* ===========================
   script.js — ShieldCore
=========================== */

// ──────────────────────────────
// 1. CANVAS BACKGROUND (матрица-сетка)
// ──────────────────────────────
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [], animFrame;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createNodes(n) {
    nodes = [];
    for (let i = 0; i < n; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // move
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    // draw edges
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.35;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,255,136,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,255,136,0.5)';
      ctx.fill();
    });

    animFrame = requestAnimationFrame(draw);
  }

  resize();
  createNodes(60);
  draw();

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animFrame);
    resize();
    createNodes(60);
    draw();
  });
})();


// ──────────────────────────────
// 2. NAVBAR SCROLL EFFECT
// ──────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });


// ──────────────────────────────
// 3. MOBILE BURGER MENU
// ──────────────────────────────
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');

burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  burger.setAttribute('aria-expanded', mobileMenu.classList.contains('open'));
});

mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});


// ──────────────────────────────
// 4. TERMINAL TYPEWRITER
// ──────────────────────────────
(function initTerminal() {
  const body = document.getElementById('terminal-body');
  if (!body) return;

  const lines = [
    { text: '> Initializing ShieldCore threat scanner...', cls: 'dim' },
    { text: '> Scanning network perimeter [192.168.0.0/24]', cls: '' },
    { text: '  [OK]   Firewall rules — compliant', cls: 'ok' },
    { text: '  [OK]   TLS certificates — valid', cls: 'ok' },
    { text: '  [WARN] Port 8080 exposed externally', cls: 'warn' },
    { text: '  [ERR]  SSH default credentials detected', cls: 'err' },
    { text: '> Analyzing endpoint integrity...', cls: '' },
    { text: '  [OK]   Endpoint agents — 47/47 online', cls: 'ok' },
    { text: '  [OK]   Last patch cycle — 2 days ago', cls: 'ok' },
    { text: '> Threat intelligence feed — updated', cls: 'dim' },
    { text: '> Report generated: 2 critical · 5 medium', cls: 'warn' },
  ];

  let lineIdx = 0, charIdx = 0;
  let cursorEl = null;

  function removeCursor() {
    if (cursorEl) { cursorEl.remove(); cursorEl = null; }
  }

  function typeLine() {
    if (lineIdx >= lines.length) {
      // Add blinking cursor at end
      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      body.appendChild(cursor);
      return;
    }

    const { text, cls } = lines[lineIdx];
    const span = document.createElement('span');
    if (cls) span.className = cls;
    body.appendChild(span);

    // cursor
    removeCursor();
    cursorEl = document.createElement('span');
    cursorEl.className = 'cursor';
    body.appendChild(cursorEl);

    function typeChar() {
      if (charIdx < text.length) {
        span.textContent += text[charIdx++];
        setTimeout(typeChar, 28 + Math.random() * 18);
      } else {
        // newline
        const br = document.createElement('br');
        body.insertBefore(br, cursorEl);
        charIdx = 0;
        lineIdx++;
        setTimeout(typeLine, 180);
      }
    }
    typeChar();
  }

  // small delay before starting
  setTimeout(typeLine, 1200);
})();


// ──────────────────────────────
// 5. INTERSECTION OBSERVER — ANIMATE ON SCROLL
// ──────────────────────────────
const observerOptions = { threshold: 0.15 };

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => entry.target.classList.add('visible'), Number(delay));
      cardObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.service-card, .process__step').forEach(el => {
  cardObserver.observe(el);
});


// ──────────────────────────────
// 6. COUNTER ANIMATION
// ──────────────────────────────
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();
  const from = 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = from + (target - from) * eased;

    // format: if decimal target like 99.9 → show one decimal
    el.textContent = target % 1 !== 0
      ? value.toFixed(1)
      : Math.round(value).toLocaleString('ru');

    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const card = entry.target;
      const counter = card.querySelector('.counter');
      const target = parseFloat(card.dataset.val);
      if (counter && !counter.dataset.animated) {
        counter.dataset.animated = '1';
        animateCounter(counter, target);
      }
      statsObserver.unobserve(card);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.stat-card').forEach(el => statsObserver.observe(el));


// ──────────────────────────────
// 7. THREAT GLOBE — ATTACK DOTS
// ──────────────────────────────
(function initGlobe() {
  const container = document.getElementById('attack-dots');
  if (!container) return;

  function spawnDot() {
    const dot = document.createElement('div');
    dot.className = 'attack-dot';
    const x = 20 + Math.random() * 60; // keep inside circle area roughly
    const y = 20 + Math.random() * 60;
    dot.style.left = x + '%';
    dot.style.top  = y + '%';
    container.appendChild(dot);
    setTimeout(() => dot.remove(), 2000);
  }

  // spawn dots at random intervals
  setInterval(spawnDot, 500);
  // initial burst
  for (let i = 0; i < 4; i++) setTimeout(spawnDot, i * 250);
})();


// ──────────────────────────────
// 8. CONTACT FORM
// ──────────────────────────────
const form = document.getElementById('cta-form');
const success = document.getElementById('cta-success');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    btn.textContent = 'Отправляем...';
    btn.disabled = true;

    setTimeout(() => {
      form.style.display = 'none';
      success.style.display = 'block';
    }, 1400);
  });
}


// ──────────────────────────────
// 9. SMOOTH SCROLL (fallback)
// ──────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
