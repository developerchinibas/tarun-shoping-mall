/**
 * Tarun Shopping Mall — Flagship Motion & Interactive Experience
 * Handles masthead scroll state, subtle GPU parallax, hero stage switching,
 * interactive department atelier, exhibition lightbox, copy-to-clipboard,
 * scroll-reveal animations, and WhatsApp enquiry builder.
 */

(function () {
  'use strict';

  const STORE_PHONE_E164 = '919142254220';
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  // 1. Header State, Active Nav Highlight, Scroll-Aware Floating WhatsApp & Subtle Parallax
  const header = document.querySelector('.site-header');
  const whatsappFloat = document.querySelector('.whatsapp-float');
  const contactSection = document.getElementById('contact');
  const footer = document.querySelector('.site-footer');
  const heroBg = document.getElementById('hero-parallax-bg');
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  const visibleBottomTargets = new Set();
  let isBottomVisible = false;
  let rafScheduled = false;

  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateScrollEffects() {
    rafScheduled = false;
    const y = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', y > 28);
    }

    if (whatsappFloat) {
      const showFloat = y > 440 && !isBottomVisible;
      whatsappFloat.classList.toggle('is-visible', showFloat);
    }

    if (!prefersReducedMotion) {
      if (heroBg && y < window.innerHeight * 1.3) {
        const shift = Math.min(y * 0.16, 120);
        heroBg.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
      }

      parallaxNodes.forEach((node) => {
        const speed = Number(node.getAttribute('data-parallax')) || 0.05;
        const rect = node.getBoundingClientRect();
        const centerOffset = rect.top + rect.height * 0.5 - window.innerHeight * 0.5;
        const translate = Math.max(-28, Math.min(28, centerOffset * speed));
        node.style.transform = `translate3d(0, ${translate.toFixed(1)}px, 0)`;
      });
    }
  }

  function onScroll() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  if ('IntersectionObserver' in window) {
    if (whatsappFloat && (contactSection || footer)) {
      const hideObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleBottomTargets.add(entry.target);
            } else {
              visibleBottomTargets.delete(entry.target);
            }
          });
          isBottomVisible = visibleBottomTargets.size > 0;
          onScroll();
        },
        { threshold: 0.06 }
      );
      if (contactSection) hideObserver.observe(contactSection);
      if (footer) hideObserver.observe(footer);
    }

    if (observedSections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === id);
              });
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );
      observedSections.forEach((sec) => navObserver.observe(sec));
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollEffects();

  // 2. Mobile Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  // 3. Hero Collage Switcher
  const heroSlides = Array.from(document.querySelectorAll('.hero-collage__slide'));
  const stageTabs = Array.from(document.querySelectorAll('.stage-tab[data-slide]'));
  const heroCaption = document.getElementById('hero-stage-caption');
  let activeSlide = 0;

  function setHeroSlide(index) {
    if (!heroSlides.length) return;
    activeSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === activeSlide);
    });

    stageTabs.forEach((tab, idx) => {
      const active = idx === activeSlide;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const captionText = heroSlides[activeSlide]?.getAttribute('data-caption');
    if (heroCaption && captionText) {
      heroCaption.textContent = captionText;
    }
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setHeroSlide(Number(tab.getAttribute('data-slide')) || 0);
    });
  });

  // 4. Interactive Showroom Atelier (5 Verified Store Departments)
  const DEPARTMENTS = [
    {
      img: 'assets/images/real/05-counter-sarees-appliances.jpg',
      alt: 'Tarun Shopping Mall saree and garment shelves behind the billing counter',
      portrait: false,
      tag: 'Department 01 · Primary Category',
      title: 'Clothing, Sarees & Everyday Apparel',
      desc: 'Our core listed category on Google Maps—wall-to-wall shelves stocked with sarees, boxed menswear and womenswear, and hanging seasonal dresses near the main billing counter.',
      items: [
        'Sarees & Festive Wear',
        'Boxed Apparel & Shirts',
        'Hanging Dresses & Kids’ Wear',
        'Fixed Rate (एक दाम) Shelving',
      ],
      credit: 'Real Google Maps Photo · Prakash Modak',
      waTopic: 'Clothing, Sarees & Apparel',
    },
    {
      img: 'assets/images/real/04-beds-apparel-showroom.jpg',
      alt: 'Carved and tufted wooden double bed displayed inside Tarun Shopping Mall',
      portrait: false,
      tag: 'Department 02 · Home & Bedroom',
      title: 'Furniture, Beds & Mirrored Almirahs',
      desc: 'Ready-to-inspect wooden double beds with cushioned headboards, mattresses, red and walnut mirrored dressing almirahs, steel trunks, and molded plastic seating.',
      items: [
        'Wooden Double Beds',
        'Mattresses & Bed Panels',
        'Mirrored Dressing Almirahs',
        'Plastic Chairs & Stools',
      ],
      credit: 'Real Google Maps Photo · Prakash Modak',
      waTopic: 'Furniture, Beds & Almirahs',
    },
    {
      img: 'assets/images/real/06-almirahs-washing-fridge.jpg',
      alt: 'Washing machine, floral refrigerator, mirrored almirahs, and electric irons in showroom',
      portrait: false,
      tag: 'Department 03 · Appliances & Cooling',
      title: 'Home Appliances & Cooling',
      desc: 'Essential home utilities on the floor including floral refrigerators, semi-automatic washing machines, tower and desert air coolers, table fans, and electric irons.',
      items: [
        'Refrigerators',
        'Semi-Automatic Washing Machines',
        'Tower & Desert Air Coolers',
        'Table Fans & Electric Irons',
      ],
      credit: 'Real Google Maps Photo · Prakash Modak',
      waTopic: 'Home Appliances & Cooling',
    },
    {
      img: 'assets/images/real/08-wide-aisle-brass-luggage.jpg',
      alt: 'Long interior aisle with footwear boxes, brass vessels, luggage, and kitchen shelves',
      portrait: false,
      tag: 'Department 04 · Footwear & Kitchen',
      title: 'Footwear, Brassware & Kitchen Utilities',
      desc: 'Full aisle lined with boxed footwear and sneakers alongside travel trolley bags, stainless-steel dish racks, water dispensers, dinnerware sets, and traditional brass vessels.',
      items: [
        'Boxed Footwear & Sneakers',
        'Travel & Trolley Luggage',
        'Brass Vessels & Kalash',
        'Steel Racks & Dinnerware',
      ],
      credit: 'Real Google Maps Photo · Prakash Modak',
      waTopic: 'Footwear, Brassware & Kitchen',
    },
    {
      img: 'assets/images/real/03-perfumes-cosmetics.jpg',
      alt: 'Red-framed glass display cabinet with perfumes, deodorants, combs, and dolls',
      portrait: true,
      tag: 'Department 05 · Grooming & Kids',
      title: 'Perfumes, Grooming & Toys',
      desc: 'Illuminated glass cabinet stocked with deodorants, body sprays, talcum powder, face wash, and hairbrushes alongside porch-displayed kids’ ride-on horses, tricycles, and walkers.',
      items: [
        'Deodorants & Perfumes',
        'Personal Grooming Packs',
        'Combs & Hairbrushes',
        'Ride-On Toys, Tricycles & Walkers',
      ],
      credit: 'Real Google Maps Photo · Vivek Bhandari',
      waTopic: 'Perfumes, Grooming & Toys',
    },
  ];

  const atelierTabs = Array.from(document.querySelectorAll('.atelier-tab[data-dept]'));
  const stageMediaWrap = document.getElementById('stage-media-wrap');
  const stageImg = document.getElementById('stage-img');
  const stageTag = document.getElementById('stage-tag');
  const stageTitle = document.getElementById('stage-title');
  const stageDesc = document.getElementById('stage-desc');
  const stageList = document.getElementById('stage-list');
  const stageCredit = document.getElementById('stage-credit');
  const stageWa = document.getElementById('stage-wa');

  function selectDepartment(index) {
    const dept = DEPARTMENTS[index];
    if (!dept) return;

    atelierTabs.forEach((tab, idx) => {
      const active = idx === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (stageMediaWrap) {
      stageMediaWrap.classList.toggle('is-portrait', Boolean(dept.portrait));
    }
    if (stageImg) {
      stageImg.style.opacity = '0.2';
      requestAnimationFrame(() => {
        stageImg.src = dept.img;
        stageImg.alt = dept.alt;
        stageImg.style.opacity = '1';
      });
    }
    if (stageTag) stageTag.textContent = dept.tag;
    if (stageTitle) stageTitle.textContent = dept.title;
    if (stageDesc) stageDesc.textContent = dept.desc;
    if (stageCredit) stageCredit.textContent = dept.credit;

    if (stageList) {
      stageList.innerHTML = '';
      dept.items.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        stageList.appendChild(li);
      });
    }

    if (stageWa) {
      const msg = `Hello Tarun Shopping Mall, I would like to enquire about ${dept.waTopic}.`;
      stageWa.href = `https://wa.me/${STORE_PHONE_E164}?text=${encodeURIComponent(msg)}`;
    }
  }

  atelierTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      selectDepartment(Number(tab.getAttribute('data-dept')) || 0);
    });
  });

  document.querySelectorAll('[data-jump-dept]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      selectDepartment(Number(anchor.getAttribute('data-jump-dept')) || 0);
    });
  });

  // 5. Scroll Reveal
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && revealNodes.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  // 6. Exhibition Lightbox
  const exhibitCards = Array.from(document.querySelectorAll('.exhibit-card[data-gallery-index]'));
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxSub = document.getElementById('lightbox-sub');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentGalleryIndex = 0;
  let lastFocused = null;

  const galleryItems = exhibitCards.map((card) => ({
    src: card.querySelector('img')?.getAttribute('src') || '',
    alt: card.querySelector('img')?.getAttribute('alt') || '',
    title: card.querySelector('.exhibit-card__title')?.textContent?.trim() || '',
    credit: card.querySelector('.exhibit-card__credit')?.textContent?.trim() || '',
  }));

  function renderLightboxItem(index) {
    if (!galleryItems.length || !lightboxImg) return;
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentGalleryIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxSub) lightboxSub.textContent = `Google Maps Photo · ${item.credit}`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    renderLightboxItem(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  exhibitCards.forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(Number(card.getAttribute('data-gallery-index')) || 0);
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightboxItem(currentGalleryIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightboxItem(currentGalleryIndex + 1));

  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderLightboxItem(currentGalleryIndex - 1);
    if (event.key === 'ArrowRight') renderLightboxItem(currentGalleryIndex + 1);
  });

  // 7. Copy Buttons
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied';
      } catch {
        const tmp = document.createElement('input');
        tmp.value = value;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        btn.textContent = 'Copied';
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  // 8. WhatsApp Enquiry Builder
  const enquiryForm = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  const whatsappSendLink = document.getElementById('form-whatsapp-link');

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = document.getElementById('visitor-name')?.value.trim() || '';
      const phone = document.getElementById('visitor-phone')?.value.trim() || '';
      const department = document.getElementById('visitor-department')?.value.trim() || 'General Enquiry';
      const message = document.getElementById('visitor-message')?.value.trim() || '';

      if (!name || !message) {
        enquiryForm.reportValidity();
        return;
      }

      const lines = [
        'Hello Tarun Shopping Mall,',
        `Name: ${name}`,
        phone ? `Phone: ${phone}` : null,
        `Department: ${department}`,
        `Enquiry: ${message}`,
      ].filter(Boolean);

      const waUrl = `https://wa.me/${STORE_PHONE_E164}?text=${encodeURIComponent(lines.join('\n'))}`;

      if (whatsappSendLink) whatsappSendLink.href = waUrl;
      if (formStatus) formStatus.classList.add('is-visible');

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
