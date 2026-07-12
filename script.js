/* ==============================================
   PAI NORTHERN THAI KITCHEN — Interactive Script
   Version: 1.0 | Production-Ready Vanilla JS
   ============================================== */

;(function () {
  'use strict';

  /* ——————————————————
     DOM CACHE
     —————————————————— */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const dom = {
    header:         $('#siteHeader'),
    hamburger:      $('#hamburgerTrigger'),
    drawer:         $('#offCanvasDrawer'),
    drawerOverlay:  $('#offCanvasOverlay'),
    drawerClose:    $('#drawerClose'),
    drawerLinks:    $$('[data-close-drawer]'),
    carouselTrack:  $('#carouselTrack'),
    indicators:     $$('.indicator'),
    bottomBar:      $('#stickyBottomBar'),
    bottomItems:    $$('.bottom-bar-item'),
    newsletterForm: $('#newsletterForm'),
    newsletterMsg:  $('#newsletterMsg'),
    reserveForm:    $('#reserveForm'),
    modalOverlays:  $$('.modal-overlay'),
    modalCloses:    $$('[data-modal-close]'),
    animateEls:     $$('[data-animate]'),
  };

  /* ——————————————————
     HEADER SCROLL EFFECT
     —————————————————— */
  function initHeaderScroll() {
    let lastScroll = 0;
    const scrollThreshold = 10;

    function onScroll() {
      const scrollY = window.scrollY;

      // Add shadow when scrolled
      if (scrollY > scrollThreshold) {
        dom.header.classList.add('is-scrolled');
      } else {
        dom.header.classList.remove('is-scrolled');
      }

      lastScroll = scrollY;
    }

    // Throttle scroll handler with requestAnimationFrame
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          onScroll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ——————————————————
     OFF-CANVAS DRAWER
     —————————————————— */
  function initOffCanvasDrawer() {
    function openDrawer() {
      dom.drawer.classList.add('is-open');
      dom.drawerOverlay.classList.add('is-visible');
      dom.hamburger.classList.add('is-active');
      dom.hamburger.setAttribute('aria-expanded', 'true');
      dom.drawer.setAttribute('aria-hidden', 'false');
      dom.drawerOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      dom.drawer.classList.remove('is-open');
      dom.drawerOverlay.classList.remove('is-visible');
      dom.hamburger.classList.remove('is-active');
      dom.hamburger.setAttribute('aria-expanded', 'false');
      dom.drawer.setAttribute('aria-hidden', 'true');
      dom.drawerOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    dom.hamburger.addEventListener('click', () => {
      if (dom.drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    dom.drawerClose.addEventListener('click', closeDrawer);
    dom.drawerOverlay.addEventListener('click', closeDrawer);

    // Close drawer on nav link click
    dom.drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dom.drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* ——————————————————
     HERO CAROUSEL
     —————————————————— */
  function initCarousel() {
    const slides = $$('.carousel-slide');
    let currentSlide = 0;
    let autoPlayInterval = null;
    const autoPlayDelay = 5000;

    function goToSlide(index) {
      // Remove active from current
      slides[currentSlide].classList.remove('carousel-slide--active');
      dom.indicators[currentSlide].classList.remove('indicator--active');
      dom.indicators[currentSlide].removeAttribute('aria-current');

      // Set new active
      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('carousel-slide--active');
      dom.indicators[currentSlide].classList.add('indicator--active');
      dom.indicators[currentSlide].setAttribute('aria-current', 'true');
    }

    function nextSlide() {
      goToSlide(currentSlide + 1);
    }

    function startAutoPlay() {
      stopAutoPlay();
      autoPlayInterval = setInterval(nextSlide, autoPlayDelay);
    }

    function stopAutoPlay() {
      if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
      }
    }

    // Indicator click
    dom.indicators.forEach((indicator, i) => {
      indicator.addEventListener('click', () => {
        goToSlide(i);
        startAutoPlay(); // Reset autoplay timer
      });
    });

    // Pause on hover
    const heroCarousel = $('.hero-carousel');
    if (heroCarousel) {
      heroCarousel.addEventListener('mouseenter', stopAutoPlay);
      heroCarousel.addEventListener('mouseleave', startAutoPlay);
      heroCarousel.addEventListener('focusin', stopAutoPlay);
      heroCarousel.addEventListener('focusout', startAutoPlay);
    }

    // Touch / swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const swipeThreshold = 50;

    if (heroCarousel) {
      heroCarousel.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoPlay();
      }, { passive: true });

      heroCarousel.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > swipeThreshold) {
          if (diff > 0) {
            goToSlide(currentSlide + 1); // Swipe left -> next
          } else {
            goToSlide(currentSlide - 1); // Swipe right -> prev
          }
        }
        startAutoPlay();
      }, { passive: true });
    }

    // Start autoplay
    startAutoPlay();
  }

  /* ——————————————————
     MODAL SYSTEM
     —————————————————— */
  function initModals() {
    const modals = {
      cart:      $('#cartModal'),
      reserve:   $('#reserveModal'),
      locations: $('#locationsModal'),
      'lunch-menu':  null, // Placeholder — would link to actual menu
      'dinner-menu': null,
    };

    function openModal(modalEl) {
      if (!modalEl) return;
      modalEl.classList.add('is-visible');
      modalEl.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      // Focus first focusable element
      requestAnimationFrame(() => {
        const focusable = modalEl.querySelector(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable) focusable.focus();
      });
    }

    function closeModal(modalEl) {
      if (!modalEl) return;
      modalEl.classList.remove('is-visible');
      modalEl.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function closeAllModals() {
      dom.modalOverlays.forEach(overlay => closeModal(overlay));
    }

    // Header & bottom bar action buttons
    // ORDER -> Cart modal
    $$('[data-action="order"], .btn-order').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(modals.cart);
      });
    });

    // RESERVE -> Reserve modal
    $$('[data-action="reserve"], .btn-reserve').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(modals.reserve);
      });
    });

    // MENUS -> Scroll to menus section
    $$('[data-action="menus"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const menusSection = $('#menus');
        if (menusSection) {
          menusSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // CALL -> Direct phone dial
    $$('[data-action="call"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'tel:+14169014724';
      });
    });

    // LOCATIONS -> Locations modal
    $$('[data-action="locations"], .btn-location').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(modals.locations);
      });
    });

    // Campaign menu triggers
    $$('[data-modal-trigger]').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = trigger.getAttribute('data-modal-trigger');
        // For lunch/dinner menu, we could open a dedicated modal
        // For now, scroll to menus section
        if (targetId === 'lunch-menu' || targetId === 'dinner-menu') {
          const menusSection = $('#menus');
          if (menusSection) {
            menusSection.scrollIntoView({ behavior: 'smooth' });
          }
        } else if (modals[targetId]) {
          openModal(modals[targetId]);
        }
      });
    });

    // Close buttons
    dom.modalCloses.forEach(btn => {
      btn.addEventListener('click', () => {
        const overlay = btn.closest('.modal-overlay');
        if (overlay) closeModal(overlay);
      });
    });

    // Click overlay to close
    dom.modalOverlays.forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          closeModal(overlay);
        }
      });
    });

    // Escape to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    });
  }

  /* ——————————————————
     NEWSLETTER FORM
     —————————————————— */
  function initNewsletter() {
    if (!dom.newsletterForm) return;

    dom.newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = dom.newsletterForm.querySelector('.newsletter-input');
      const email = input.value.trim();

      if (!email || !isValidEmail(email)) {
        dom.newsletterMsg.textContent = 'Please enter a valid email address.';
        dom.newsletterMsg.style.color = '#e74c3c';
        return;
      }

      // Simulate successful submission
      dom.newsletterMsg.textContent = 'Thank you! You\'re now subscribed.';
      dom.newsletterMsg.style.color = '#4CAF50';
      input.value = '';

      // Clear message after delay
      setTimeout(() => {
        dom.newsletterMsg.textContent = '';
      }, 4000);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ——————————————————
     RESERVATION FORM
     —————————————————— */
  function initReserveForm() {
    if (!dom.reserveForm) return;

    // Set min date to today
    const dateInput = $('#reserveDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
      dateInput.value = today;
    }

    // Set default time
    const timeInput = $('#reserveTime');
    if (timeInput) {
      timeInput.value = '18:00';
    }

    dom.reserveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const location = $('#reserveLocation').value;
      const date = $('#reserveDate').value;
      const time = $('#reserveTime').value;
      const guests = $('#reserveGuests').value;

      if (!location || !date || !time) {
        alert('Please fill in all fields to find a table.');
        return;
      }

      // Simulate reservation lookup
      const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });

      alert(
        `Searching for availability...\n\n` +
        `Location: ${location === 'downtown' ? 'Downtown' : 'Uptown'}\n` +
        `Date: ${formattedDate}\n` +
        `Time: ${time}\n` +
        `Party Size: ${guests} guest${guests > 1 ? 's' : ''}\n\n` +
        `This is a demo — in production, this would connect to a reservation system like OpenTable or Resy.`
      );
    });
  }

  /* ——————————————————
     SCROLL-TRIGGERED ANIMATIONS
     —————————————————— */
  function initScrollAnimations() {
    if (!dom.animateEls.length) return;

    // Check for IntersectionObserver support
    if (!('IntersectionObserver' in window)) {
      // Fallback: show everything immediately
      dom.animateEls.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.getAttribute('data-delay') || '0', 10);
            const animType = el.getAttribute('data-animate');

            setTimeout(() => {
              el.classList.add('is-visible');

              // Apply the specific animation
              switch (animType) {
                case 'fade-up':
                  el.classList.add('animate-fade-up');
                  break;
                case 'fade-right':
                  el.classList.add('animate-fade-right');
                  break;
                case 'fade-left':
                  el.classList.add('animate-fade-left');
                  break;
                default:
                  el.classList.add('animate-fade-up');
              }
            }, delay);

            // Unobserve after animation triggers
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    dom.animateEls.forEach((el) => observer.observe(el));
  }

  /* ——————————————————
     SMOOTH SCROLL FOR ANCHOR LINKS
     —————————————————— */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = $(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      });
    });
  }

  /* ——————————————————
     LIVE HOURS INDICATOR
     —————————————————— */
  function initLiveHours() {
    const hoursDot = $('.hours-dot');
    if (!hoursDot) return;

    function checkOpenStatus() {
      const now = new Date();
      // Convert to Toronto time (EST/EDT)
      const torontoOffset = -4; // EDT (summer) — adjust as needed
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const toronto = new Date(utc + torontoOffset * 3600000);

      const day = toronto.getDay(); // 0=Sun
      const hour = toronto.getHours();
      const minute = toronto.getMinutes();
      const time = hour + minute / 60;

      let isOpen = false;

      if (day === 0) {
        // Sunday: 12–21
        isOpen = time >= 12 && time < 21;
      } else if (day >= 5) {
        // Fri–Sat: 11.75–22.5
        isOpen = time >= 11.75 && time < 22.5;
      } else {
        // Mon–Thu: 11.75–21.5
        isOpen = time >= 11.75 && time < 21.5;
      }

      if (isOpen) {
        hoursDot.classList.remove('hours-dot--closed');
        hoursDot.classList.add('hours-dot--open');
        hoursDot.style.backgroundColor = '#4CAF50';
      } else {
        hoursDot.classList.remove('hours-dot--open');
        hoursDot.classList.add('hours-dot--closed');
        hoursDot.style.backgroundColor = '#e74c3c';
        hoursDot.style.animation = 'none';
      }
    }

    checkOpenStatus();
    // Recheck every 5 minutes
    setInterval(checkOpenStatus, 300000);
  }

  /* ——————————————————
     BOTTOM BAR INTERACTION FEEDBACK
     —————————————————— */
  function initBottomBarFeedback() {
    dom.bottomItems.forEach(item => {
      item.addEventListener('click', function () {
        // Quick scale feedback
        this.style.transform = 'scale(0.92)';
        setTimeout(() => {
          this.style.transform = '';
        }, 150);
      });
    });
  }

  /* ——————————————————
     GIFT CARD 3D TILT
     —————————————————— */
  function initGiftCardTilt() {
    const giftCard = $('.gift-card-inner');
    if (!giftCard) return;

    // Only enable on non-touch devices
    if ('ontouchstart' in window) return;

    giftCard.addEventListener('mousemove', (e) => {
      const rect = giftCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotateX = (0.5 - y) * 20;
      const rotateY = (x - 0.5) * 20;

      giftCard.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });

    giftCard.addEventListener('mouseleave', () => {
      giftCard.style.transform = '';
    });
  }

  /* ——————————————————
     DYNAMIC CART HANDLER
     —————————————————— */
  function initCartHandler() {
    // Cart state (placeholder for full e-commerce integration)
    const cart = {
      items: [],
      count: 0,
      total: 0,
    };

    // Expose cart globally for potential extension
    window.PAICart = cart;

    // Update cart UI
    function updateCartUI() {
      const cartEmptyText = $('.cart-empty-text');
      const cartEmptySub = $('.cart-empty-sub');
      const cartEmptyIcon = $('.cart-empty-icon');

      if (cart.count === 0) {
        if (cartEmptyText) cartEmptyText.textContent = '0 items in bag';
        if (cartEmptySub) cartEmptySub.textContent = 'Your cart is empty. Start exploring our menu to add delicious Northern Thai dishes!';
      } else {
        if (cartEmptyText) cartEmptyText.textContent = `${cart.count} item${cart.count !== 1 ? 's' : ''} in bag`;
        if (cartEmptySub) cartEmptySub.textContent = `Subtotal: $${cart.total.toFixed(2)}`;
      }
    }

    // Public method to add items (for future menu integration)
    cart.addItem = function (item) {
      cart.items.push(item);
      cart.count = cart.items.length;
      cart.total = cart.items.reduce((sum, i) => sum + i.price, 0);
      updateCartUI();

      // Animate the bottom bar Order button
      const orderBtn = $('[data-action="order"]');
      if (orderBtn) {
        orderBtn.style.transform = 'scale(1.1)';
        setTimeout(() => {
          orderBtn.style.transform = '';
        }, 300);
      }
    };

    // Public method to clear cart
    cart.clear = function () {
      cart.items = [];
      cart.count = 0;
      cart.total = 0;
      updateCartUI();
    };

    updateCartUI();
  }

  /* ——————————————————
     KEYBOARD NAVIGATION ENHANCEMENTS
     —————————————————— */
  function initAccessibility() {
    // Make bottom bar items keyboard-navigable
    dom.bottomItems.forEach(item => {
      if (!item.getAttribute('tabindex')) {
        item.setAttribute('tabindex', '0');
      }

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    // Trap focus inside modals when open
    dom.modalOverlays.forEach(overlay => {
      overlay.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;

        const focusable = $$(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          overlay
        ).filter(el => !el.disabled);

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    });
  }

  /* ——————————————————
     INITIALIZATION
     —————————————————— */
  function init() {
    initHeaderScroll();
    initOffCanvasDrawer();
    initCarousel();
    initModals();
    initNewsletter();
    initReserveForm();
    initScrollAnimations();
    initSmoothScroll();
    initLiveHours();
    initBottomBarFeedback();
    initGiftCardTilt();
    initCartHandler();
    initAccessibility();

    // Log initialization
    console.log('%c🍜 PAI Northern Thai Kitchen', 'font-size: 16px; font-weight: bold; color: #E09F3E;');
    console.log('%cSite initialized successfully.', 'color: #777;');
  }

  // Fire on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
