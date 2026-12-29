/* ==========================================================================
   آیرا استایل (Ayra Style) — Vanilla JS Interactions
   Zero frameworks, zero build step — works directly on GitHub Pages.
   ========================================================================== */
(function () {
  'use strict';

  var products = window.AYRA_PRODUCTS || [];
  var config = window.AYRA_CONFIG || {
    telegramUrl: 'https://t.me/AyraStyle_bot',
    telegramHandle: '@AyraStyle_bot',
    categories: [],
  };

  function findProduct(id) {
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === id) return products[i];
    }
    return null;
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 1. Sticky Header Scroll Depth */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile Navigation Drawer */
  var mobileToggle = document.getElementById('mobile-menu-btn');
  var mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', function () {
      var isOpen = mobileDrawer.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      var openIcon = mobileToggle.querySelector('.icon-menu');
      var closeIcon = mobileToggle.querySelector('.icon-close');
      if (openIcon && closeIcon) {
        openIcon.style.display = isOpen ? 'none' : 'block';
        closeIcon.style.display = isOpen ? 'block' : 'none';
      }
    });
  }

  /* 3. Scroll Reveal Animations */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0) {
    var reduceMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
      );
      reveals.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* 4. Image Error Fallback */
  document.addEventListener(
    'error',
    function (event) {
      var target = event.target;
      if (target && target.tagName === 'IMG' && !target.dataset.fallbackApplied) {
        target.dataset.fallbackApplied = 'true';
        var parent = target.parentNode;
        if (!parent) return;
        var label = target.getAttribute('alt') || 'آیرا استایل';
        var box = document.createElement('div');
        box.className = 'img-fallback';
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', label);
        box.innerHTML = '<span>' + escapeHtml(label) + '</span>';
        target.style.display = 'none';
        parent.appendChild(box);
      }
    },
    true
  );

  /* 5. Product Detail Modal */
  var productModalBackdrop = document.getElementById('product-modal-backdrop');
  var activeSize = '';

  function openProductModal(productId) {
    var product = findProduct(productId);
    if (!product || !productModalBackdrop) return;

    activeSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : '';

    var imgEl = productModalBackdrop.querySelector('[data-modal-image]');
    var catEl = productModalBackdrop.querySelector('[data-modal-category]');
    var titleEl = productModalBackdrop.querySelector('[data-modal-title]');
    var priceEl = productModalBackdrop.querySelector('[data-modal-price]');
    var descEl = productModalBackdrop.querySelector('[data-modal-desc]');
    var fabricEl = productModalBackdrop.querySelector('[data-modal-fabric]');
    var fitEl = productModalBackdrop.querySelector('[data-modal-fit]');
    var careEl = productModalBackdrop.querySelector('[data-modal-care]');
    var sizesEl = productModalBackdrop.querySelector('[data-modal-sizes]');
    var selectedNoteEl = productModalBackdrop.querySelector('[data-modal-selected-size]');
    var sizeGuideBox = productModalBackdrop.querySelector('[data-size-guide-box]');

    if (imgEl) {
      imgEl.style.display = 'block';
      imgEl.removeAttribute('data-fallback-applied');
      var oldFallback = imgEl.parentNode.querySelector('.img-fallback');
      if (oldFallback) oldFallback.remove();
      imgEl.src = product.imageUrl;
      imgEl.alt = product.title;
    }
    if (catEl) catEl.textContent = product.category;
    if (titleEl) titleEl.textContent = product.title;
    if (priceEl) priceEl.textContent = product.priceLabel;
    if (descEl) descEl.textContent = product.description;
    if (fabricEl) fabricEl.textContent = product.fabric;
    if (fitEl) fitEl.textContent = product.fit;
    if (careEl) careEl.textContent = product.care;
    if (selectedNoteEl) selectedNoteEl.textContent = activeSize;
    if (sizeGuideBox) sizeGuideBox.classList.remove('is-open');

    if (sizesEl) {
      sizesEl.innerHTML = '';
      (product.sizes || []).forEach(function (size, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'size-btn' + (idx === 0 ? ' is-active' : '');
        btn.textContent = size;
        btn.addEventListener('click', function () {
          activeSize = size;
          sizesEl.querySelectorAll('.size-btn').forEach(function (b) {
            b.classList.remove('is-active');
          });
          btn.classList.add('is-active');
          if (selectedNoteEl) selectedNoteEl.textContent = activeSize;
        });
        sizesEl.appendChild(btn);
      });
    }

    productModalBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeProductModal() {
    if (!productModalBackdrop) return;
    productModalBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (productModalBackdrop) {
    productModalBackdrop.addEventListener('click', function (e) {
      if (e.target === productModalBackdrop) closeProductModal();
    });

    var closeBtn = productModalBackdrop.querySelector('[data-close-product-modal]');
    if (closeBtn) closeBtn.addEventListener('click', closeProductModal);

    var guideToggle = productModalBackdrop.querySelector('[data-size-guide-toggle]');
    var guideBox = productModalBackdrop.querySelector('[data-size-guide-box]');
    if (guideToggle && guideBox) {
      guideToggle.addEventListener('click', function () {
        guideBox.classList.toggle('is-open');
      });
    }
  }

  /* Bind all [data-open-product] clicks */
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-open-product]');
    if (trigger) {
      e.preventDefault();
      var id = trigger.getAttribute('data-open-product');
      if (id) openProductModal(id);
    }
  });

  /* 6. Live Search Modal (all pages + Ctrl/Cmd+K) */
  var searchBackdrop = document.getElementById('search-modal-backdrop');
  var searchInput = document.getElementById('global-search-input');
  var searchResults = document.getElementById('global-search-results');

  function renderSearchResults(query) {
    if (!searchResults) return;
    var q = (query || '').trim().toLowerCase();
    var matches = !q
      ? products.slice(0, 6)
      : products.filter(function (item) {
          return (
            item.title.toLowerCase().indexOf(q) !== -1 ||
            item.category.toLowerCase().indexOf(q) !== -1 ||
            item.description.toLowerCase().indexOf(q) !== -1 ||
            item.fabric.toLowerCase().indexOf(q) !== -1
          );
        });

    if (matches.length === 0) {
      searchResults.innerHTML =
        '<div class="search-empty">نتیجه‌ای برای «' + escapeHtml(query) + '» پیدا نشد.</div>';
      return;
    }

    searchResults.innerHTML = matches
      .map(function (item) {
        return (
          '<button type="button" class="search-result-item" data-search-pick="' +
          escapeHtml(item.id) +
          '">' +
          '<div class="search-thumb"><img src="' +
          escapeHtml(item.imageUrl) +
          '" alt="' +
          escapeHtml(item.title) +
          '" referrerpolicy="no-referrer" loading="lazy" /></div>' +
          '<div class="search-result-info">' +
          '<span class="product-cat">' +
          escapeHtml(item.category) +
          '</span>' +
          '<span class="search-result-title">' +
          escapeHtml(item.title) +
          '</span>' +
          '<span class="search-result-price tabular-nums">' +
          escapeHtml(item.priceLabel) +
          '</span>' +
          '</div>' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--color-on-surface-variant);flex-shrink:0"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>' +
          '</button>'
        );
      })
      .join('');
  }

  function openSearchModal() {
    if (!searchBackdrop) return;
    if (searchInput) searchInput.value = '';
    renderSearchResults('');
    searchBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () {
      if (searchInput) searchInput.focus();
    }, 50);
  }

  function closeSearchModal() {
    if (!searchBackdrop) return;
    searchBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-search]').forEach(function (btn) {
    btn.addEventListener('click', openSearchModal);
  });

  if (searchBackdrop) {
    searchBackdrop.addEventListener('click', function (e) {
      if (e.target === searchBackdrop) closeSearchModal();
    });
    var closeSearchBtn = searchBackdrop.querySelector('[data-close-search]');
    if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearchModal);
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderSearchResults(searchInput.value);
    });
  }

  if (searchResults) {
    searchResults.addEventListener('click', function (e) {
      var pick = e.target.closest('[data-search-pick]');
      if (pick) {
        var id = pick.getAttribute('data-search-pick');
        closeSearchModal();
        openProductModal(id);
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSearchModal();
      closeProductModal();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    }
  });

  /* 7. Products Page — Category Filtering & URL ?category= Sync */
  var filterButtons = document.querySelectorAll('.filter-btn[data-category]');
  var productCards = document.querySelectorAll('.product-card[data-category]');
  var emptyState = document.getElementById('products-empty-state');

  function applyCategoryFilter(selectedCategory, updateUrl) {
    if (filterButtons.length === 0) return;

    var matchedCount = 0;
    filterButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-category') === selectedCategory;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    productCards.forEach(function (card) {
      var cardCategory = card.getAttribute('data-category');
      var show =
        selectedCategory === 'همه محصولات' || cardCategory === selectedCategory;
      card.style.display = show ? 'flex' : 'none';
      if (show) matchedCount++;
    });

    if (emptyState) {
      emptyState.style.display = matchedCount === 0 ? 'block' : 'none';
    }

    if (updateUrl && window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      if (selectedCategory === 'همه محصولات') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', selectedCategory);
      }
      window.history.replaceState(null, '', url.toString());
    }
  }

  if (filterButtons.length > 0) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyCategoryFilter(btn.getAttribute('data-category'), true);
      });
    });

    var resetBtn = document.getElementById('reset-category-filter');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyCategoryFilter('همه محصولات', true);
      });
    }

    var params = new URLSearchParams(window.location.search);
    var initialCategory = params.get('category');
    if (
      initialCategory &&
      config.categories.indexOf(initialCategory) !== -1
    ) {
      applyCategoryFilter(initialCategory, false);
    }
  }

  /* 8. Contact Page — Form Confirmation & Handle Copy */
  var contactForm = document.getElementById('contact-form');
  var formConfirmation = document.getElementById('form-confirmation');
  if (contactForm && formConfirmation) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      formConfirmation.classList.add('is-visible');
      contactForm.reset();
    });
  }

  var copyHandleBtn = document.getElementById('copy-telegram-handle');
  if (copyHandleBtn) {
    copyHandleBtn.addEventListener('click', function () {
      var copyIcon = copyHandleBtn.querySelector('.icon-copy');
      var checkIcon = copyHandleBtn.querySelector('.icon-check');

      var showSuccess = function () {
        if (copyIcon && checkIcon) {
          copyIcon.style.display = 'none';
          checkIcon.style.display = 'block';
          setTimeout(function () {
            copyIcon.style.display = 'block';
            checkIcon.style.display = 'none';
          }, 2000);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(config.telegramHandle)
          .then(showSuccess)
          .catch(function () {});
      }
    });
  }

  /* 9. Contact Page — FAQ Accordion */
  var faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var item = trigger.closest('.faq-item');
      if (!item) return;
      var willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });
})();
