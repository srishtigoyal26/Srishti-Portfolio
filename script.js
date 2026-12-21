(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     0. Time-of-Day Hero Greeting
     ------------------------------------------------------------------------ */
  var timeGreetingEl = document.getElementById('timeGreeting');
  if (timeGreetingEl) {
    var hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      timeGreetingEl.textContent = 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      timeGreetingEl.textContent = 'Good afternoon';
    } else {
      timeGreetingEl.textContent = 'Good evening';
    }
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle
     ------------------------------------------------------------------------ */
  var themeToggle = document.getElementById('themeToggle');
  var root = document.documentElement;

  function syncThemeButton() {
    if (!themeToggle) return;
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  syncThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('srishti-theme', nextTheme);
      } catch (e) {}
      syncThemeButton();
    });
  }

  /* ------------------------------------------------------------------------
     2. Smart Navbar (Hide on scroll down, return on scroll up) & Mobile Nav
     ------------------------------------------------------------------------ */
  var siteHeader = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');
  var lastScrollY = window.scrollY;
  var scrollTicking = false;

  function isMobileMenuOpen() {
    return mobileNav && !mobileNav.hidden;
  }

  function setMobileMenu(open) {
    if (!mobileNav || !menuToggle) return;
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open && siteHeader) {
      siteHeader.classList.remove('is-hidden');
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      setMobileMenu(!isMobileMenuOpen());
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });
  }

  function updateHeaderOnScroll() {
    if (!siteHeader) return;
    var currentY = window.scrollY;

    if (currentY <= 80 || isMobileMenuOpen() || siteHeader.contains(document.activeElement)) {
      siteHeader.classList.remove('is-hidden');
    } else if (currentY > lastScrollY + 6) {
      siteHeader.classList.add('is-hidden');
    } else if (currentY < lastScrollY - 6) {
      siteHeader.classList.remove('is-hidden');
    }

    lastScrollY = currentY;
  }

  /* ------------------------------------------------------------------------
     3. Active Nav Sliding Underline
     ------------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var navIndicator = document.getElementById('navIndicator');
  var navDesktop = document.querySelector('.nav-desktop');
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('data-section'));
    })
    .filter(Boolean);

  function moveNavIndicator(activeLink) {
    if (!navIndicator || !navDesktop) return;
    if (!activeLink) {
      navIndicator.classList.remove('is-visible');
      return;
    }

    var linkRect = activeLink.getBoundingClientRect();
    var navRect = navDesktop.getBoundingClientRect();
    var left = linkRect.left - navRect.left + 14;
    var width = Math.max(0, linkRect.width - 28);

    navIndicator.style.transform = 'translateX(' + left + 'px) scaleX(' + width / 100 + ')';
    navIndicator.classList.add('is-visible');
  }

  function updateActiveNav() {
    if (!sections.length) return;
    var marker = window.scrollY + 140;
    var currentSection = null;

    sections.forEach(function (sec) {
      if (sec.offsetTop <= marker) {
        currentSection = sec;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      currentSection = sections[sections.length - 1];
    }

    var activeLink = null;
    navLinks.forEach(function (link) {
      var isMatch = currentSection && link.getAttribute('data-section') === currentSection.id;
      link.classList.toggle('is-active', Boolean(isMatch));
      if (isMatch) activeLink = link;
    });

    moveNavIndicator(activeLink);
  }

  window.addEventListener('resize', updateActiveNav);

  /* ------------------------------------------------------------------------
     4. Scroll Reveal (Once) & Skill Chips Stagger
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.skill-row').forEach(function (row) {
    row.querySelectorAll('.skill-chip').forEach(function (chip, idx) {
      chip.style.setProperty('--chip-i', String(idx));
    });
  });

  /* Skill Filter Tabs */
  var filterTabs = Array.prototype.slice.call(document.querySelectorAll('[data-skill-filter]'));
  var skillRows = Array.prototype.slice.call(document.querySelectorAll('.skill-row[data-skill-group]'));

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-skill-filter');

      filterTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      skillRows.forEach(function (row) {
        var group = row.getAttribute('data-skill-group');
        var show = filter === 'all' || group === filter;
        row.hidden = !show;
        if (show) {
          row.classList.add('is-visible');
        }
      });
    });
  });

  var revealTargets = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ------------------------------------------------------------------------
     7. Timeline SVG Line Scroll Draw
     ------------------------------------------------------------------------ */
  var timeline = document.getElementById('timeline');
  var timelineLineFill = document.getElementById('timelineLineFill');
  var scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    if (!scrollProgress) return;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    scrollProgress.style.transform = 'scaleX(' + ratio + ')';
  }

  function updateTimelineLine() {
    if (!timeline || !timelineLineFill) return;
    if (prefersReducedMotion) {
      timelineLineFill.style.strokeDashoffset = '0';
      return;
    }

    var rect = timeline.getBoundingClientRect();
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    var start = viewH * 0.78;
    var total = rect.height;
    var passed = start - rect.top;
    var progress = Math.max(0, Math.min(1, passed / Math.max(1, total)));

    timelineLineFill.style.strokeDashoffset = String(1000 * (1 - progress));
  }

  function onScrollFrame() {
    updateHeaderOnScroll();
    updateActiveNav();
    updateTimelineLine();
    updateScrollProgress();
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(onScrollFrame);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  // Initial sync
  updateActiveNav();
  updateTimelineLine();
  updateScrollProgress();

  /* ------------------------------------------------------------------------
     8. Copy to Clipboard ("Copy" -> tick + "Copied!")
     ------------------------------------------------------------------------ */
  function copyTextValue(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(temp);
      resolve();
    });
  }

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    var labelEl = btn.querySelector('.copy-text');
    var resetTimer = null;

    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      if (!value) return;

      copyTextValue(value).then(function () {
        btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copied!';

        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = 'Copy';
        }, 2000);
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. Certificate Lightbox Modal
     ------------------------------------------------------------------------ */
  var certModal = document.getElementById('certModal');
  var certModalImg = document.getElementById('certModalImg');
  var certModalTitle = document.getElementById('certModalTitle');
  var certModalClose = document.getElementById('certModalClose');
  var certModalBackdrop = document.getElementById('certModalBackdrop');
  var lastFocusedBeforeModal = null;

  function openCertModal(src, title, trigger) {
    if (!certModal || !certModalImg || !certModalTitle) return;
    lastFocusedBeforeModal = trigger || document.activeElement;
    certModalImg.src = src;
    certModalImg.alt = title;
    certModalTitle.textContent = title;
    certModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (certModalClose) certModalClose.focus();
  }

  function closeCertModal() {
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    certModalImg.src = '';
    document.body.style.overflow = '';
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  document.querySelectorAll('[data-cert-src]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openCertModal(
        trigger.getAttribute('data-cert-src'),
        trigger.getAttribute('data-cert-title') || 'Certificate',
        trigger
      );
    });
  });

  if (certModalClose) certModalClose.addEventListener('click', closeCertModal);
  if (certModalBackdrop) certModalBackdrop.addEventListener('click', closeCertModal);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCertModal();
      closeCaseModal();
      setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     9b. Case Study Modal
     ------------------------------------------------------------------------ */
  var caseStudies = {
    agri: {
      meta: 'Case Study · November 2026',
      title: 'AI Smart Agriculture Assistant',
      shots: [
        {
          src: 'assets/projects/agri-assistant.png',
          alt: 'Farm IoT cockpit displaying soil moisture, air temperature, humidity, NPK, pH, and solar telemetry',
          caption: 'Farm IoT Cockpit — Live edge sensor telemetry'
        },
        {
          src: 'assets/projects/agri-recommender.png',
          alt: 'AI Crop Recommender interface predicting Rice (Paddy) with NPK analysis and fertilizer dosage calculator',
          caption: 'AI Crop Recommender — NPK & dosage output'
        },
        {
          src: 'assets/projects/agri-irrigation.png',
          alt: 'Smart Irrigation & Weather view showing moisture threshold control and 3 automated zone valves',
          caption: 'Smart Irrigation & Weather — Zone valves & ET₀ sync'
        }
      ],
      tags: ['Python (FastAPI)', 'JavaScript', 'HTML & CSS', 'SQLite / PostgreSQL', 'Open-Meteo API'],
      solution:
        'Built a full-stack platform with crop recommendation, plant disease scanning, irrigation control, a farm marketplace, live Open-Meteo weather, English/Hindi/Punjabi support, and hashed passwords with TOTP two-factor admin login.',
      repo: 'https://github.com/srishtigoyal26/Ai-smart-Agriculture-Assistant',
      url: 'https://srishtigoyal26.github.io/Ai-smart-Agriculture-Assistant/'
    },
    staffroom: {
      meta: 'Case Study · November 2026',
      title: 'Staff Room — Employee Management System',
      shots: [
        {
          src: 'assets/projects/staffroom.png',
          alt: 'Staff Room login screen with email, password toggle, and remember me option',
          caption: 'Authentication — Log in screen'
        },
        {
          src: 'assets/projects/staffroom-signup.png',
          alt: 'Staff Room sign-up screen with Full name, Email, Role selector (Employee, HR, Admin), and password validation',
          caption: 'Role Selection — Sign up with Employee / HR / Admin'
        }
      ],
      tags: ['JavaScript', 'HTML & CSS', 'EmailJS', 'CRUD & CSV Export'],
      solution:
        'Built an employee directory and operations dashboard with department views, full CRUD for staff records, EmailJS OTP verification, Admin/HR/Employee roles, login history, search, filters, CSV export, and light/dark themes.',
      repo: 'https://github.com/srishtigoyal26/Staffroom',
      url: 'https://srishtigoyal26.github.io/Staffroom/'
    }
  };

  var caseModal = document.getElementById('caseStudyModal');
  var caseModalMeta = document.getElementById('caseModalMeta');
  var caseModalTitle = document.getElementById('caseModalTitle');
  var caseModalGallery = document.getElementById('caseModalGallery');
  var caseModalTags = document.getElementById('caseModalTags');
  var caseModalSolution = document.getElementById('caseModalSolution');
  var caseModalRepoLink = document.getElementById('caseModalRepoLink');
  var caseModalLiveLink = document.getElementById('caseModalLiveLink');
  var caseModalClose = document.getElementById('caseModalClose');
  var caseModalBackdrop = document.getElementById('caseModalBackdrop');
  var lastFocusedBeforeCase = null;

  function openCaseModal(key, trigger) {
    var data = caseStudies[key];
    if (!data || !caseModal) return;
    lastFocusedBeforeCase = trigger || document.activeElement;
    caseModalMeta.textContent = data.meta;
    caseModalTitle.textContent = data.title;
    caseModalSolution.textContent = data.solution;
    if (caseModalRepoLink) caseModalRepoLink.href = data.repo;
    caseModalLiveLink.href = data.url;

    if (caseModalGallery) {
      caseModalGallery.innerHTML = '';
      data.shots.forEach(function (shot) {
        var fig = document.createElement('figure');
        fig.className = 'case-modal-shot';
        var img = document.createElement('img');
        img.src = shot.src;
        img.alt = shot.alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        var cap = document.createElement('figcaption');
        cap.textContent = shot.caption;
        fig.appendChild(img);
        fig.appendChild(cap);
        caseModalGallery.appendChild(fig);
      });
    }

    caseModalTags.innerHTML = '';
    data.tags.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      caseModalTags.appendChild(li);
    });
    caseModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (caseModalClose) caseModalClose.focus();
  }

  function closeCaseModal() {
    if (!caseModal || caseModal.hidden) return;
    caseModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedBeforeCase && typeof lastFocusedBeforeCase.focus === 'function') {
      lastFocusedBeforeCase.focus();
    }
  }

  document.querySelectorAll('[data-case-study]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openCaseModal(btn.getAttribute('data-case-study'), btn);
    });
  });

  if (caseModalClose) caseModalClose.addEventListener('click', closeCaseModal);
  if (caseModalBackdrop) caseModalBackdrop.addEventListener('click', closeCaseModal);

  /* ------------------------------------------------------------------------
     9c. Desktop Spotlight, 3D Hero Portrait Tilt & Magnetic Main Buttons
     ------------------------------------------------------------------------ */
  var effectsThrottled = false;

  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.project-block').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        if (effectsThrottled) return;
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', e.clientX - rect.left + 'px');
        card.style.setProperty('--spot-y', e.clientY - rect.top + 'px');
        card.style.setProperty('--spot-opacity', '1');
      });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--spot-opacity', '0');
      });
    });

    var portraitFrame = document.getElementById('portraitFrame');
    if (portraitFrame) {
      portraitFrame.addEventListener('mousemove', function (e) {
        if (effectsThrottled || window.innerWidth < 900) return;
        var rect = portraitFrame.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-ny * 6).toFixed(2);
        var ry = (nx * 6).toFixed(2);
        portraitFrame.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      });
      portraitFrame.addEventListener('mouseleave', function () {
        portraitFrame.style.transform = '';
      });
    }

    document.querySelectorAll('.hero-actions .btn-primary, .hero-actions .btn-secondary, .contact-socials .btn-secondary').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        if (effectsThrottled) return;
        var rect = btn.getBoundingClientRect();
        var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
        var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 7;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     9d. Vanilla Canvas Particles (Hero & Contact Only, 60fps Adaptive)
     ------------------------------------------------------------------------ */
  function createParticleLayer(canvasId, sectionId) {
    var canvas = document.getElementById(canvasId);
    var section = document.getElementById(sectionId);
    if (!canvas || !section || prefersReducedMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var particles = [];
    var isVisible = false;
    var rafId = null;
    var drawLines = true;
    var mouse = { x: -9999, y: -9999, active: false };
    var slowFrameCount = 0;
    var lastFrameTime = 0;

    function getAccentRgb() {
      return root.getAttribute('data-theme') === 'dark' ? '231, 166, 184' : '122, 62, 101';
    }

    function targetCount() {
      return window.innerWidth >= 768 ? 48 : 20;
    }

    function seedParticles(count) {
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: 1 + Math.random() * 1.8,
          a: 0.25 + Math.random() * 0.15
        });
      }
    }

    function resizeCanvas() {
      var rect = section.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var desired = targetCount();
      if (particles.length === 0 || Math.abs(particles.length - desired) > 10) {
        seedParticles(desired);
      }
    }

    if (hasFinePointer) {
      section.addEventListener('mousemove', function (e) {
        var rect = section.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
      });
      section.addEventListener('mouseleave', function () {
        mouse.active = false;
      });
    }

    function step(now) {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      if (lastFrameTime) {
        var dt = now - lastFrameTime;
        if (dt > 32) {
          slowFrameCount++;
          if (slowFrameCount > 24 && particles.length > 14) {
            particles = particles.slice(0, Math.ceil(particles.length * 0.6));
            drawLines = false;
            effectsThrottled = true;
            slowFrameCount = 0;
          }
        } else {
          slowFrameCount = Math.max(0, slowFrameCount - 1);
        }
      }
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);
      var rgb = getAccentRgb();
      var maxDist = 112;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];

        if (mouse.active) {
          var dx = p.x - mouse.x;
          var dy = p.y - mouse.y;
          var d2 = dx * dx + dy * dy;
          if (d2 > 1 && d2 < 110 * 110) {
            var d = Math.sqrt(d2);
            var push = (110 - d) / 110 * 0.45;
            p.x += (dx / d) * push;
            p.y += (dy / d) * push;
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ', ' + p.a.toFixed(2) + ')';
        ctx.fill();

        if (drawLines) {
          for (var j = i + 1; j < particles.length; j++) {
            var q = particles[j];
            var lx = p.x - q.x;
            var ly = p.y - q.y;
            var distSq = lx * lx + ly * ly;
            if (distSq < maxDist * maxDist) {
              var alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.12;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')';
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    }

    function startLoop() {
      if (!rafId && isVisible && !document.hidden) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(
        function (entries) {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      obs.observe(section);
    } else {
      isVisible = true;
      startLoop();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startLoop();
      }
    });
  }

  createParticleLayer('heroParticles', 'top');
  createParticleLayer('contactParticles', 'contact');

  /* ------------------------------------------------------------------------
     10. Contact Form (Validation, Loading, Animated SVG Success Check)
     ------------------------------------------------------------------------ */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    var nameInput = document.getElementById('contactName');
    var emailInput = document.getElementById('contactEmail');
    var topicInput = document.getElementById('contactTopic');
    var messageInput = document.getElementById('contactMessage');
    var errorName = document.getElementById('errorName');
    var errorEmail = document.getElementById('errorEmail');
    var errorMessage = document.getElementById('errorMessage');
    var bannerError = document.getElementById('formBannerError');
    var submitBtn = document.getElementById('submitBtn');
    var formSuccess = document.getElementById('formSuccess');
    var successTitle = document.getElementById('successTitle');
    var successDesc = document.getElementById('successDesc');
    var mailtoFallbackLink = document.getElementById('mailtoFallbackLink');

    function setFieldError(input, errorEl, msg) {
      if (!input || !errorEl) return;
      errorEl.textContent = msg;
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
    }

    function validateForm() {
      var valid = true;
      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var msgVal = messageInput.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (nameVal.length < 2) {
        setFieldError(nameInput, errorName, 'Please enter your name.');
        valid = false;
      } else {
        setFieldError(nameInput, errorName, '');
      }

      if (!emailOk) {
        setFieldError(emailInput, errorEmail, 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(emailInput, errorEmail, '');
      }

      if (msgVal.length < 8) {
        setFieldError(messageInput, errorMessage, 'Please write a short message (at least 8 characters).');
        valid = false;
      } else {
        setFieldError(messageInput, errorMessage, '');
      }

      if (bannerError) {
        bannerError.textContent = 'Please fix the highlighted fields above before sending.';
        bannerError.hidden = valid;
      }
      return valid;
    }

    [nameInput, emailInput, messageInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateForm();
        }
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (formSuccess) formSuccess.hidden = true;

      if (!validateForm()) {
        var firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;

      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var topicVal = topicInput.value;
      var msgVal = messageInput.value.trim();

      var subject = encodeURIComponent('[' + topicVal + '] from ' + nameVal);
      var body = encodeURIComponent(
        'Hi Srishti,\n\n' + msgVal + '\n\nFrom: ' + nameVal + ' (' + emailVal + ')'
      );
      var mailtoHref = 'mailto:srishtigoyal60@gmail.com?subject=' + subject + '&body=' + body;
      if (mailtoFallbackLink) mailtoFallbackLink.href = mailtoHref;

      var isLocal = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost' || window.location.protocol === 'file:';

      if (isLocal) {
        setTimeout(function () {
          submitBtn.classList.remove('is-loading');
          submitBtn.disabled = false;
          if (successTitle) successTitle.textContent = 'Ready to send (local preview)';
          if (successDesc) {
            successDesc.innerHTML =
              'Direct delivery runs on the live HTTPS site. <a href="' + mailtoHref + '">Open email draft</a>.';
          }
          if (formSuccess) {
            var svgClone = formSuccess.querySelector('.success-check');
            if (svgClone) svgClone.replaceWith(svgClone.cloneNode(true));
            formSuccess.hidden = false;
          }
          contactForm.reset();
        }, prefersReducedMotion ? 10 : 300);
        return;
      }

      fetch(contactForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          topic: topicVal,
          message: msgVal,
          _subject: '[' + topicVal + '] from ' + nameVal,
          _captcha: 'false'
        })
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok && (data.success === 'true' || data.success === true), data: data };
          });
        })
        .then(function (result) {
          submitBtn.classList.remove('is-loading');
          submitBtn.disabled = false;

          if (!result.ok) {
            throw new Error('Form delivery not yet activated');
          }

          if (successTitle) successTitle.textContent = 'Message sent';
          if (successDesc) {
            successDesc.innerHTML =
              'Your note was delivered to Srishti. You can also <a href="' + mailtoHref + '">open an email draft</a>.';
          }
          if (formSuccess) {
            var svgClone = formSuccess.querySelector('.success-check');
            if (svgClone) svgClone.replaceWith(svgClone.cloneNode(true));
            formSuccess.hidden = false;
          }
          contactForm.reset();
        })
        .catch(function () {
          submitBtn.classList.remove('is-loading');
          submitBtn.disabled = false;
          if (bannerError) {
            bannerError.innerHTML =
              'Direct web delivery failed or needs activation. Please <a href="' +
              mailtoHref +
              '">send via your email app</a> or copy <code>srishtigoyal60@gmail.com</code>.';
            bannerError.hidden = false;
          }
        });
    });
  }
})();
