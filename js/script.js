/**
 * Apu's Digital Birthday Surprise
 * Interactive Script - Step-by-Step Experience & Cake Cutting
 */

// Global App State
const state = {
  currentStep: 0,
  totalSteps: 7, // 0: Opening, 1: Hero, 2: Cake, 3: Memories, 4: Family, 5: Letter, 6: Final
  isMusicPlaying: false,
  isCandlesLit: true,
  isCakeCut: false,
  recipientName: "Kakoli Apu",
  birthdayDate: "23rd August",
  wishes: [
    {
      name: "Taiyeeb (Babu)",
      message: "Happy Birthday Mommy! Love you the most! 🍰🧸",
      time: "Just now"
    },
    {
      name: "Little Sister",
      message: "Happy Birthday to my favorite sister & secret keeper! Stay always this beautiful. 💖✨",
      time: "5m ago"
    },
    {
      name: "Family",
      message: "May Almighty bless you with endless peace, health and happiness today & always. 🏡❤️",
      time: "15m ago"
    }
  ]
};

// ===================================================
// Web Audio Synthesizer (Zero broken audio links!)
// ===================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.musicTimer = null;
    this.noteIdx = 0;
    this.notes = [
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.35 }, { f: 293.66, d: 0.7 }, { f: 261.63, d: 0.7 }, { f: 349.23, d: 0.7 }, { f: 329.63, d: 1.2 },
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.35 }, { f: 293.66, d: 0.7 }, { f: 261.63, d: 0.7 }, { f: 392.00, d: 0.7 }, { f: 349.23, d: 1.2 },
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.35 }, { f: 523.25, d: 0.7 }, { f: 440.00, d: 0.7 }, { f: 349.23, d: 0.7 }, { f: 329.63, d: 0.7 }, { f: 293.66, d: 1.2 },
      { f: 466.16, d: 0.35 }, { f: 466.16, d: 0.35 }, { f: 440.00, d: 0.7 }, { f: 349.23, d: 0.7 }, { f: 392.00, d: 0.7 }, { f: 349.23, d: 1.5 }
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.15) {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {
      console.warn("Audio tone error", e);
    }
  }

  playGiftOpenChime() {
    this.init();
    const chords = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chords.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.6, 'triangle', 0.2), idx * 80);
    });
  }

  playCandleBlowWhoosh() {
    this.init();
    this.playTone(700, 0.4, 'sine', 0.12);
    setTimeout(() => this.playTone(400, 0.4, 'sine', 0.08), 80);
  }

  playCakeSlice() {
    this.init();
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.7, 'triangle', 0.22), idx * 70);
    });
  }

  playFanfare() {
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1046.5];
    const delays = [0, 120, 240, 380, 520];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.8, 'triangle', 0.25), delays[i]);
    });
  }

  startMusic() {
    this.init();
    if (state.isMusicPlaying) return;
    state.isMusicPlaying = true;
    this.noteIdx = 0;

    const tick = () => {
      if (!state.isMusicPlaying) return;
      const note = this.notes[this.noteIdx];
      this.playTone(note.f, note.d, 'sine', 0.12);
      this.noteIdx = (this.noteIdx + 1) % this.notes.length;
      this.musicTimer = setTimeout(tick, (note.d + 0.15) * 1000);
    };
    tick();
    updateMusicUI();
  }

  stopMusic() {
    state.isMusicPlaying = false;
    if (this.musicTimer) clearTimeout(this.musicTimer);
    updateMusicUI();
  }

  toggleMusic() {
    if (state.isMusicPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }
}

const audio = new SoundEngine();

// ===================================================
// Background Watermarks Generator
// ===================================================
function initWatermarks() {
  const container = document.getElementById('watermark-container');
  if (!container) return;

  const greetings = [
    "Happy Birthday Kakoli Apu ✨",
    "Happy Birthday Taiyeeb's Mommy 🌸",
    "23rd August 🎂",
    "Best Sister Ever 💕",
    "Queen of Smiles 💖",
    "Forever Cherished 🌟",
    "শুভ জন্মদিন আপু 🌺",
    "Lots of Love & Prayers ❤️",
    "Beautiful Soul ✨",
    "Taiyeeb's Lovely Mommy 🧸",
    "23rd August Celebration 🎈",
    "Joy, Health & Peace 🏡"
  ];

  // Distribute watermarks evenly in grid cells with slight random offset
  const rows = 4;
  const cols = 3;
  let index = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const textEl = document.createElement('div');
      textEl.className = 'watermark-text';
      textEl.innerText = greetings[index % greetings.length];
      
      const topPos = (r * 25) + (Math.random() * 8) + 2;
      const leftPos = (c * 33) + (Math.random() * 10) - 2;
      
      textEl.style.top = `${topPos}%`;
      textEl.style.left = `${leftPos}%`;
      textEl.style.animationDelay = `${(r + c) * 1.5}s`;
      
      container.appendChild(textEl);
      index++;
    }
  }
}

