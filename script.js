/* ======================================================
   LSY — Summer Slam 2026 & Grace Gala 2026
   Cinematic Website — Complete JavaScript
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ─── GLOBALS ────────────────────────────────────────
  const isMobile = window.innerWidth < 768;
  let heroParticleSystem = null;
  let introParticleSystem = null;

  const REGISTRATION_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSd5XyTN6auUqQ6KlfndC7biuKtyEYuOk8IvewpCWcnnBpF6ww/viewform?usp=publish-editor';


  // ═══════════════════════════════════════════════════
  // 1. PARTICLE SYSTEM
  // ═══════════════════════════════════════════════════

  class ParticleSystem {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.animationId = null;
      this.isDestroyed = false;

      this.options = {
        count: options.count || 60,
        colors: options.colors || [
          'rgba(77,124,255,0.6)',
          'rgba(123,47,255,0.5)',
          'rgba(168,85,247,0.4)'
        ],
        maxSize: options.maxSize || 3,
        speed: options.speed || 0.3,
        connectDistance: options.connectDistance || 0,
      };

      this.resize();
      this.init();
      this.animate();

      this._resizeHandler = () => this.resize();
      window.addEventListener('resize', this._resizeHandler);
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = parent.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    init() {
      this.particles = [];
      for (let i = 0; i < this.options.count; i++) {
        this.particles.push(this.createParticle());
      }
    }

    createParticle() {
      const colors = this.options.colors;
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * this.options.speed * 2,
        vy: (Math.random() - 0.5) * this.options.speed * 2,
        size: Math.random() * (this.options.maxSize - 1) + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.5 + 0.3,
        pulseSpeed: Math.random() * 0.02 + 0.005,
        pulsePhase: Math.random() * Math.PI * 2,
      };
    }

    update(p) {
      // Gentle floating motion with slight sine wave drift
      p.x += p.vx + Math.sin(Date.now() * 0.0003 + p.pulsePhase) * 0.05;
      p.y += p.vy + Math.cos(Date.now() * 0.0004 + p.pulsePhase) * 0.05;

      // Wrap around edges
      if (p.x < -p.size) p.x = this.width + p.size;
      if (p.x > this.width + p.size) p.x = -p.size;
      if (p.y < -p.size) p.y = this.height + p.size;
      if (p.y > this.height + p.size) p.y = -p.size;

      // Pulse opacity
      p.opacity = 0.3 + Math.sin(Date.now() * p.pulseSpeed + p.pulsePhase) * 0.2;
    }

    draw(p) {
      const ctx = this.ctx;
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
      gradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, p.opacity + ')'));
      gradient.addColorStop(0.4, p.color.replace(/[\d.]+\)$/, (p.opacity * 0.5) + ')'));
      gradient.addColorStop(1, p.color.replace(/[\d.]+\)$/, '0)'));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Bright core
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/[\d.]+\)$/, (p.opacity * 0.9) + ')');
      ctx.fill();
    }

    drawConnections() {
      if (!this.options.connectDistance) return;
      const dist = this.options.connectDistance;
      const ctx = this.ctx;
      for (let i = 0; i < this.particles.length; i++) {
        for (let j = i + 1; j < this.particles.length; j++) {
          const dx = this.particles[i].x - this.particles[j].x;
          const dy = this.particles[i].y - this.particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < dist) {
            const alpha = (1 - d / dist) * 0.15;
            ctx.beginPath();
            ctx.moveTo(this.particles[i].x, this.particles[i].y);
            ctx.lineTo(this.particles[j].x, this.particles[j].y);
            ctx.strokeStyle = `rgba(77,124,255,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    animate() {
      if (this.isDestroyed) return;

      this.ctx.clearRect(0, 0, this.width, this.height);

      for (const p of this.particles) {
        this.update(p);
        this.draw(p);
      }

      this.drawConnections();

      this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
      this.isDestroyed = true;
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
      window.removeEventListener('resize', this._resizeHandler);
      this.particles = [];
    }
  }


  // ═══════════════════════════════════════════════════
  // 2. EVENT DATA
  // ═══════════════════════════════════════════════════

  const sportsEvents = [
    { id: 's1', icon: '🏃', title: '100m Race', fee: '₹300', rules: ['Individual event', 'Standard athletics rules apply', 'Spikes not allowed', 'False start leads to disqualification'] },
    { id: 's2', icon: '🏃‍♂️', title: '200m Race', fee: '₹300', rules: ['Individual event', 'Standard athletics rules apply', 'Lane discipline must be maintained'] },
    { id: 's3', icon: '🏅', title: '400m Race', fee: '₹300', rules: ['Individual event', 'Standard athletics rules apply', 'Staggered start'] },
    { id: 's4', icon: '🤝', title: 'Relay Race', fee: '₹500', rules: ['Team event', 'Baton must be exchanged within the designated zone', 'Dropping the baton does not lead to disqualification but time continues'] },
    { id: 's5', icon: '🏋️', title: 'Shot Put', fee: '₹300', rules: ['Individual event', 'Standard throwing rules apply', 'Three attempts per participant', 'Farthest throw wins'] },
    { id: 's6', icon: '🦘', title: 'Long Jump', fee: '₹300', rules: ['Individual event', 'Three attempts per participant', 'Crossing the board results in a foul', 'Farthest legal jump wins'] },
    { id: 's7', icon: '🎯', title: 'Javelin Throw', fee: '₹300', rules: ['Individual event', 'Standard throwing rules apply', 'Three attempts per participant', 'Safety rules strictly enforced'] },
    { id: 's8', icon: '⚽', title: 'Football', fee: '₹500', rules: ['Team event', 'Standard football rules', 'Referee decision is final', 'Fair play expected'] },
    { id: 's9', icon: '🎲', title: 'Carrom', fee: 'Singles ₹250 / Doubles ₹350', rules: ['Singles and Doubles categories', 'Standard carrom board rules', 'ICF rules apply', 'Time limit per game may apply'] },
    { id: 's10', icon: '♟️', title: 'Chess', fee: '₹300', rules: ['Individual event', 'Standard FIDE rules apply', 'Time control will be announced', 'Touch-move rule enforced'] },
    { id: 's11', icon: '🏐', title: 'Throwball', fee: '₹500', rules: ['Team event', 'Standard throwball rules apply', 'Fair play expected', 'Referee decision is final'] },
    { id: 's12', icon: '🏏', title: 'Cricket (Box)', fee: '₹500', rules: ['Team event', 'Box cricket rules apply', 'Limited overs format', 'Boundary rules specific to venue'] }
  ];

  const onStageEvents = [
    {
      id: 'o1', icon: '💃', title: 'Group Dance', fee: 'Team Event',
      rules: [
        '<h4>Participants</h4>', '4–10 members per team',
        '<h4>Duration</h4>', '3–5 minutes',
        '<h4>Guidelines</h4>', 'Spiritual songs only', 'Props allowed if safe and manageable', 'Report 30 minutes before your slot', 'Songs must be submitted via pendrive',
        '<h4>Judging Criteria</h4>', 'Coordination', 'Creativity', 'Expressions', 'Costume'
      ]
    },
    {
      id: 'o2', icon: '🎤', title: 'Group Singing', fee: 'Team Event',
      rules: [
        '<h4>Participants</h4>', '6–12 members including musicians',
        '<h4>Duration</h4>', '3–4 minutes',
        '<h4>Guidelines</h4>', 'Spiritual songs only', 'Live singing only — no karaoke or pre-recorded tracks',
        '<h4>Judging Criteria</h4>', 'Harmony', 'Voice quality', 'Presentation'
      ]
    },
    {
      id: 'o3', icon: '🎙️', title: 'Solo Singing', fee: 'Individual Event',
      rules: [
        '<h4>Participants</h4>', 'Individual participation only',
        '<h4>Duration</h4>', '2–3 minutes',
        '<h4>Guidelines</h4>', 'Spiritual songs only', 'Karaoke tracks allowed',
        '<h4>Judging Criteria</h4>', 'Pitch accuracy', 'Expression', 'Confidence'
      ]
    },
    {
      id: 'o4', icon: '🎶', title: 'Solo Adapt Tune', fee: 'Individual Event',
      rules: [
        '<h4>Participants</h4>', 'Individual participation',
        '<h4>Format</h4>', 'A song is played on the spot', 'Participant must adapt and perform instantly',
        '<h4>Guidelines</h4>', 'Respectful dance and movement only', 'Vulgar or inappropriate steps = immediate disqualification'
      ]
    }
  ];

  const offStageEvents = [
    {
      id: 'f1', icon: '📺', title: 'Channel Surfing', fee: 'Team Event',
      rules: [
        '<h4>Participants</h4>', '4 participants per team',
        '<h4>Format</h4>', 'Topics given on the spot', 'Fast role switching between TV channel styles',
        '<h4>Guidelines</h4>', 'No vulgar or inappropriate content',
        '<h4>Judging Criteria</h4>', 'Creativity', 'Coordination', 'Spontaneity'
      ]
    },
    {
      id: 'f2', icon: '🗺️', title: 'Treasure Hunt', fee: 'Team Event',
      rules: [
        '<h4>Participants</h4>', '4 members per team',
        '<h4>Format</h4>', 'Follow clues in sequential order', 'Each clue leads to the next',
        '<h4>Guidelines</h4>', 'Damaging church property = immediate disqualification',
        '<h4>Winning</h4>', 'First team to find the treasure wins'
      ]
    },
    {
      id: 'f3', icon: '🎨', title: 'Face Painting', fee: 'Team Event',
      rules: [
        '<h4>Participants</h4>', '2 members per team',
        '<h4>Theme</h4>', 'Spiritual',
        '<h4>Duration</h4>', '30 minutes',
        '<h4>Guidelines</h4>', 'Bring your own materials', 'No reference images allowed during competition',
        '<h4>Judging Criteria</h4>', 'Creativity', 'Neatness'
      ]
    },
    {
      id: 'f4', icon: '👑', title: 'Ramp Walk (Bible Character)', fee: 'Individual Event',
      rules: [
        '<h4>Participants</h4>', 'Individual participation',
        '<h4>Format</h4>', 'Portray a Bible character on the ramp',
        '<h4>Guidelines</h4>', 'Modest dressing is mandatory', 'No mocking or inappropriate acts',
        '<h4>Judging Criteria</h4>', 'Costume design', 'Presentation', 'Character portrayal accuracy'
      ]
    }
  ];

  const bearers = [
    { name: 'Rev. Fr. HENRICK JOHN ANTHONY', role: 'Youth Director', initials: 'HJ', isDirector: true },
    { name: 'Kevin Dashwood', role: 'President', initials: 'KD' },
    { name: 'Rosanna Pinheiro', role: 'Vice President', initials: 'RP' },
    { name: 'Nithin Joseph', role: 'Treasurer', initials: 'NJ' },
    { name: 'Joeson Noel', role: 'Secretary', initials: 'JN' },
    { name: 'Laura Noel', role: 'Joint Secretary', initials: 'LN' },
    { name: 'Allan Peters', role: 'Spiritual Secretary', initials: 'AP' },
    { name: 'Linda Lisancie', role: 'Cultural Secretary', initials: 'LL' },
    { name: 'Nancy Anthony', role: 'Social Secretary', initials: 'NA' },
    { name: 'Godwin Brisson', role: 'Sports Secretary', initials: 'GB' }
  ];


  // ═══════════════════════════════════════════════════
  // 3. INTRO SCREEN ANIMATIONS
  // ═══════════════════════════════════════════════════

  // Initialize intro particles
  const introCanvas = document.getElementById('intro-particles');
  if (introCanvas) {
    introParticleSystem = new ParticleSystem(introCanvas, {
      count: isMobile ? 40 : 80,
      colors: ['rgba(77,124,255,0.6)', 'rgba(123,47,255,0.5)', 'rgba(168,85,247,0.4)'],
      maxSize: 3,
      speed: 0.3
    });
  }

  // Stagger-reveal intro elements
  const reveals = document.querySelectorAll('#intro-content [data-reveal]');
  reveals.forEach((el, i) => {
    setTimeout(() => el.classList.add('revealed'), 300 + i * 200);
  });


  // ═══════════════════════════════════════════════════
  // 4. ENTER BUTTON — CLICK HANDLER
  // ═══════════════════════════════════════════════════

  const enterBtn = document.getElementById('enter-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      // Ripple effect
      const rect = enterBtn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ripple = enterBtn.querySelector('.btn-ripple');

      if (ripple) {
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('active');
        setTimeout(() => ripple.classList.remove('active'), 600);
      }

      // Prevent double-clicks
      enterBtn.disabled = true;

      // After short delay, begin transition
      setTimeout(() => {
        const introContent = document.getElementById('intro-content');
        const introScreen = document.getElementById('intro-screen');

        // Fade out intro content
        if (introContent) introContent.classList.add('fading');

        // After fade-out, hide intro and start church doors
        setTimeout(() => {
          if (introScreen) introScreen.style.display = 'none';

          // Destroy intro particles to free resources
          if (introParticleSystem) {
            introParticleSystem.destroy();
            introParticleSystem = null;
          }

          // Start church door animation
          playChurchAnimation();
        }, 600);
      }, 300);
    });
  }


  // ═══════════════════════════════════════════════════
  // 5. CHURCH DOOR ANIMATION SEQUENCE
  // ═══════════════════════════════════════════════════

  function playChurchAnimation() {
    const overlay = document.getElementById('church-overlay');
    if (!overlay) { showMainWebsite(); return; }

    const archContainer = overlay.querySelector('.arch-container');
    const doorsWrapper = overlay.querySelector('.doors-wrapper');
    const divineLight = overlay.querySelector('.divine-light');
    const rays = overlay.querySelector('.divine-rays');

    overlay.style.display = 'flex';
    overlay.setAttribute('aria-hidden', 'false');

    // T+0ms: Fade in overlay and haze
    requestAnimationFrame(() => {
      overlay.classList.add('active');
    });

    // T+300ms: Arch frame fades in and scales from 0.8 → 1
    setTimeout(() => {
      if (archContainer) archContainer.classList.add('arch-visible');
    }, 300);

    // T+1200ms: Doors begin to open (rotateY transform)
    setTimeout(() => {
      if (doorsWrapper) doorsWrapper.classList.add('doors-opening');
    }, 1200);

    // T+1500ms: Divine light begins to expand
    setTimeout(() => {
      if (divineLight) divineLight.classList.add('light-expanding');
    }, 1500);

    // T+1800ms: Light rays appear with stagger
    setTimeout(() => {
      if (rays) rays.classList.add('rays-visible');
    }, 1800);

    // T+2800ms: Zoom through — entire scene scales up and fades
    setTimeout(() => {
      if (archContainer) archContainer.classList.add('zoom-through');
    }, 2800);

    // T+3500ms: Transition to main website
    setTimeout(() => {
      overlay.style.display = 'none';
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      showMainWebsite();
    }, 3500);
  }


  // ═══════════════════════════════════════════════════
  // 6. SHOW MAIN WEBSITE
  // ═══════════════════════════════════════════════════

  function showMainWebsite() {
    const mainWebsite = document.getElementById('main-website');
    if (!mainWebsite) return;

    mainWebsite.classList.remove('hidden');
    mainWebsite.style.animation = 'fadeIn 1s ease';

    // Initialize hero particles
    const heroCanvas = document.getElementById('hero-particles');
    if (heroCanvas) {
      heroParticleSystem = new ParticleSystem(heroCanvas, {
        count: isMobile ? 30 : 60,
        colors: ['rgba(77,124,255,0.4)', 'rgba(123,47,255,0.3)'],
        maxSize: 2.5,
        speed: 0.2
      });
    }

    // Start scroll reveal observer
    initScrollReveal();

    // Initialize navbar
    initNavbar();

    // Initialize smooth scrolling
    initSmoothScroll();
  }


  // ═══════════════════════════════════════════════════
  // 7. NAVBAR FUNCTIONALITY
  // ═══════════════════════════════════════════════════

  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('nav-hamburger');
    const mobileOverlay = document.getElementById('mobile-nav-overlay');
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

    if (!navbar) return;

    // Scroll effect — add 'scrolled' class when scrolled past 50px
    let lastScrollY = 0;
    let ticking = false;

    function onScroll() {
      lastScrollY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(() => {
          navbar.classList.toggle('scrolled', lastScrollY > 50);

          // Active link tracking
          const sections = document.querySelectorAll('section[id]');
          let current = '';
          sections.forEach(section => {
            const top = section.offsetTop - 100;
            if (lastScrollY >= top) current = section.id;
          });
          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === '#' + current);
          });

          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Hamburger toggle
    if (hamburger && mobileOverlay) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        mobileOverlay.classList.toggle('open');
        document.body.style.overflow = mobileOverlay.classList.contains('open') ? 'hidden' : '';
      });

      // Close mobile nav on link click
      document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileOverlay.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }
  }


  // ═══════════════════════════════════════════════════
  // 8. SCROLL REVEAL
  // ═══════════════════════════════════════════════════

  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.scroll-reveal').forEach(el => {
      if (!el.classList.contains('revealed')) {
        observer.observe(el);
      }
    });
  }


  // ═══════════════════════════════════════════════════
  // 9. SMOOTH SCROLL FOR ANCHOR LINKS
  // ═══════════════════════════════════════════════════

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        e.preventDefault();

        const navbarHeight = document.getElementById('navbar')?.offsetHeight || 70;
        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      });
    });
  }


  // ═══════════════════════════════════════════════════
  // 10. RENDER EVENT CARDS
  // ═══════════════════════════════════════════════════

  function renderEventCards() {
    renderGrid('sports-grid', sportsEvents);
    renderGrid('onstage-grid', onStageEvents);
    renderGrid('offstage-grid', offStageEvents);
  }

  function renderGrid(gridId, events) {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    grid.innerHTML = events.map(event => `
      <div class="event-card scroll-reveal" data-event-id="${event.id}" role="button" tabindex="0" aria-label="View ${event.title} details">
        <div class="event-card-glow"></div>
        <div class="event-card-icon">${event.icon}</div>
        <h4 class="event-card-title">${event.title}</h4>
        <p class="event-card-fee">${event.fee}</p>
        <p class="event-card-hint">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          Click for details &amp; registration
        </p>
      </div>
    `).join('');
  }


  // ═══════════════════════════════════════════════════
  // 11. EVENT CARD INTERACTIONS — 3D TILT + CLICK
  // ═══════════════════════════════════════════════════

  function initCardTilt() {
    document.querySelectorAll('.event-card').forEach(card => {
      // 3D tilt on mousemove (desktop only)
      if (!isMobile) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px)`;

          // Move the glow effect with cursor
          const glow = card.querySelector('.event-card-glow');
          if (glow) {
            glow.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(77,124,255,0.15), transparent 60%)`;
          }
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          const glow = card.querySelector('.event-card-glow');
          if (glow) glow.style.background = '';
        });
      }

      // Click to open modal
      card.addEventListener('click', () => openModal(card.dataset.eventId));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card.dataset.eventId);
        }
      });
    });
  }


  // ═══════════════════════════════════════════════════
  // 12. MODAL SYSTEM
  // ═══════════════════════════════════════════════════

  function openModal(eventId) {
    const allEvents = [...sportsEvents, ...onStageEvents, ...offStageEvents];
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;

    const modal = document.getElementById('event-modal');
    const modalIcon = document.getElementById('modal-icon');
    const modalTitle = document.getElementById('modal-title');
    const modalFee = document.getElementById('modal-fee');
    const rulesContainer = document.getElementById('modal-rules');

    if (!modal) return;

    if (modalIcon) modalIcon.textContent = event.icon;
    if (modalTitle) modalTitle.textContent = event.title;
    if (modalFee) modalFee.textContent = event.fee;

    // Render rules with heading support
    if (rulesContainer) {
      let rulesHTML = '<ul>';
      event.rules.forEach(rule => {
        if (rule.startsWith('<h4>')) {
          rulesHTML += '</ul>' + rule + '<ul>';
        } else {
          rulesHTML += `<li>${rule}</li>`;
        }
      });
      rulesHTML += '</ul>';
      rulesContainer.innerHTML = rulesHTML;
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus trap: focus the close button
    const closeBtn = document.getElementById('modal-close');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 100);
  }

  function closeModal() {
    const modal = document.getElementById('event-modal');
    if (!modal) return;

    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Modal close event listeners
  const modalCloseBtn = document.getElementById('modal-close');
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  const modalBackdrop = document.querySelector('.modal-backdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeModal);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });


  // ═══════════════════════════════════════════════════
  // 13. EVENT TABS
  // ═══════════════════════════════════════════════════

  function initEventTabs() {
    const tabs = document.querySelectorAll('.event-tab');
    const panels = document.querySelectorAll('.events-panel');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Deactivate all
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));

        // Activate clicked tab and its panel
        tab.classList.add('active');
        const panelId = tab.dataset.tab + '-panel';
        const panel = document.getElementById(panelId);
        if (panel) panel.classList.add('active');

        // Re-initialize tilt for newly visible cards
        initCardTilt();

        // Re-observe scroll reveals for new panel
        initScrollReveal();
      });
    });
  }


  // ═══════════════════════════════════════════════════
  // 14. OFFICE BEARERS RENDERING
  // ═══════════════════════════════════════════════════

  function renderBearers() {
    const grid = document.getElementById('bearers-grid');
    if (!grid) return;

    grid.innerHTML = bearers.map(b => `
      <div class="bearer-card${b.isDirector ? ' director' : ''} scroll-reveal">
        <div class="bearer-avatar">${b.initials}</div>
        <p class="bearer-name">${b.name}</p>
        <p class="bearer-role">${b.role}</p>
      </div>
    `).join('');
  }


  // ═══════════════════════════════════════════════════
  // 15. INITIALIZATION FLOW
  // ═══════════════════════════════════════════════════

  // Render event cards into grids
  renderEventCards();

  // Render office bearers
  renderBearers();

  // Set up event tabs
  initEventTabs();

  // Initialize card tilt for default active panel
  initCardTilt();

  // Note: Navbar, scroll reveal, hero particles, and smooth scroll
  // are initialized AFTER the church door animation completes
  // (inside showMainWebsite())


  // ═══════════════════════════════════════════════════
  // 16. WINDOW RESIZE HANDLER
  // ═══════════════════════════════════════════════════

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Particle systems handle their own resize via their listener.
      // Re-check mobile state for future interactions.
    }, 250);
  });


  // ═══════════════════════════════════════════════════
  // 17. VISIBILITY API — PAUSE PARTICLES WHEN HIDDEN
  // ═══════════════════════════════════════════════════

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Pause particle animations when tab is not visible
      if (introParticleSystem && introParticleSystem.animationId) {
        cancelAnimationFrame(introParticleSystem.animationId);
        introParticleSystem.animationId = null;
      }
      if (heroParticleSystem && heroParticleSystem.animationId) {
        cancelAnimationFrame(heroParticleSystem.animationId);
        heroParticleSystem.animationId = null;
      }
    } else {
      // Resume when tab becomes visible again
      if (introParticleSystem && !introParticleSystem.isDestroyed && !introParticleSystem.animationId) {
        introParticleSystem.animate();
      }
      if (heroParticleSystem && !heroParticleSystem.isDestroyed && !heroParticleSystem.animationId) {
        heroParticleSystem.animate();
      }
    }
  });

}); // end DOMContentLoaded
