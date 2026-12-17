/* ==========================================================================
   OCEAN PCB MACHINERY — Main JavaScript
   Pure Vanilla JS (ES6+) — No Frameworks
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     3. Custom Cursor Glow (Desktop Only)
     ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && !prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', (e) => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  /* ------------------------------------------------------------------------
     4. Sticky Navbar, Scroll Progress Bar, Back-to-Top Ring & Scroll-Spy
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const topRingFg = document.getElementById('top-ring-fg');
  const ringCircumference = 2 * Math.PI * 22; // r = 22 -> ~138.23
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

    // Top progress bar
    if (scrollProgress) {
      scrollProgress.style.width = `${progress * 100}%`;
    }

    // Sticky header & topbar collapse
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollY > 50);
    }

    // Back-to-top visibility + SVG ring progress
    if (backToTop && topRingFg) {
      backToTop.classList.toggle('visible', scrollY > 420);
      topRingFg.style.strokeDashoffset = ringCircumference * (1 - progress);
    }

    // Scroll-spy active link (only on homepage when #home exists)
    if (document.getElementById('home')) {
      let currentSection = 'home';
      sections.forEach((sec) => {
        const top = sec.offsetTop - 130;
        if (scrollY >= top) {
          currentSection = sec.getAttribute('id');
        }
      });

      navLinks.forEach((link) => {
        const hrefAttr = link.getAttribute('href') || '';
        if (hrefAttr.startsWith('#')) {
          const href = hrefAttr.replace('#', '');
          link.classList.toggle('active', href === currentSection);
        }
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     5. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navBackdrop = document.getElementById('nav-backdrop');

  const toggleMenu = (forceClose = false) => {
    const isOpen = forceClose ? false : !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', isOpen);
    hamburger.classList.toggle('active', isOpen);
    navBackdrop.classList.toggle('active', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };

  if (hamburger && navMenu && navBackdrop) {
    hamburger.addEventListener('click', () => toggleMenu());
    navBackdrop.addEventListener('click', () => toggleMenu(true));
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });
  }

  /* ------------------------------------------------------------------------
     6. Button Ripple Effect
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.ripple-btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      if (prefersReducedMotion) return;
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* ------------------------------------------------------------------------
     7. Hero Word-by-Word Reveal
     ------------------------------------------------------------------------ */
  const headline = document.getElementById('hero-headline');
  if (headline && !prefersReducedMotion) {
    const words = headline.textContent.trim().split(/\s+/);
    headline.innerHTML = words
      .map((word, idx) => `<span class="hero-word" style="animation-delay: ${idx * 90}ms">${word}</span>`)
      .join(' ');
  }

  /* ------------------------------------------------------------------------
     8. 3D Tilt Effect (Hero Card & Product Cards)
     ------------------------------------------------------------------------ */
  const applyTilt = (el, maxTilt = 10) => {
    if (prefersReducedMotion || !window.matchMedia('(hover: hover)').matches) return;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  };

  document.querySelectorAll('.hero-tilt-card').forEach((card) => applyTilt(card, 12));

  /* ------------------------------------------------------------------------
     8b. Hero Multi-Slide Carousel
     ------------------------------------------------------------------------ */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');

  if (heroSlides.length > 1) {
    let currentHero = 0;
    let heroAutoTimer;

    const showHeroSlide = (index) => {
      currentHero = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((s, i) => s.classList.toggle('active', i === currentHero));
      heroDots.forEach((d, i) => d.classList.toggle('active', i === currentHero));
    };

    const startHeroAuto = () => {
      clearInterval(heroAutoTimer);
      heroAutoTimer = setInterval(() => showHeroSlide(currentHero + 1), 4500);
    };

    heroDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        showHeroSlide(Number(dot.dataset.slide));
        startHeroAuto();
      });
    });

    startHeroAuto();
  }

  /* ------------------------------------------------------------------------
     9. Hero Canvas: Glowing Green PCB Circuit Traces & Pulsing Nodes
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('pcb-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let traces = [];
    let animFrameId;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
      initTraces();
    };

    const initTraces = () => {
      traces = [];
      const count = Math.min(26, Math.max(12, Math.floor(canvas.width / 65)));
      for (let i = 0; i < count; i++) {
        const startX = Math.random() * canvas.width;
        const startY = Math.random() * canvas.height;
        const points = [{ x: startX, y: startY }];
        let cx = startX;
        let cy = startY;
        const segments = 3 + Math.floor(Math.random() * 4);
        for (let s = 0; s < segments; s++) {
          const len = 45 + Math.random() * 90;
          const dir = Math.floor(Math.random() * 4);
          if (dir === 0) cx += len;
          else if (dir === 1) { cx += len * 0.7; cy += len * 0.7; }
          else if (dir === 2) cy += len;
          else { cx -= len * 0.7; cy += len * 0.7; }
          points.push({ x: cx, y: cy });
        }
        traces.push({
          points,
          progress: Math.random(),
          speed: 0.002 + Math.random() * 0.0035,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
    };

    const drawCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      traces.forEach((trace) => {
        const pts = trace.points;
        // Draw base circuit trace
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = `rgba(95, 211, 111, ${trace.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw start/end circular PCB pads
        [pts[0], pts[pts.length - 1]].forEach((node) => {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(95, 211, 111, ${trace.alpha + 0.2})`;
          ctx.fill();
        });

        // Animate glowing pulse traveling along the trace
        if (!prefersReducedMotion) {
          trace.progress += trace.speed;
          if (trace.progress > 1) trace.progress = 0;

          const segCount = pts.length - 1;
          const totalPos = trace.progress * segCount;
          const segIdx = Math.min(Math.floor(totalPos), segCount - 1);
          const segT = totalPos - segIdx;
          const p1 = pts[segIdx];
          const p2 = pts[segIdx + 1];
          const px = p1.x + (p2.x - p1.x) * segT;
          const py = p1.y + (p2.y - p1.y) * segT;

          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = '#5FD36F';
          ctx.shadowColor = '#5FD36F';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      if (!prefersReducedMotion) {
        animFrameId = requestAnimationFrame(drawCanvas);
      }
    };

    resizeCanvas();
    drawCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  /* ------------------------------------------------------------------------
     10. IntersectionObserver: Reveal Animations, Counters, Benchmarks & Timeline
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.product-card').forEach((card, idx) => {
    if (!card.dataset.delay) card.dataset.delay = String((idx % 4) * 80);
  });

  const revealEls = document.querySelectorAll('.reveal-fade-up, .reveal-fade-left, .reveal-fade-right, .reveal-zoom-in');
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, Number(delay));
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach((el) => revealObserver.observe(el));

  // Stat Counters
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target);
      if (prefersReducedMotion) {
        el.textContent = target;
        obs.unobserve(el);
        return;
      }
      const duration = 1500;
      const startTime = performance.now();
      const tick = (now) => {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        el.textContent = Math.floor(eased * target);
        if (elapsed < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });

  counters.forEach((c) => counterObserver.observe(c));

  // Why Choose Us Circular & Linear Benchmarks
  const benchmarksWrap = document.querySelector('.benchmarks-wrap');
  if (benchmarksWrap) {
    const benchObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('.circle-progress').forEach((cp) => {
          const pct = Number(cp.dataset.percent);
          const fg = cp.querySelector('.fg');
          const circ = 326.7;
          if (fg) fg.style.strokeDashoffset = circ - (circ * pct) / 100;
        });
        document.querySelectorAll('.progress-fill').forEach((bar) => {
          bar.style.width = bar.dataset.width;
        });
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    benchObserver.observe(benchmarksWrap);
  }

  // Progressive Technology Timeline Drawing on Scroll
  const timelineWrapper = document.getElementById('process-timeline');
  const timelineFill = document.getElementById('timeline-track-fill');
  const timelineSteps = document.querySelectorAll('.timeline-step');

  if (timelineWrapper && timelineFill) {
    const updateTimeline = () => {
      const rect = timelineWrapper.getBoundingClientRect();
      const viewH = window.innerHeight;
      const raw = (viewH * 0.78 - rect.top) / (rect.height + viewH * 0.2);
      const pct = Math.max(0, Math.min(1, raw));
      timelineFill.style.width = `${pct * 100}%`;

      timelineSteps.forEach((step, idx) => {
        const threshold = (idx + 0.5) / timelineSteps.length;
        step.classList.toggle('lit', pct >= threshold * 0.85);
      });
    };
    window.addEventListener('scroll', updateTimeline, { passive: true });
    updateTimeline();
  }

  /* ------------------------------------------------------------------------
     11. Product Filtering & Product Details Modal
     ------------------------------------------------------------------------ */
  const productData = {
    'cnc-drilling': {
      title: 'CNC PCB Drilling Machine',
      category: 'Drilling',
      img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      desc: 'High-speed 6-spindle air-bearing CNC drilling center built on a thermally stabilized granite base for HDI micro-vias and multilayer through-hole production.',
      specs: [
        ['Spindle Speed', '20,000 – 200,000 RPM (Air Bearing)'],
        ['Positioning Accuracy', '±0.005 mm'],
        ['Max Panel Size', '650 × 650 mm (per spindle)'],
        ['Drill Diameter Range', '0.075 – 6.5 mm'],
        ['Tool Magazine', '240 Stations / Spindle with Broken-Bit Laser Check']
      ]
    },
    'pcb-router': {
      title: 'PCB Router / Depaneling Machine',
      category: 'Routing',
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
      desc: 'Dual-table high-speed milling depaneling router with CCD vision fiducial alignment and bottom-vacuum dust extraction for stress-free PCB singulation.',
      specs: [
        ['Routing Speed', 'Up to 100 mm/s'],
        ['Spindle Power', '60,000 RPM ESD-Safe'],
        ['Repeatability', '±0.02 mm'],
        ['Vision System', 'High-Resolution CCD Auto-Fiducial'],
        ['Dust Collection', 'Integrated HEPA Vacuum System']
      ]
    },
    'etching-line': {
      title: 'Automatic Etching Line',
      category: 'Etching',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      desc: 'Modular horizontal vacuum-spray etching line engineered for ultra-fine inner and outer layer trace definition with automated ORP and specific gravity dosing.',
      specs: [
        ['Min Line / Space', '25 / 25 μm (1 mil)'],
        ['Conveyor Width', '650 mm (Adjustable Roller)'],
        ['Line Speed', '0.5 – 6.0 m/min'],
        ['Chemical Control', 'Closed-Loop ORP, Temp & Cu Monitor'],
        ['Chassis Material', 'Welded Corrosion-Proof PP / Titanium']
      ]
    },
    'vacuum-lamination': {
      title: 'Vacuum Lamination Press',
      category: 'Lamination',
      img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80',
      desc: 'Multi-daylight hot and cold vacuum lamination press delivering uniform hydraulic pressure and thermal profiles for void-free multilayer and rigid-flex bonding.',
      specs: [
        ['Max Platen Temp', '400 °C (Oil / Electric Heating)'],
        ['Temp Uniformity', '±1.5 °C across platen'],
        ['Vacuum Level', '≤ 1 mbar'],
        ['Daylight Openings', '4 to 12 Openings'],
        ['Max Pressure', '450 Tons Proportional Hydraulic']
      ]
    },
    'aoi-machine': {
      title: 'AOI (Automated Optical Inspection)',
      category: 'Inspection',
      img: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=800&q=80',
      desc: 'Dual-sided 25MP telecentric optical inspection platform powered by deep-learning defect classification to eliminate false calls and catch sub-10μm anomalies.',
      specs: [
        ['Optical Resolution', '3.5 μm / 5 μm / 10 μm Switchable'],
        ['Min Defect Detection', '10 μm Open / Short / Nick'],
        ['Scan Speed', 'Up to 180 Panels/Hour'],
        ['Lighting', 'Multi-Angle RGB + Coaxial LED'],
        ['MES Connectivity', 'SECS/GEM & Gerber CAM Auto-Compare']
      ]
    },
    'reflow-oven': {
      title: 'Reflow Soldering Oven',
      category: 'Soldering',
      img: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=800&q=80',
      desc: '10-zone lead-free nitrogen-capable convection reflow oven with dual-rail conveyor, flux management system, and ultra-low thermal delta across dense PCBs.',
      specs: [
        ['Heating Zones', '10 Top / 10 Bottom + 3 Cooling'],
        ['Temp Stability', '±1.0 °C'],
        ['Nitrogen Purity', 'O2 < 50 ppm (Optional Closed-Loop)'],
        ['Max PCB Width', '50 – 500 mm (Dual-Lane Ready)'],
        ['Power Savings', 'Insulated Chamber (-30% kWh)']
      ]
    },
    'solder-printer': {
      title: 'Solder Paste Printer',
      category: 'Soldering',
      img: 'https://images.unsplash.com/photo-1597852074816-d933c7d2b988?auto=format&fit=crop&w=800&q=80',
      desc: 'Fully automatic SMT stencil printer with closed-loop servo squeegee control, 2D solder paste inspection (SPI), and programmable wet/dry/vacuum stencil cleaning.',
      specs: [
        ['Alignment Repeatability', '±12.5 μm @ 6σ'],
        ['Cycle Time', '< 8 seconds per board'],
        ['Stencil Frame Size', 'Up to 737 × 737 mm'],
        ['Squeegee Pressure', '0.5 – 15 kg Closed-Loop Servo'],
        ['Inspection', 'Integrated 2D Bridge & Volume Check']
      ]
    },
    'screen-printer': {
      title: 'Screen Printing Machine',
      category: 'Etching',
      img: 'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&w=800&q=80',
      desc: 'High-precision solder mask and legend screen printing machine featuring vacuum pin-registration table and uniform servo squeegee stroke.',
      specs: [
        ['Max Print Area', '600 × 700 mm'],
        ['Registration Accuracy', '±0.02 mm'],
        ['Substrate Thickness', '0.1 – 4.5 mm'],
        ['Table System', 'Hard-Anodized Vacuum + Pin Lock'],
        ['Control Interface', '10" Industrial Color Touchscreen PLC']
      ]
    }
  };

  // Filter Tabs & Navbar Dropdown Filter Links
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  const applyProductFilter = (filter) => {
    filterBtns.forEach((b) => {
      const isMatch = b.dataset.filter === filter;
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', String(isMatch));
    });
    productCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hide', !match);
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyProductFilter(btn.dataset.filter));
  });

  document.querySelectorAll('[data-nav-filter]').forEach((link) => {
    link.addEventListener('click', () => applyProductFilter(link.dataset.navFilter));
  });

  // Modal Logic
  const modal = document.getElementById('product-modal');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');
  const modalSpecs = document.getElementById('modal-specs');
  const modalQuoteBtn = document.getElementById('modal-quote-btn');
  const machineSelect = document.getElementById('machine');

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  const openModal = (id) => {
    const data = productData[id];
    if (!data || !modal) return;
    modalTitle.textContent = data.title;
    modalCategory.textContent = data.category;
    modalImg.src = data.img;
    modalImg.alt = data.title;
    modalDesc.textContent = data.desc;
    modalSpecs.innerHTML = data.specs
      .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
      .join('');
    modalQuoteBtn.dataset.machine = data.title;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  document.querySelectorAll('.view-details-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.productId));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  if (modalQuoteBtn) {
    modalQuoteBtn.addEventListener('click', () => {
      const selectedName = modalQuoteBtn.dataset.machine || '';
      closeModal();
      const contactFormEl = document.getElementById('contact-form');
      if (contactFormEl) {
        if (machineSelect && selectedName) {
          const matchOption = Array.from(machineSelect.options).find((opt) =>
            opt.value.toLowerCase().includes(selectedName.toLowerCase().slice(0, 12))
          );
          if (matchOption) machineSelect.value = matchOption.value;
        }
        contactFormEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      } else {
        window.location.href = `contact.html?machine=${encodeURIComponent(selectedName)}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. Testimonials Carousel (Auto-play, Pause on Hover, Swipeable, Dots)
     ------------------------------------------------------------------------ */
  const carousel = document.getElementById('testimonial-carousel');
  const track = document.getElementById('carousel-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const dotsWrap = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  if (carousel && track && slides.length) {
    let currentSlide = 0;
    let autoTimer;
    let startX = 0;
    let isDragging = false;

    // Create dots
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `carousel-dot${idx === 0 ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Go to testimonial ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.querySelectorAll('.carousel-dot');

    const goToSlide = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    };

    const startAuto = () => {
      if (prefersReducedMotion) return;
      stopAuto();
      autoTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
    };

    const stopAuto = () => clearInterval(autoTimer);

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    // Touch / Mouse Swipe
    const onDragStart = (x) => {
      startX = x;
      isDragging = true;
      stopAuto();
    };

    const onDragEnd = (x) => {
      if (!isDragging) return;
      const diff = x - startX;
      if (diff > 50) goToSlide(currentSlide - 1);
      else if (diff < -50) goToSlide(currentSlide + 1);
      isDragging = false;
      startAuto();
    };

    track.addEventListener('touchstart', (e) => onDragStart(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', (e) => onDragEnd(e.changedTouches[0].clientX));
    track.addEventListener('mousedown', (e) => onDragStart(e.clientX));
    window.addEventListener('mouseup', (e) => onDragEnd(e.clientX));

    startAuto();
  }

  /* ------------------------------------------------------------------------
     13. Contact Form Validation & Newsletter Signup
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      const fields = contactForm.querySelectorAll('input[required], select[required], textarea[required]');

      fields.forEach((field) => {
        const group = field.closest('.form-group');
        const errEl = group.querySelector('.error-msg');
        let msg = '';

        if (!field.value.trim()) {
          msg = 'This field is required.';
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
          msg = 'Please enter a valid email address.';
        } else if (field.type === 'tel' && field.value.trim().length < 7) {
          msg = 'Please enter a valid phone number.';
        }

        if (msg) {
          isValid = false;
          group.classList.add('invalid');
          errEl.textContent = msg;
        } else {
          group.classList.remove('invalid');
          errEl.textContent = '';
        }
      });

      if (isValid) {
        formSuccess.classList.add('visible');
        contactForm.reset();
        setTimeout(() => formSuccess.classList.remove('visible'), 7000);
      }
    });
  }

  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterMsg = document.getElementById('newsletter-msg');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletter-email');
      if (emailInput && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        newsletterMsg.textContent = 'Subscribed! Thank you for joining our technical updates.';
        newsletterForm.reset();
      } else {
        newsletterMsg.textContent = 'Please enter a valid email address.';
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. Multi-Page Query Params (?category= on products, ?machine= on contact)
     ------------------------------------------------------------------------ */
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  if (categoryParam && filterBtns.length) {
    applyProductFilter(categoryParam);
  }

  const machineParam = urlParams.get('machine');
  const subjectInput = document.getElementById('subject');
  if (machineParam && subjectInput) {
    subjectInput.value = `Quotation Request: ${machineParam}`;
  }

  /* ------------------------------------------------------------------------
     15. Gallery Category Filter & Lightbox
     ------------------------------------------------------------------------ */
  const galleryFilterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  if (galleryFilterBtns.length && galleryItems.length) {
    galleryFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        galleryFilterBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const filter = btn.dataset.galleryFilter;
        galleryItems.forEach((item) => {
          const match = filter === 'all' || item.dataset.galleryCategory === filter;
          item.classList.toggle('hide', !match);
        });
      });
    });
  }

  if (lightbox && galleryItems.length) {
    let activeGalleryIndex = 0;

    const getVisibleItems = () => Array.from(galleryItems).filter((el) => !el.classList.contains('hide'));

    const openLightbox = (index) => {
      const visible = getVisibleItems();
      if (!visible.length) return;
      activeGalleryIndex = (index + visible.length) % visible.length;
      const target = visible[activeGalleryIndex];
      const img = target.querySelector('img');
      const title = target.querySelector('h3');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = title ? title.textContent : img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    };

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    };

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const visible = getVisibleItems();
        const idx = visible.indexOf(item);
        openLightbox(idx >= 0 ? idx : 0);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const visible = getVisibleItems();
          const idx = visible.indexOf(item);
          openLightbox(idx >= 0 ? idx : 0);
        }
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => openLightbox(activeGalleryIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => openLightbox(activeGalleryIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(activeGalleryIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(activeGalleryIndex + 1);
    });
  }
});
