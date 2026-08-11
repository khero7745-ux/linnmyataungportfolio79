(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const scrollTopButton = document.getElementById('scrollTop');
  const currentYear = document.getElementById('currentYear');
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const pageTransition = document.getElementById('pageTransition');
  const projectRail = document.getElementById('projectRail');
  const projectPrev = document.getElementById('projectPrev');
  const projectNext = document.getElementById('projectNext');
  const cursorGlow = document.getElementById('cursorGlow');

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // Desktop cursor light for a soft motion/glow effect.
  if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      cursorGlow.classList.add('visible');
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => {
      cursorGlow.classList.remove('visible');
    });
  }

  const closeMenu = () => {
    if (!menuToggle || !mainNav) return;
    menuToggle.classList.remove('active');
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('menu-open', isOpen);
    });
  }

  // Reliable navigation for the fixed header.
  // Handle the scroll ourselves so every navigation item lands on the correct section.
  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      closeMenu();

      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

      // Keep the URL hash in sync without allowing the browser to place content under the fixed header.
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', href);
      } else {
        window.location.hash = href;
      }

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });

      if (pageTransition) {
        // Give every destination its own transition style.
        const transitionClasses = Array.from(pageTransition.classList)
          .filter((className) => className.startsWith('transition-'));
        pageTransition.classList.remove('is-running', ...transitionClasses);
        pageTransition.classList.add(`transition-${target.id}`);
        void pageTransition.offsetWidth;
        pageTransition.classList.add('is-running');
      }

      target.classList.remove('motion-focus');
      void target.offsetWidth;
      target.classList.add('motion-focus');
      window.setTimeout(() => target.classList.remove('motion-focus'), 1350);
    });
  });

  const updateHeaderAndScrollButton = () => {
    const isScrolled = window.scrollY > 20;
    if (header) header.classList.toggle('scrolled', isScrolled);
    if (scrollTopButton) scrollTopButton.classList.toggle('visible', window.scrollY > 500);
  };

  window.addEventListener('scroll', updateHeaderAndScrollButton, { passive: true });
  updateHeaderAndScrollButton();

  if (scrollTopButton) {
    scrollTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const sections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const matches = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', matches);
        });
      });
    }, {
      root: null,
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0
    });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Horizontal project gallery controls.
  const scrollProjects = (direction) => {
    if (!projectRail) return;
    const card = projectRail.querySelector('.project-card');
    const amount = card ? card.getBoundingClientRect().width + 24 : 380;
    projectRail.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  if (projectPrev) projectPrev.addEventListener('click', () => scrollProjects(-1));
  if (projectNext) projectNext.addEventListener('click', () => scrollProjects(1));

  if (projectRail) {
    projectRail.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      projectRail.scrollLeft += event.deltaY;
    }, { passive: false });
  }

  // Cursor-follow color glow.
  const glowTargets = Array.from(document.querySelectorAll(
    '.glow-follow, .skill-card, .education-card, .experience-card, .contact-form, .contact-info, .profile-terminal, .about-photo-panel'
  ));

  glowTargets.forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      element.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });
  });

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        formStatus.textContent = 'Please complete your name, email, and message.';
        formStatus.style.color = '#ff7a9f';
        contactForm.reportValidity();
        return;
      }

      formStatus.textContent = 'Form is ready. Add your real contact email in the HTML before publishing.';
      formStatus.style.color = '#18e7b1';
    });
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) closeMenu();
  });
})();