// Ambient Floating Particles (stars & hearts)
function initAmbientParticles() {
  const container = document.getElementById('ambient-particles');
  if (!container) return;

  const icons = ['✨', '💖', '🌸', '🎈', '⭐', '🎂'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'ambient-particle';
    p.innerText = icons[Math.floor(Math.random() * icons.length)];
    p.style.left = `${Math.random() * 96 + 2}%`;
    p.style.fontSize = `${Math.random() * 14 + 14}px`;
    p.style.animationDuration = `${Math.random() * 8 + 8}s`;
    p.style.animationDelay = `${Math.random() * 6}s`;
    container.appendChild(p);
  }
}

// ===================================================
// Step & Screen Navigation
// ===================================================
function goToStep(stepIndex) {
  if (stepIndex < 0 || stepIndex >= state.totalSteps) return;

  state.currentStep = stepIndex;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Update screen visibility
  document.querySelectorAll('.screen-container').forEach((el, idx) => {
    if (idx === stepIndex) {
      el.classList.remove('screen-hidden');
      el.classList.add('screen-active');
    } else {
      el.classList.add('screen-hidden');
      el.classList.remove('screen-active');
    }
  });

  // Update Top Nav & Bottom Bar
  const topNav = document.getElementById('top-nav');
  const bottomNav = document.getElementById('bottom-nav');
  const progressFill = document.getElementById('progress-fill');

  if (stepIndex === 0) {
    // Opening screen hides navs
    if (topNav) topNav.style.display = 'none';
    if (bottomNav) bottomNav.style.display = 'none';
  } else {
    if (topNav) topNav.style.display = 'flex';
    if (bottomNav) bottomNav.style.display = 'flex';

    // Update Progress
    const pct = ((stepIndex) / (state.totalSteps - 1)) * 100;
    if (progressFill) progressFill.style.width = `${Math.max(15, pct)}%`;

    // Update Dots
    document.querySelectorAll('.step-dot').forEach((dot, dIdx) => {
      if (dIdx === stepIndex - 1) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Update Next/Back button text
    const nextBtn = document.getElementById('bottom-next-btn');
    const backBtn = document.getElementById('bottom-back-btn');
    
    if (backBtn) {
      backBtn.style.opacity = stepIndex === 1 ? '0.4' : '1';
      backBtn.disabled = stepIndex === 1;
    }

    if (nextBtn) {
      if (stepIndex === state.totalSteps - 1) {
        nextBtn.innerHTML = `<span>Replay 🎁</span>`;
      } else if (stepIndex === 1) {
        nextBtn.innerHTML = `<span>Cut The Cake 🎂 ➜</span>`;
      } else if (stepIndex === 2) {
        nextBtn.innerHTML = `<span>View Memories 📸 ➜</span>`;
      } else {
        nextBtn.innerHTML = `<span>Next Step ➜</span>`;
      }
    }
  }
}

// Expose globally for any inline onclick bindings
window.goToStep = goToStep;
window.nextStep = nextStep;
window.prevStep = prevStep;

function nextStep() {
  audio.playTone(600, 0.15, 'sine', 0.1);
  if (state.currentStep === state.totalSteps - 1) {
    // Replay
    goToStep(0);
  } else {
    goToStep(state.currentStep + 1);
  }
}

function prevStep() {
  audio.playTone(450, 0.15, 'sine', 0.1);
  if (state.currentStep > 1) {
    goToStep(state.currentStep - 1);
  }
}

// ===================================================
// Cake Cutting Logic (Smooth, satisfying cut!)
// ===================================================
function initCakeCeremony() {
  const blowBtn = document.getElementById('blow-candles-btn');
  const cutBtn = document.getElementById('cut-cake-btn');
  const cakeLeft = document.getElementById('cake-left');
  const cakeRight = document.getElementById('cake-right');
  const knife = document.getElementById('knife-element');
  const sliceGlow = document.getElementById('slice-glow');
  const flames = document.querySelectorAll('.flame');
  const cakePrompt = document.getElementById('cake-prompt');
  const cakeCelebrationBanner = document.getElementById('cake-celebration-banner');

  // Blow out candles
  const blowCandles = () => {
    if (!state.isCandlesLit) return;
    state.isCandlesLit = false;
    audio.playCandleBlowWhoosh();

    flames.forEach(f => f.classList.add('extinguished'));
    
    if (cakePrompt) {
      cakePrompt.innerHTML = "✨ Wish sealed! Now take the knife and make the sweet cut! 🔪";
    }
    if (blowBtn) blowBtn.style.display = 'none';
    if (cutBtn) cutBtn.style.display = 'inline-flex';
  };

  if (blowBtn) blowBtn.addEventListener('click', blowCandles);

  // Candles click handler
  document.querySelectorAll('.candle-item').forEach(c => {
    c.addEventListener('click', blowCandles);
  });

  // Cut Cake
  if (cutBtn) {
    cutBtn.addEventListener('click', () => {
      if (state.isCakeCut) return;
      state.isCakeCut = true;

      // 1. Knife slices down smoothly
      if (knife) knife.classList.add('slicing');
      audio.playCakeSlice();

      // 2. Midpoint: slice glow line flashes
      setTimeout(() => {
        if (sliceGlow) sliceGlow.classList.add('active');
      }, 350);

      // 3. Cake splits apart smoothly & knife recedes
      setTimeout(() => {
        if (cakeLeft) cakeLeft.classList.add('cut');
        if (cakeRight) cakeRight.classList.add('cut');
        if (sliceGlow) sliceGlow.classList.remove('active');
        if (knife) knife.style.opacity = '0';

        // 4. Confetti Explosion
        triggerCelebrationConfetti();
        audio.playFanfare();

        // 5. Reveal celebration message
        if (cakeCelebrationBanner) {
          cakeCelebrationBanner.style.display = 'block';
        }
        if (cutBtn) cutBtn.style.display = 'none';
        if (cakePrompt) {
          cakePrompt.innerHTML = "🎉 HAPPY BIRTHDAY KAKOLI APU! May your year be sweet & full of joy! 🎂✨";
        }
      }, 700);
    });
  }
}

// Confetti burst using canvas-confetti library
function triggerCelebrationConfetti() {
  if (typeof confetti !== 'function') return;

  const count = 180;
  const colors = ['#E98BA3', '#FFF1D6', '#EED7FF', '#E8C878', '#705860', '#F8D7E1'];

  confetti({
    particleCount: count,
    spread: 90,
    origin: { y: 0.65 },
    colors: colors
  });

  setTimeout(() => {
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 65,
      origin: { x: 0.05, y: 0.7 },
      colors: colors
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 65,
      origin: { x: 0.95, y: 0.7 },
      colors: colors
    });
  }, 400);
}

