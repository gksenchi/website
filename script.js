/**
 * LLC SENCHI - INTERACTIVE SCRIPT (White Base Theme)
 * Features: Cinematic Calligraphy & FLIP Intro sequence, Canvas Network Particles, Scroll Reveal, Navbar Effects, Form Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================================================
     0. Cinematic Opening Sequence (Center Calligraphy Reveal -> FLIP Slide Right)
     ========================================================================== */
  const quoteContainer = document.querySelector('.ancient-quote-vertical');
  const navbar = document.getElementById('navbar');
  const heroLeft = document.querySelector('.hero-left');
  const skipHint = document.getElementById('intro-skip-hint');
  let introSkippedOrDone = false;
  let charTimers = [];
  let flipTimer = null;

  if (quoteContainer && document.body.classList.contains('hero-intro-mode')) {
    // 1. Wrap each character in span.char across all columns (Right-to-Left column reading order)
    const cols = quoteContainer.querySelectorAll('.quote-col');
    const allChars = [];

    cols.forEach(col => {
      const children = Array.from(col.childNodes);
      col.innerHTML = '';
      children.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          for (let char of text) {
            if (char.trim() === '' && char !== '　') continue;
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = char;
            col.appendChild(span);
            allChars.push(span);
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // Preserve inner elements like <span class="highlight-senchi">先知</span>
          const innerText = node.textContent;
          node.innerHTML = '';
          for (let char of innerText) {
            const span = document.createElement('span');
            span.className = 'char char-inner';
            span.textContent = char;
            node.appendChild(span);
            allChars.push(span);
          }
          col.appendChild(node);
        }
      });
    });

    // Function to finish or skip intro smoothly
    function finishIntro(instant = false) {
      if (introSkippedOrDone) return;
      introSkippedOrDone = true;

      // Clear pending typing timers
      charTimers.forEach(t => clearTimeout(t));
      if (flipTimer) clearTimeout(flipTimer);

      if (instant) {
        // Instant skip on click/ESC
        document.body.classList.remove('hero-intro-mode');
        document.body.classList.remove('hero-intro-sliding');
        if (skipHint) skipHint.style.opacity = '0';
        quoteContainer.style.transition = 'none';
        quoteContainer.style.transform = '';
        if (navbar) navbar.classList.add('intro-revealed');
        if (heroLeft) {
          heroLeft.style.transition = 'none';
          heroLeft.classList.add('intro-revealed');
        }
        allChars.forEach(c => c.classList.add('char-visible'));
        setTimeout(() => {
          if (heroLeft) heroLeft.style.transition = '';
        }, 100);
      } else {
        // FLIP Slide to right position
        const firstRect = quoteContainer.getBoundingClientRect();

        // Remove centered mode so browser places quoteContainer in its natural right-column slot
        document.body.classList.remove('hero-intro-mode');
        document.body.classList.add('hero-intro-sliding');
        if (skipHint) skipHint.style.opacity = '0';

        const lastRect = quoteContainer.getBoundingClientRect();
        const deltaX = firstRect.left - lastRect.left;
        const deltaY = firstRect.top - lastRect.top;

        // Invert (jump back to center invisibly)
        quoteContainer.style.transition = 'none';
        quoteContainer.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

        // Force browser reflow
        quoteContainer.offsetHeight;

        // Play (glide smoothly to natural right position)
        quoteContainer.style.transition = 'transform 1.35s cubic-bezier(0.16, 1, 0.3, 1)';
        quoteContainer.style.transform = 'translate(0, 0)';

        // Reveal navbar and hero messaging
        if (navbar) navbar.classList.add('intro-revealed');
        if (heroLeft) heroLeft.classList.add('intro-revealed');

        setTimeout(() => {
          quoteContainer.style.transition = '';
          quoteContainer.style.transform = '';
          document.body.classList.remove('hero-intro-sliding');
        }, 1400);
      }
    }

    // Allow user to click anywhere or press any key to skip intro
    const skipHandler = () => finishIntro(true);
    window.addEventListener('click', skipHandler, { once: true });
    window.addEventListener('keydown', skipHandler, { once: true });

    // 2. Start character-by-character typing reveal after brief delay
    setTimeout(() => {
      allChars.forEach((charSpan, idx) => {
        const timer = setTimeout(() => {
          if (!introSkippedOrDone) {
            charSpan.classList.add('char-visible');
          }
        }, idx * 78);
        charTimers.push(timer);
      });

      // 3. Schedule FLIP slide right after all chars appear + brief pause
      const totalTypingTime = allChars.length * 78;
      flipTimer = setTimeout(() => {
        if (!introSkippedOrDone) {
          finishIntro(false);
        }
      }, totalTypingTime + 700);
    }, 450);
  }

  /* ==========================================================================
     1. Navbar Scroll Effect & Mobile Menu
     ========================================================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (navbar && window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else if (navbar) {
      navbar.classList.remove('scrolled');
    }
  });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      menuToggle.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.textContent = '☰';
      });
    });
  }

  /* ==========================================================================
     2. Advanced Scroll Reveal & Staggered Animations (Spiral Capital Style)
     ========================================================================== */
  const revealTargets = document.querySelectorAll('.reveal, .reveal-fade-up, .reveal-scale-up, .reveal-header, .reveal-stagger-parent');

  const revealOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ==========================================================================
     3. Interactive Hero Canvas Network Particles (Optimized for White Theme)
     ========================================================================== */
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = document.querySelector('.hero-section').offsetHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      const hero = document.querySelector('.hero-section');
      height = canvas.height = hero ? hero.offsetHeight : window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.min(Math.floor(width / 25), 55);

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.35;
        this.vy = (Math.random() - 0.5) * 0.35;
        this.radius = Math.random() * 2.2 + 1;
        this.color = Math.random() > 0.4 ? 'rgba(197, 155, 39, 0.45)' : 'rgba(15, 23, 42, 0.22)';
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    let mouse = { x: null, y: null, radius: 140 };
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(197, 155, 39, ${0.12 * (1 - distance / 130)})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(15, 23, 42, ${0.22 * (1 - distance / mouse.radius)})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }

  /* ==========================================================================
     5. Contact Form Submission Handling (AJAX)
     ========================================================================== */
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>送信処理中...</span>';
      submitBtn.style.opacity = '0.8';

      const formData = new FormData(contactForm);

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          showToast('送信完了：お問い合わせを受け付けました。担当者よりご連絡いたします。', 'success');
          contactForm.reset();
          submitBtn.textContent = '送信が完了しました ✓';
          submitBtn.style.background = '#10b981';

          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
            submitBtn.style.opacity = '1';
          }, 5000);
        } else {
          let errorMessage = '送信エラー：入力内容をご確認のうえ、再度お試しください。';
          try {
            const data = await response.json();
            if (data && Array.isArray(data.errors) && data.errors.length > 0) {
              console.error('Formspree error:', data.errors);
            }
          } catch (_) {
            // ignore JSON parse error
          }
          showToast(errorMessage, 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          submitBtn.style.opacity = '1';
        }
      } catch (error) {
        console.error('Contact form network error:', error);
        showToast('通信エラー：ネットワーク接続をご確認のうえ、再度お試しください。', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        submitBtn.style.opacity = '1';
      }
    });
  }

  function showToast(message, type = 'success') {
    let toast = document.getElementById('senchi-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'senchi-toast';
      document.body.appendChild(toast);
    }

    toast.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      max-width: 440px;
      padding: 1.2rem 1.6rem;
      background: ${type === 'success' ? '#0f172a' : '#b91c1c'};
      color: #ffffff;
      font-weight: 600;
      font-size: 0.95rem;
      border-radius: 14px;
      box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25);
      z-index: 9999;
      transform: translateY(100px);
      opacity: 0;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      border-left: 5px solid #c59b27;
    `;
    toast.textContent = message;

    setTimeout(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    }, 50);

    setTimeout(() => {
      toast.style.transform = 'translateY(100px)';
      toast.style.opacity = '0';
    }, 5000);
  }
});
