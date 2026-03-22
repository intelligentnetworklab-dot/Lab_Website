// ── Custom Cursor ──
const cursor = document.getElementById('cursor');
const ring   = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx - 5 + 'px';
  cursor.style.top  = my - 5 + 'px';
});

(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx - 18 + 'px';
  ring.style.top  = ry - 18 + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, .research-card, .team-card, .pub-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'scale(2.5)';
    ring.style.width = '50px';
    ring.style.height = '50px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'scale(1)';
    ring.style.width = '36px';
    ring.style.height = '36px';
  });
});

// ── Active Nav Link ──
(function markActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav ul a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// ── Network Canvas ──
const canvas = document.getElementById('network-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const NODE_COUNT = 60;
  const nodes = Array.from({ length: NODE_COUNT }, () => ({
    x:     Math.random() * window.innerWidth,
    y:     Math.random() * window.innerHeight,
    vx:    (Math.random() - 0.5) * 0.35,
    vy:    (Math.random() - 0.5) * 0.35,
    r:     Math.random() * 2.5 + 1,
    pulse: Math.random() * Math.PI * 2,
    type:  Math.random() > 0.7 ? 'hub' : 'node'
  }));

  let frame = 0;
  (function drawNetwork() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy; n.pulse += 0.025;
      if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.4;
          const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
          grad.addColorStop(0, `rgba(0,245,212,${alpha})`);
          grad.addColorStop(1, `rgba(0,119,255,${alpha})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();

          if (Math.sin(frame * 0.02 + i * 0.7) > 0.98) {
            const t  = (Math.sin(frame * 0.04 + i) + 1) / 2;
            const px = nodes[i].x + (nodes[j].x - nodes[i].x) * t;
            const py = nodes[i].y + (nodes[j].y - nodes[i].y) * t;
            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,45,107,0.9)';
            ctx.fill();
          }
        }
      }
    }

    nodes.forEach(n => {
      const pulseMult = n.type === 'hub' ? 1 + 0.35 * Math.sin(n.pulse) : 1;
      const r = n.r * pulseMult;
      if (n.type === 'hub') {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,245,212,0.06)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = n.type === 'hub' ? 'rgba(0,245,212,0.95)' : 'rgba(0,119,255,0.7)';
      ctx.shadowColor = n.type === 'hub' ? '#00f5d4' : '#0077ff';
      ctx.shadowBlur  = n.type === 'hub' ? 10 : 4;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    requestAnimationFrame(drawNetwork);
  })();
}

// ── Scroll reveal for pipeline steps ──
document.querySelectorAll('.pipeline-step').forEach((step, i) => {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 120);
        obs.disconnect();
      }
    });
  }, { threshold: 0.3 });
  obs.observe(step);
});
