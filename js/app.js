(function () {
  const data = window.PORTFOLIO_DATA;
  const routes = ['home', 'about', 'resume', 'portfolio', 'contact'];

  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const routeTriggers = Array.from(document.querySelectorAll('[data-route]'));
  const pageViews = Array.from(document.querySelectorAll('.page-view'));

  const educationGrid = document.getElementById('educationGrid');
  const experienceGrid = document.getElementById('experienceGrid');
  const skillsPills = document.getElementById('skillsPills');

  const portfolioFilters = document.getElementById('portfolioFilters');
  const portfolioGrid = document.getElementById('portfolioGrid');

  const projectModal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalMainImage = document.getElementById('modalMainImage');
  const modalThumbs = document.getElementById('modalThumbs');
  const modalCategory = document.getElementById('modalCategory');
  const modalYear = document.getElementById('modalYear');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalTags = document.getElementById('modalTags');

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const topicChips = document.getElementById('topicChips');

  let activeFilter = 'all';
  let lastFocusedElement = null;
  let statsAnimated = false;

  // ==================== ROUTING ====================
  function normalizeRoute(hash) {
    const clean = (hash || '').replace(/^#/, '').toLowerCase();
    return routes.includes(clean) ? clean : 'home';
  }

  function setRoute(route, updateHash = true) {
    const target = routes.includes(route) ? route : 'home';

    pageViews.forEach((section) => {
      const isMatch = section.dataset.view === target;
      section.hidden = !isMatch;
      section.classList.toggle('is-active', isMatch);
    });

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.route === target);
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.pushState(null, '', `#${target}`);
    }

    // Close mobile menu
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');

    if (target === 'about' && !statsAnimated) {
      animateStats();
      statsAnimated = true;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  routeTriggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      setRoute(el.dataset.route);
    });
  });

  window.addEventListener('hashchange', () => {
    setRoute(normalizeRoute(window.location.hash), false);
  });

  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    primaryNav.classList.toggle('is-open', !expanded);
  });

  // ==================== ABOUT STATS COUNT-UP ====================
  function animateStats() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    counters.forEach((el) => {
      const target = Number(el.dataset.count);
      const duration = 700;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.max(1, Math.round(eased * target));
        el.textContent = `${value}+`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    });
  }

  // ==================== RESUME RENDERING ====================
  function createResumeCard(item) {
    const card = document.createElement('article');
    card.className = 'resume-card';

    const pill = document.createElement('span');
    pill.className = 'year-pill';
    pill.textContent = item.period;

    const title = document.createElement('h3');
    title.className = 'resume-card-title';
    title.textContent = item.title;

    const sub = document.createElement('p');
    sub.className = 'resume-card-sub';
    sub.textContent = item.subtitle;

    const desc = document.createElement('p');
    desc.className = 'resume-card-desc';
    desc.textContent = item.description;

    card.append(pill, title, sub, desc);
    return card;
  }

  function renderResume() {
    educationGrid.innerHTML = '';
    data.education.forEach((item) => educationGrid.appendChild(createResumeCard(item)));

    experienceGrid.innerHTML = '';
    data.experience.forEach((item) => experienceGrid.appendChild(createResumeCard(item)));

    skillsPills.innerHTML = '';
    data.skills.forEach((skill) => {
      const span = document.createElement('span');
      span.className = 'skill-pill';
      span.textContent = skill;
      skillsPills.appendChild(span);
    });
  }

  // ==================== PORTFOLIO RENDERING & FILTERING ====================
  function renderPortfolio(filter) {
    activeFilter = filter;
    const items =
      filter === 'all'
        ? data.projects
        : data.projects.filter((project) => project.category === filter);

    portfolioGrid.innerHTML = '';

    items.forEach((project) => {
      const isExternal = Boolean(project.url);
      const card = document.createElement(isExternal ? 'a' : 'article');
      card.className = 'project-card';

      if (isExternal) {
        card.href = project.url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.setAttribute('aria-label', `${project.title} — opens the live site in a new tab`);
      } else {
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Open ${project.title} preview`);
      }

      const img = document.createElement('img');
      img.src = project.cover;
      img.alt = project.title;
      img.loading = 'lazy';
      img.className =
        project.id === 'md-portfolio-app'
          ? 'project-card-img project-card-img--contain'
          : 'project-card-img';

      const overlay = document.createElement('div');
      overlay.className = 'project-card-overlay';

      const tag = document.createElement('span');
      tag.className = 'project-overlay-tag';
      tag.textContent = project.categoryLabel;

      const title = document.createElement('h3');
      title.className = 'project-overlay-title';
      title.textContent = project.title;

      const hint = document.createElement('span');
      hint.className = 'project-overlay-hint';
      hint.textContent = isExternal
        ? 'Visit live site ↗'
        : project.gallery.length > 1
          ? `View ${project.gallery.length} screens →`
          : 'View project details →';

      overlay.append(tag, title, hint);
      card.append(img, overlay);

      if (isExternal) {
        const liveBadge = document.createElement('span');
        liveBadge.className = 'project-card-live-badge';
        liveBadge.textContent = 'Live ↗';
        card.append(liveBadge);
      } else {
        card.addEventListener('click', () => openProjectModal(project));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProjectModal(project);
          }
        });
      }

      portfolioGrid.appendChild(card);
    });
  }

  portfolioFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-tab');
    if (!btn) return;

    Array.from(portfolioFilters.querySelectorAll('.filter-tab')).forEach((tab) => {
      const selected = tab === btn;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    renderPortfolio(btn.dataset.filter);
  });

  // ==================== PROJECT LIGHTBOX MODAL ====================
  function openProjectModal(project) {
    lastFocusedElement = document.activeElement;

    modalCategory.textContent = project.categoryLabel;
    modalYear.textContent = project.year;
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;

    modalMainImage.src = project.gallery[0];
    modalMainImage.alt = project.title;

    modalThumbs.innerHTML = '';
    if (project.gallery.length > 1) {
      project.gallery.forEach((src, index) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = `modal-thumb-btn${index === 0 ? ' is-active' : ''}`;
        thumbBtn.setAttribute('aria-label', `View screen ${index + 1} of ${project.title}`);

        const thumbImg = document.createElement('img');
        thumbImg.src = src;
        thumbImg.alt = `${project.title} screen ${index + 1}`;
        thumbBtn.appendChild(thumbImg);

        thumbBtn.addEventListener('click', () => {
          modalMainImage.src = src;
          Array.from(modalThumbs.querySelectorAll('.modal-thumb-btn')).forEach((b) =>
            b.classList.remove('is-active')
          );
          thumbBtn.classList.add('is-active');
        });

        modalThumbs.appendChild(thumbBtn);
      });
    }

    modalTags.innerHTML = '';
    project.tags.forEach((tagText) => {
      const tag = document.createElement('span');
      tag.className = 'modal-tag';
      tag.textContent = tagText;
      modalTags.appendChild(tag);
    });

    projectModal.hidden = false;
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeProjectModal() {
    projectModal.hidden = true;
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  modalClose.addEventListener('click', closeProjectModal);
  projectModal.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !projectModal.hidden) {
      closeProjectModal();
    }
  });

  // ==================== CONTACT INTERACTIONS ====================
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        btn.textContent = text;
      }
    });
  });

  topicChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.topic-chip');
    if (!chip) return;
    Array.from(topicChips.querySelectorAll('.topic-chip')).forEach((c) =>
      c.classList.toggle('is-selected', c === chip)
    );
  });

  const emailConfig = window.PORTFOLIO_EMAIL_CONFIG || {};
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const contactSubmit = document.getElementById('contactSubmit');
  const botcheck = document.getElementById('botcheck');

  const contactFields = {
    name: {
      input: document.getElementById('senderName'),
      error: document.getElementById('senderNameError'),
    },
    email: {
      input: document.getElementById('senderEmail'),
      error: document.getElementById('senderEmailError'),
    },
    message: {
      input: document.getElementById('senderMessage'),
      error: document.getElementById('senderMessageError'),
    },
  };

  function setFieldError(field, message) {
    field.error.textContent = message;
    field.error.classList.toggle('is-visible', Boolean(message));
    field.input.classList.toggle('is-invalid', Boolean(message));
    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
    } else {
      field.input.removeAttribute('aria-invalid');
    }
  }

  function clearFieldErrors() {
    Object.values(contactFields).forEach((field) => setFieldError(field, ''));
  }

  function validateContactForm() {
    const name = contactFields.name.input.value.trim();
    const email = contactFields.email.input.value.trim();
    const message = contactFields.message.input.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    setFieldError(
      contactFields.name,
      !name ? 'Please enter your name.' : name.length < 2 ? 'Please enter at least 2 characters.' : ''
    );
    setFieldError(
      contactFields.email,
      !email
        ? 'Please enter your email address.'
        : !emailPattern.test(email)
          ? 'Please enter a valid email address.'
          : ''
    );
    setFieldError(
      contactFields.message,
      !message
        ? 'Please tell me a little about your project.'
        : message.length < 10
          ? 'Please write at least 10 characters.'
          : ''
    );

    return Object.values(contactFields).find((field) => field.input.classList.contains('is-invalid'))?.input || null;
  }

  function resetTopicChips() {
    Array.from(topicChips.querySelectorAll('.topic-chip')).forEach((chip, index) => {
      chip.classList.toggle('is-selected', index === 0);
    });
  }

  contactForm.addEventListener('input', (e) => {
    const field = Object.values(contactFields).find((item) => item.input === e.target);
    if (field) setFieldError(field, '');
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    formFeedback.className = 'form-feedback';
    formFeedback.textContent = '';

    const firstInvalid = validateContactForm();
    if (firstInvalid) {
      formFeedback.classList.add('is-error');
      formFeedback.textContent = 'Please fix the highlighted fields and try again.';
      firstInvalid.focus();
      return;
    }

    if (!emailConfig.accessKey) {
      formFeedback.classList.add('is-error');
      formFeedback.textContent =
        'Email delivery is not configured yet. Add your Web3Forms access key to js/email-config.js — until then messages cannot be delivered.';
      return;
    }

    const name = contactFields.name.input.value.trim();
    const email = contactFields.email.input.value.trim();
    const message = contactFields.message.input.value.trim();
    const selectedTopicEl = topicChips.querySelector('.topic-chip.is-selected');
    const topic = selectedTopicEl ? selectedTopicEl.dataset.topic : 'Project Inquiry';

    contactSubmit.disabled = true;
    contactSubmit.textContent = 'Sending…';
    formFeedback.classList.add('is-pending');
    formFeedback.textContent = 'Sending your message…';

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: emailConfig.accessKey,
          name,
          email,
          replyto: email,
          subject: `[Portfolio] ${topic} — from ${name}`,
          from_name: 'Mahmoud Ramadan Portfolio',
          message: `Project focus: ${topic}\n\n${message}`,
          botcheck: botcheck ? botcheck.checked : false,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result || result.success !== true) {
        throw new Error((result && result.message) || 'The email service did not accept the message.');
      }

      formFeedback.className = 'form-feedback is-success';
      formFeedback.textContent = `Thanks, ${name}! Your message was sent successfully — I’ll get back to you soon.`;
      contactForm.reset();
      clearFieldErrors();
      resetTopicChips();
    } catch (error) {
      formFeedback.className = 'form-feedback is-error';
      formFeedback.textContent = `Sorry — the message could not be sent. ${error.message} You can also email abohaster@gmail.com directly.`;
    } finally {
      contactSubmit.disabled = false;
      contactSubmit.textContent = 'Send Message';
    }
  });

  // ==================== HOME LOGO STAGE TILT ====================
  const logoStage = document.getElementById('logoStage');
  const canTilt =
    logoStage &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canTilt) {
    const setTilt = (rotateX, rotateY) => {
      logoStage.style.setProperty('--tilt-x', `${rotateX}deg`);
      logoStage.style.setProperty('--tilt-y', `${rotateY}deg`);
    };

    logoStage.addEventListener('pointermove', (event) => {
      const rect = logoStage.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      setTilt(relY * -10, relX * 12);
    });

    logoStage.addEventListener('pointerleave', () => setTilt(0, 0));
  }

  // ==================== INIT ====================
  renderResume();
  renderPortfolio(activeFilter);
  setRoute(normalizeRoute(window.location.hash), false);
})();
