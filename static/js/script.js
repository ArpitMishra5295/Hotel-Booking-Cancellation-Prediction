/* =====================================================================
   STAYWISE AI — SITE SCRIPT
   Vanilla JS only. No jQuery. No inline handlers.
   ===================================================================== */

(function () {
    'use strict';

    /* -------------------------------------------------------------
       0. UTILITY FUNCTIONS
       ------------------------------------------------------------- */

    /**
     * Limits how often a function can fire — used on scroll/resize.
     * @param {Function} fn
     * @param {number} wait ms
     */
    function debounce(fn, wait) {
        var timeout;
        return function () {
            var context = this, args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(function () {
                fn.apply(context, args);
            }, wait);
        };
    }

    /**
     * Ensures a function fires at most once per `wait` ms — used on scroll.
     * @param {Function} fn
     * @param {number} wait ms
     */
    function throttle(fn, wait) {
        var isWaiting = false;
        return function () {
            var context = this, args = arguments;
            if (!isWaiting) {
                fn.apply(context, args);
                isWaiting = true;
                setTimeout(function () { isWaiting = false; }, wait);
            }
        };
    }

    /** Clamps a number between a min and max value. */
    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /** Formats a number with comma thousands separators, e.g. 119210 -> "119,210". */
    function formatNumber(value, decimals) {
        decimals = decimals || 0;
        return Number(value).toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    }

    /** Returns true if the user's OS/browser has requested reduced motion. */
    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /** Small helper: run a callback once the DOM is ready. */
    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    /* -------------------------------------------------------------
       1. NAVBAR — SCROLLED STATE
       ------------------------------------------------------------- */
    function initNavbarScrollState() {
        var navbar = document.getElementById('mainNavbar');
        if (!navbar) return;

        var THRESHOLD = 40;

        function updateState() {
            if (window.scrollY > THRESHOLD) {
                navbar.classList.add('is-scrolled');
            } else {
                navbar.classList.remove('is-scrolled');
            }
        }

        updateState();
        window.addEventListener('scroll', throttle(updateState, 80));
    }

    /* -------------------------------------------------------------
       2. NAVBAR — AUTO-CLOSE MOBILE MENU ON LINK CLICK
       ------------------------------------------------------------- */
    function initMobileNavAutoClose() {
        var collapseEl = document.getElementById('swNavbarContent');
        if (!collapseEl || typeof bootstrap === 'undefined') return;

        var links = collapseEl.querySelectorAll('.nav-link, .btn');
        var bsCollapse = null;

        links.forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.innerWidth >= 992) return; // desktop: no collapse to close
                bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false });
                bsCollapse.hide();
            });
        });
    }

    /* -------------------------------------------------------------
       3. FOOTER — CURRENT YEAR
       ------------------------------------------------------------- */
    function initFooterYear() {
        var el = document.getElementById('currentYear');
        if (!el) return;
        el.textContent = new Date().getFullYear();
    }

    /* -------------------------------------------------------------
       4. SCROLL REVEAL (fade-in-up on entry)
       ------------------------------------------------------------- */
    function initScrollReveal() {
        var targets = document.querySelectorAll('.sw-reveal');
        if (!targets.length) return;

        // If reduced motion is requested, just show everything immediately.
        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            targets.forEach(function (el) { el.classList.add('in-view'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -60px 0px'
        });

        targets.forEach(function (el) { observer.observe(el); });
    }

    /* -------------------------------------------------------------
       5. COUNTER ANIMATION
       Usage: <span class="sw-counter" data-target="119210" data-decimals="0" data-suffix="+"></span>
       ------------------------------------------------------------- */
    function animateCounter(el) {
        var target = parseFloat(el.getAttribute('data-target')) || 0;
        var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var prefix = el.getAttribute('data-prefix') || '';
        var duration = parseInt(el.getAttribute('data-duration'), 10) || 1600;

        if (prefersReducedMotion()) {
            el.textContent = prefix + formatNumber(target, decimals) + suffix;
            return;
        }

        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = clamp((timestamp - startTime) / duration, 0, 1);
            // easeOutCubic
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = eased * target;
            el.textContent = prefix + formatNumber(current, decimals) + suffix;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = prefix + formatNumber(target, decimals) + suffix;
            }
        }

        window.requestAnimationFrame(step);
    }

    function initCounters() {
        var counters = document.querySelectorAll('.sw-counter[data-target]');
        if (!counters.length) return;

        if (!('IntersectionObserver' in window)) {
            counters.forEach(animateCounter);
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counters.forEach(function (el) { observer.observe(el); });
    }

    /* -------------------------------------------------------------
       6. RADIAL GAUGE / RING FILL
       Reads data-percent on elements using the conic-gradient rings
       (hero widget, prediction result gauge, performance metric rings)
       and writes it to the --pct custom property, animated.
       Usage: <div class="gauge-ring" data-percent="42"></div>
       ------------------------------------------------------------- */
    function animateRing(el) {
        var target = clamp(parseFloat(el.getAttribute('data-percent')) || 0, 0, 100);
        var duration = 1200;

        if (prefersReducedMotion()) {
            el.style.setProperty('--pct', target);
            return;
        }

        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = clamp((timestamp - startTime) / duration, 0, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.style.setProperty('--pct', (eased * target).toFixed(1));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.style.setProperty('--pct', target);
            }
        }

        window.requestAnimationFrame(step);
    }

    function initRings() {
        var rings = document.querySelectorAll('[data-percent]');
        if (!rings.length) return;

        if (!('IntersectionObserver' in window)) {
            rings.forEach(animateRing);
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateRing(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        rings.forEach(function (el) { observer.observe(el); });
    }

    /* -------------------------------------------------------------
       7. SMOOTH SCROLL FOR IN-PAGE ANCHORS
       (CSS handles the base case via scroll-behavior + scroll-padding-top;
       this adds a JS fallback and moves focus for accessibility.)
       ------------------------------------------------------------- */
    function initSmoothScroll() {
        var anchors = document.querySelectorAll('a[href^="#"]:not([href="#"])');

        anchors.forEach(function (anchor) {
            anchor.addEventListener('click', function (e) {
                var hash = this.getAttribute('href');
                var target;
                try {
                    target = document.querySelector(hash);
                } catch (err) {
                    return; // not a valid selector, ignore
                }
                if (!target) return;

                e.preventDefault();
                target.scrollIntoView({
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                    block: 'start'
                });

                // Move focus for keyboard/screen-reader users once scrolling settles.
                window.setTimeout(function () {
                    target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                }, 400);
            });
        });
    }

    /* -------------------------------------------------------------
       8. PREDICTION FORM VALIDATION
       Bootstrap 5 custom validation pattern — client-side only.
       Actual submission / prediction logic lives in the Flask backend.
       ------------------------------------------------------------- */
    function initPredictionFormValidation() {
        var form = document.getElementById('predictionForm');
        if (!form) return;

        form.addEventListener('submit', function (event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();

                // Scroll to and focus the first invalid field for a fast fix.
                var firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) {
                    firstInvalid.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
                    firstInvalid.focus({ preventScroll: true });
                }
            }
            form.classList.add('was-validated');
        }, false);

        // Clear the validated look on a field the moment it becomes valid again.
        form.querySelectorAll('.form-control, .form-select').forEach(function (field) {
            field.addEventListener('input', function () {
                if (field.checkValidity()) {
                    field.classList.remove('is-invalid');
                }
            });
        });
    }

    /* -------------------------------------------------------------
       9. NEWSLETTER FORM (FOOTER) — CLIENT-SIDE SUCCESS STATE
       No backend wired up yet; this just gives visible feedback.
       ------------------------------------------------------------- */
    function initNewsletterForm() {
        var form = document.querySelector('.sw-newsletter');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var input = form.querySelector('input[type="email"]');
            var button = form.querySelector('button');
            if (!input || !input.checkValidity()) {
                if (input) input.classList.add('is-invalid');
                return;
            }

            var originalIcon = button.innerHTML;
            button.innerHTML = '<i class="bi bi-check-lg"></i>';
            button.disabled = true;
            input.disabled = true;

            window.setTimeout(function () {
                input.value = '';
                input.disabled = false;
                button.disabled = false;
                button.innerHTML = originalIcon;
            }, 2400);
        });
    }

    /* -------------------------------------------------------------
       10. RANGE INPUT LIVE VALUE DISPLAY
       Usage: <input type="range" class="sw-range" data-output="#leadTimeValue">
       ------------------------------------------------------------- */
    function initRangeOutputs() {
        var ranges = document.querySelectorAll('input[type="range"][data-output]');
        ranges.forEach(function (range) {
            var output = document.querySelector(range.getAttribute('data-output'));
            if (!output) return;

            function update() {
                output.textContent = range.value;
            }
            update();
            range.addEventListener('input', update);
        });
    }

    /* -------------------------------------------------------------
       INIT
       ------------------------------------------------------------- */
    ready(function () {
        initNavbarScrollState();
        initMobileNavAutoClose();
        initFooterYear();
        initScrollReveal();
        initCounters();
        initRings();
        initSmoothScroll();
        initPredictionFormValidation();
        initNewsletterForm();
        initRangeOutputs();
    });

})();