/* ==========================================================================
   core/sound.js — Efek Suara Sintesis Web Audio API & Confetti Menang Besar
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    if (!App.State || !App.State.getSettings().sound) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  App.Sound = {
    click() { playTone(520, 0.05, 'triangle', 0.05); },
    spin() {
      playTone(320, 0.06, 'sine', 0.05, 0);
      playTone(440, 0.06, 'sine', 0.05, 0.07);
      playTone(580, 0.08, 'sine', 0.05, 0.14);
    },
    win() {
      playTone(523.25, 0.12, 'triangle', 0.09, 0);
      playTone(659.25, 0.12, 'triangle', 0.09, 0.09);
      playTone(783.99, 0.22, 'triangle', 0.1, 0.18);
    },
    bigWin() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        playTone(f, 0.18, 'triangle', 0.11, i * 0.08);
      });
      App.Confetti.burst();
    },
    lose() {
      playTone(260, 0.15, 'sawtooth', 0.06, 0);
      playTone(185, 0.22, 'sawtooth', 0.06, 0.12);
    }
  };

  /* Confetti ringan menggunakan Canvas 2D tanpa library eksternal */
  let particles = [];
  let animId = null;

  App.Confetti = {
    burst() {
      if (App.State && !App.State.getSettings().animations) return;
      const canvas = document.getElementById('confettiCanvas');
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      const colors = ['#00e701', '#ffd700', '#1475e1', '#ff4757', '#ffffff'];
      for (let i = 0; i < 90; i++) {
        particles.push({
          x: canvas.width * (0.25 + Math.random() * 0.5),
          y: canvas.height * 0.35,
          vx: (Math.random() - 0.5) * 12,
          vy: -Math.random() * 12 - 3,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 110 + Math.random() * 40
        });
      }
      if (animId) return;
      function tick() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.35;
          p.rot += p.vrot;
          p.life--;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        });
        if (particles.length > 0) {
          animId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          animId = null;
        }
      }
      animId = requestAnimationFrame(tick);
    }
  };
})(window.StakeDemo);
