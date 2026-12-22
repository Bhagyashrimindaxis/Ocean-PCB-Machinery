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

  const revealEls = document.querySelectorAll('.reveal-fade-up, .reveal-fade-left, .reveal-fade-right, .reveal-zoom-in, .reveal-blur-zoom');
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
    '2-spindle-pcb-drilling-machine-2': {
      title: '2-Spindle PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/2-spindle-pcb-drilling-machine-2.webp',
      desc: 'Heavy-duty 2-spindle CNC PCB drilling machine built on a rigid steel cabinet with dual synchronized spindles for high-throughput PCB production.',
      specs: [
        ['Spindle Count', '2 Synchronized High-Speed Spindles'],
        ['Positioning Accuracy', '±0.01 mm'],
        ['Table Construction', 'Precision Stabilized Drilling Bed'],
        ['Control Interface', 'Front Panel E-Stop & Start Interlock']
      ]
    },
    'automatic-pcb-drilling-machine-2': {
      title: 'Automatic PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/automatic-pcb-drilling-machine-2.webp',
      desc: 'Enclosed automatic multi-head PCB drilling center with pneumatic lift-up hood, industrial PC workstation, and high-speed spindle assembly.',
      specs: [
        ['Spindle Configuration', '3-Head Automatic CNC Assembly'],
        ['Positioning Accuracy', '±0.005 mm'],
        ['Safety Shield', 'Full Pneumatic Lift-Up Enclosure'],
        ['Controller', 'Side-Arm Industrial PC Workstation']
      ]
    },
    'automatic-tool-change-pcb-drilling-and-routing-machine-1': {
      title: 'Automatic Tool Change PCB Drilling and Routing Machine',
      category: 'Drilling / ATC',
      img: 'assets/img/automatic-tool-change-pcb-drilling-and-routing-machine-1.webp',
      desc: 'Automatic Tool Change (ATC) PCB drilling and routing head with a multi-station linear tool rack for automated multi-diameter hole and contour processing.',
      specs: [
        ['Tool Magazine', 'Linear Auto Tool Rack (T1–T18)'],
        ['Positioning Accuracy', '±0.005 mm'],
        ['Drive System', 'Precision Ballscrew & Linear Guide'],
        ['Application', 'Drilling & Routing Multi-Up FR4 Panels']
      ]
    },
    'cnc-pcb-drilling-machine-1': {
      title: 'CNC PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/cnc-pcb-drilling-machine-1.webp',
      desc: 'Open-gantry CNC PCB drilling machine with precision ground aluminum bed, water-cooled spindle, and continuous drag-chain cabling.',
      specs: [
        ['Repeatability', '±0.015 mm'],
        ['Worktable', 'Precision Ground Aluminum Bed'],
        ['Spindle Cooling', 'Water-Cooled High-Frequency Spindle'],
        ['Axis Drive', 'High-Precision Ballscrew X/Y/Z']
      ]
    },
    'double-spindle-pcb-drilling-machine-2': {
      title: 'Double Spindle PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/double-spindle-pcb-drilling-machine-2.webp',
      desc: 'Twin synchronized open-gantry PCB drilling stations paired with independent control cabinets for parallel batch manufacturing.',
      specs: [
        ['Configuration', 'Dual Independent Gantry Workstations'],
        ['Repeatability', '±0.02 mm'],
        ['Workflow Mode', 'Parallel Loading & Continuous Operation'],
        ['Control Units', 'Side-Mounted CNC Power & E-Stop Boxes']
      ]
    },
    'multi-spindle-pcb-drilling-machine-2': {
      title: 'Multi Spindle PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/multi-spindle-pcb-drilling-machine-2.webp',
      desc: 'Enclosed multi-spindle CNC PCB drilling center engineered for nonstop industrial operation with integrated PC workstation.',
      specs: [
        ['Spindle Count', '3 Independent High-Speed Spindles'],
        ['Spindle Speed', '20,000 – 120,000 RPM'],
        ['Positioning Accuracy', '±0.005 mm'],
        ['Control Interface', 'Industrial PC Console + Safety Enclosure']
      ]
    },
    'pcb-drilling-machine-2': {
      title: 'PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/pcb-drilling-machine-2.webp',
      desc: 'Heavy-duty open-frame PCB drilling table built for quick panel fixture access, rigid X/Y ballscrew travel, and reliable batch production.',
      specs: [
        ['Positioning Accuracy', '±0.015 mm'],
        ['Axis Drive', 'Ballscrew X/Y/Z'],
        ['Frame Design', 'Heavy-Gauge Steel Gantry'],
        ['Fixture Bed', 'Modular Multi-Panel Clamping Plate']
      ]
    },
    'pcb-routing-machine-1': {
      title: 'PCB Routing Machine',
      category: 'Routing',
      img: 'assets/img/pcb-routing-machine-1.webp',
      desc: 'High-precision CNC PCB routing and depaneling machine mounted on a rigid cabinet with integrated monitor arm and E-stop controls.',
      specs: [
        ['Routing Feed Speed', 'Up to 80 mm/s'],
        ['Repeatability', '±0.02 mm'],
        ['Worktable', 'Precision Flat Routing Bed'],
        ['Controller', 'Side-Arm PC CNC System']
      ]
    },
    'single-spindle-pcb-drilling-machine-1': {
      title: 'Single Spindle PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/single-spindle-pcb-drilling-machine-1.webp',
      desc: 'Compact single-spindle CNC PCB drilling machine with dedicated cabinet, illuminated status controls, and PC motion workstation.',
      specs: [
        ['Spindle Count', '1 High-Speed Spindle'],
        ['Repeatability', '±0.015 mm'],
        ['Cabinet Design', 'Enclosed Base with Side PC Arm'],
        ['Safety Controls', 'Rotary Isolator & E-Stop Button']
      ]
    },
    'table-top-pcb-drilling-machine-4': {
      title: 'Table Top PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/table-top-pcb-drilling-machine-4.webp',
      desc: 'Benchtop CNC PCB drilling machine with T-slot aluminum bed, linear tool holder rack, and precision Z-axis gantry for prototyping and small batches.',
      specs: [
        ['Form Factor', 'Compact Table-Top CNC Frame'],
        ['Worktable', 'Precision T-Slot Aluminum Bed'],
        ['Tool Holder', 'Integrated Side Tool Rack'],
        ['Application', 'Prototyping & Fine-Pitch PCB Drilling']
      ]
    },
    'three-spindle-cnc-pcb-drilling-machine-3': {
      title: 'Three Spindle CNC PCB Drilling Machine',
      category: 'Drilling',
      img: 'assets/img/three-spindle-cnc-pcb-drilling-machine-3.webp',
      desc: 'Full-cabinet three-spindle CNC PCB drilling machine with gas-strut lift hood, industrial PC workstation, and 650 × 650 mm panel capacity.',
      specs: [
        ['Spindle Configuration', '3-Head Simultaneous Air-Bearing'],
        ['Max Panel Size', '650 × 650 mm'],
        ['Safety Shield', 'Full Pneumatic Lift-Up Enclosure'],
        ['Controls', 'Side-Arm Monitor + Industrial E-Stop Panel']
      ]
    }
  };

  // Filter Tabs, Pagination & Navbar Dropdown Filter Links
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('#products-grid .product-card');
  const paginationContainer = document.getElementById('products-pagination');
  const PRODUCTS_PER_PAGE = 12;
  let activeFilter = 'all';
  let currentPage = 1;

  const renderProductsPage = (shouldScroll = false) => {
    const filteredCards = Array.from(productCards).filter(
      (card) => activeFilter === 'all' || card.dataset.category === activeFilter
    );

    if (!paginationContainer) {
      productCards.forEach((card) => {
        const match = activeFilter === 'all' || card.dataset.category === activeFilter;
        card.classList.toggle('hide', !match);
      });
      return;
    }

    const totalItems = filteredCards.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PRODUCTS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const endIdx = Math.min(startIdx + PRODUCTS_PER_PAGE, totalItems);
    const visibleSet = new Set(filteredCards.slice(startIdx, endIdx));

    productCards.forEach((card) => {
      const show = visibleSet.has(card);
      card.classList.toggle('hide', !show);
      if (show && card.classList.contains('reveal-fade-up')) {
        card.classList.add('is-visible');
      }
    });

    if (totalItems === 0) {
      paginationContainer.innerHTML = '';
      return;
    }

    let buttonsHtml = `
      <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
        &lsaquo; Prev
      </button>`;

    for (let p = 1; p <= totalPages; p++) {
      buttonsHtml += `
        <button type="button" class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}" aria-current="${p === currentPage ? 'page' : 'false'}">
          ${p}
        </button>`;
    }

    buttonsHtml += `
      <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
        Next &rsaquo;
      </button>`;

    paginationContainer.innerHTML = `
      <div class="pagination-controls">${buttonsHtml}</div>
      <p class="pagination-info">Showing ${startIdx + 1}&ndash;${endIdx} of ${totalItems} products</p>
    `;

    paginationContainer.querySelectorAll('.page-btn[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        currentPage = Number(btn.dataset.page);
        renderProductsPage(true);
      });
    });

    if (shouldScroll) {
      const section = document.querySelector('.products-section');
      if (section) {
        const y = section.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  const applyProductFilter = (filter) => {
    activeFilter = filter || 'all';
    currentPage = 1;
    filterBtns.forEach((b) => {
      const isMatch = b.dataset.filter === activeFilter;
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', String(isMatch));
    });
    renderProductsPage(false);
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyProductFilter(btn.dataset.filter));
  });

  document.querySelectorAll('[data-nav-filter]').forEach((link) => {
    link.addEventListener('click', () => applyProductFilter(link.dataset.navFilter));
  });

  if (paginationContainer && productCards.length > 0) {
    renderProductsPage(false);
  }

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

  document.querySelectorAll('.product-card[data-product-id]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (card.tagName === 'A' && card.getAttribute('href')) return;
      if (e.target.closest('.view-details-btn')) return;
      openModal(card.dataset.productId);
    });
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

  /* ------------------------------------------------------------------------
     14. Video-Inspired Motion Showcase: Interactive "How Does It Work?" & Echo
     ------------------------------------------------------------------------ */
  const hwConsoleCard = document.getElementById('hw-console-card');
  if (hwConsoleCard) {
    applyTilt(hwConsoleCard, 6);
  }

  const hwTabs = document.querySelectorAll('.hw-tab');
  const hwPanels = document.querySelectorAll('.hw-panel');
  const hwProgressFill = document.getElementById('hw-progress-fill');
  const hwShowcase = document.getElementById('how-works-showcase');

  if (hwTabs.length && hwPanels.length) {
    let activeHw = 0;
    let hwTimer;

    const setHwStep = (index) => {
      activeHw = (index + hwTabs.length) % hwTabs.length;
      hwTabs.forEach((tab, idx) => {
        const isCurrent = idx === activeHw;
        tab.classList.toggle('active', isCurrent);
        tab.setAttribute('aria-selected', String(isCurrent));
      });
      hwPanels.forEach((panel, idx) => {
        panel.classList.toggle('active', idx === activeHw);
      });
      if (hwProgressFill) {
        hwProgressFill.style.width = `${((activeHw + 1) / hwTabs.length) * 100}%`;
      }
    };

    const startHwAuto = () => {
      if (prefersReducedMotion) return;
      clearInterval(hwTimer);
      hwTimer = setInterval(() => setHwStep(activeHw + 1), 4200);
    };

    hwTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        setHwStep(Number(tab.dataset.hw));
        startHwAuto();
      });
    });

    if (hwShowcase) {
      hwShowcase.addEventListener('mouseenter', () => clearInterval(hwTimer));
      hwShowcase.addEventListener('mouseleave', startHwAuto);
    }

    setHwStep(0);
    startHwAuto();
  }

  // Cascading Echo Typography Highlight Sweep
  const echoStack = document.getElementById('echo-stack');
  if (echoStack && !prefersReducedMotion) {
    const echoLines = echoStack.querySelectorAll('.echo-line');
    if (echoLines.length) {
      let echoIdx = 2;
      setInterval(() => {
        echoLines.forEach((line, i) => {
          line.classList.remove('echo-active', 'echo-fade-1', 'echo-fade-2', 'echo-fade-3', 'echo-fade-4');
          const dist = Math.abs(i - echoIdx);
          if (dist === 0) line.classList.add('echo-active');
          else if (dist === 1) line.classList.add('echo-fade-2');
          else line.classList.add('echo-fade-1');
        });
        echoIdx = (echoIdx + 1) % echoLines.length;
      }, 1600);
    }
  }

  // Why Choose Us: Word-by-Word Blur & Shimmer Title Animation
  const whyTitle = document.getElementById('why-animated-title');
  if (whyTitle) {
    const words = whyTitle.textContent.trim().split(/\s+/);
    whyTitle.innerHTML = words
      .map((word, idx) => {
        const isAccent = idx >= words.length - 2 ? ' accent-word' : '';
        const delay = prefersReducedMotion ? 0 : idx * 75;
        return `<span class="why-word${isAccent}" style="transition-delay: ${delay}ms">${word}</span>`;
      })
      .join('');

    if (prefersReducedMotion) {
      whyTitle.classList.add('in-view');
    } else {
      const whyTitleObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            whyTitle.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      whyTitleObserver.observe(whyTitle);
    }
  }

  /* ------------------------------------------------------------------------
     15. Homepage Infinite Loop Product Carousel
     ------------------------------------------------------------------------ */
  const prodCarousel = document.getElementById('products-carousel');
  const prodTrack = prodCarousel ? prodCarousel.querySelector('.products-carousel-track') : null;
  if (prodCarousel && prodTrack) {
    const originals = Array.from(prodTrack.children);
    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.classList.add('revealed');
      if (clone.tagName !== 'A') {
        clone.addEventListener('click', () => openModal(clone.dataset.productId));
      }
      prodTrack.appendChild(clone);
    });

    let offset = 0;
    let isPaused = false;
    let stepBoost = 0;
    const baseSpeed = prefersReducedMotion ? 0 : 0.75;

    const getLoopWidth = () => prodTrack.scrollWidth / 2;

    const tickCarousel = () => {
      const loopW = getLoopWidth();
      if (loopW > 0) {
        if (!isPaused) {
          offset += baseSpeed;
        }
        if (Math.abs(stepBoost) > 0.2) {
          const delta = stepBoost * 0.14;
          offset += delta;
          stepBoost -= delta;
        } else {
          stepBoost = 0;
        }
        offset = ((offset % loopW) + loopW) % loopW;
        prodTrack.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(tickCarousel);
    };

    prodCarousel.addEventListener('mouseenter', () => { isPaused = true; });
    prodCarousel.addEventListener('mouseleave', () => { isPaused = false; });
    prodCarousel.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
    prodCarousel.addEventListener('touchend', () => { isPaused = false; }, { passive: true });

    const prevBtn = document.getElementById('prod-prev');
    const nextBtn = document.getElementById('prod-next');
    if (prevBtn) prevBtn.addEventListener('click', () => { stepBoost -= 302; });
    if (nextBtn) nextBtn.addEventListener('click', () => { stepBoost += 302; });

    requestAnimationFrame(tickCarousel);
  }

  /* ------------------------------------------------------------------------
     16. Product Detail Page: Thumbnail Switcher & Animated Title
     ------------------------------------------------------------------------ */
  const pdMainImg = document.getElementById('pd-main-img');
  const pdThumbs = document.querySelectorAll('.pd-thumb');
  if (pdMainImg && pdThumbs.length) {
    pdThumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const nextSrc = thumb.dataset.full;
        if (!nextSrc || pdMainImg.getAttribute('src') === nextSrc) return;
        pdThumbs.forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
        pdMainImg.classList.add('switching');
        setTimeout(() => {
          pdMainImg.src = nextSrc;
          if (thumb.dataset.alt) pdMainImg.alt = thumb.dataset.alt;
          pdMainImg.classList.remove('switching');
        }, 180);
      });
    });
  }

  document.querySelectorAll('.pd-anim-title').forEach((titleEl) => {
    if (prefersReducedMotion) return;
    const words = titleEl.textContent.trim().split(/\s+/);
    titleEl.innerHTML = words
      .map((word, idx) => `<span class="pd-word" style="animation-delay: ${idx * 85}ms">${word}</span>`)
      .join(' ');
  });
});