// ===================================================
// Music & UI Controls
// ===================================================
function updateMusicUI() {
  const btnText = document.getElementById('music-btn-text');
  const eqBars = document.querySelectorAll('.equalizer-bar');

  if (state.isMusicPlaying) {
    if (btnText) btnText.innerText = "Music Playing 🎵";
    eqBars.forEach(b => b.classList.add('playing'));
  } else {
    if (btnText) btnText.innerText = "Play Music 🔊";
    eqBars.forEach(b => b.classList.remove('playing'));
  }
}

// ===================================================
// Wish Jar / Guestbook
// ===================================================
function initWishJar() {
  const form = document.getElementById('wish-form');
  const nameInput = document.getElementById('wish-name-input');
  const textInput = document.getElementById('wish-text-input');
  const container = document.getElementById('wishes-list-container');

  const renderWishes = () => {
    if (!container) return;
    container.innerHTML = state.wishes.map(w => `
      <div style="background:#FFF7F5; border:1px solid #F8D7E1; padding:12px 16px; border-radius:14px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <div style="font-weight:700; font-size:13px; color:#705860;">${escapeHtml(w.name)} <span style="font-weight:400; font-size:11px; color:#807477; margin-left:6px;">${w.time}</span></div>
          <div style="font-size:14px; color:#3F3540; margin-top:3px; line-height:1.4;">${escapeHtml(w.message)}</div>
        </div>
        <span style="font-size:14px; color:#E98BA3;">💖</span>
      </div>
    `).join('');
  };

  renderWishes();

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (nameInput && nameInput.value.trim()) || "Well-wisher";
      const message = (textInput && textInput.value.trim());
      if (!message) return;

      state.wishes.unshift({
        name: name,
        message: message,
        time: "Just now"
      });

      audio.playTone(880, 0.2, 'sine', 0.2);
      renderWishes();
      if (textInput) textInput.value = '';
    });
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ===================================================
// Lightbox Modal for Memories
// ===================================================
function initLightbox() {
  const modal = document.getElementById('photo-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCaption = document.getElementById('modal-caption');
  const closeBtn = document.getElementById('modal-close-btn');

  document.querySelectorAll('.polaroid-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const caption = card.querySelector('.polaroid-caption');
      if (img && modalImg && modal) {
        modalImg.src = img.src;
        if (modalCaption && caption) modalCaption.innerText = caption.innerText;
        modal.classList.add('open');
        audio.playTone(800, 0.15, 'sine', 0.15);
      }
    });
  });

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }
}

// Copy Letter
function initLetterActions() {
  const copyBtn = document.getElementById('copy-letter-btn');
  const chimeBtn = document.getElementById('play-letter-chime-btn');

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const letterText = document.getElementById('letter-text-content');
      if (letterText) {
        navigator.clipboard.writeText(letterText.innerText);
        copyBtn.innerText = "Copied! 💖";
        audio.playTone(880, 0.2, 'sine', 0.2);
        setTimeout(() => copyBtn.innerText = "Copy Letter 📋", 2000);
      }
    });
  }

  if (chimeBtn) {
    chimeBtn.addEventListener('click', () => {
      audio.playGiftOpenChime();
    });
  }
}

// ===================================================
// Bootstrap App on Page Load
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
  initWatermarks();
  initAmbientParticles();
  initCakeCeremony();
  initWishJar();
  initLightbox();
  initLetterActions();

  // Gift opening trigger
  const openSurpriseBtn = document.getElementById('open-surprise-btn');
  const giftBox = document.getElementById('opening-gift-box');
  const giftLid = document.getElementById('opening-gift-lid');

  const triggerOpen = () => {
    audio.playGiftOpenChime();
    audio.startMusic();

    if (giftLid) {
      giftLid.style.transform = 'translateY(-45px) rotate(-18deg)';
    }

    setTimeout(() => {
      goToStep(1); // Go to Hero
    }, 900);
  };

  if (openSurpriseBtn) openSurpriseBtn.addEventListener('click', triggerOpen);
  if (giftBox) giftBox.addEventListener('click', triggerOpen);

  // Stepper Next / Prev Buttons
  const nextBtn = document.getElementById('bottom-next-btn');
  const backBtn = document.getElementById('bottom-back-btn');
  const heroNextBtn = document.getElementById('hero-next-btn');
  const cakeNextBtn = document.getElementById('cake-next-btn');
  const memoriesNextBtn = document.getElementById('memories-next-btn');
  const peopleNextBtn = document.getElementById('people-next-btn');
  const letterNextBtn = document.getElementById('letter-next-btn');

  if (nextBtn) nextBtn.addEventListener('click', nextStep);
  if (backBtn) backBtn.addEventListener('click', prevStep);
  if (heroNextBtn) heroNextBtn.addEventListener('click', nextStep);
  if (cakeNextBtn) cakeNextBtn.addEventListener('click', nextStep);
  if (memoriesNextBtn) memoriesNextBtn.addEventListener('click', nextStep);
  if (peopleNextBtn) peopleNextBtn.addEventListener('click', nextStep);
  if (letterNextBtn) letterNextBtn.addEventListener('click', nextStep);

  // Music floating button
  const musicBtn = document.getElementById('floating-music-toggle');
  if (musicBtn) musicBtn.addEventListener('click', () => audio.toggleMusic());

  // Top header replay
  const replayBtn = document.getElementById('top-replay-btn');
  if (replayBtn) replayBtn.addEventListener('click', () => goToStep(0));

  // Final screen replay
  const finalReplayBtn = document.getElementById('final-replay-btn');
  if (finalReplayBtn) finalReplayBtn.addEventListener('click', () => goToStep(0));

  // Initialize at step 0 (Opening)
  goToStep(0);
});
