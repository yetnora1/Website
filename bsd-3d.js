/**
 * bsd-3d.js — Global 3D Interaction Engine v1.0
 * ─────────────────────────────────────────────────────────────────
 * Responsibilities:
 *  1. Scroll-based 3D reveal (.reveal-3d → .in-view-3d)
 *  2. Cursor-tracking tilt on cards (.tilt-3d, .port-card, .circle-content)
 *  3. Dept-panel parallax with 3D depth (mouseX/Y per panel)
 *  4. Section scroll tilt (subtle rotateX as section enters viewport)
 *  5. Slide info text 3D wave entry
 *
 * All transforms are GPU-accelerated (transform / opacity / filter only)
 * Automatically disabled if prefers-reduced-motion is set.
 */
(function () {
    'use strict';

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;  // Respect accessibility

    const qs  = (s, ctx = document) => ctx.querySelector(s);
    const qsa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

    /* ══════════════════════════════════════════════════════════════
       1. SCROLL-BASED 3D REVEAL
       ══════════════════════════════════════════════════════════════ */
    const revealEls = qsa('.reveal-3d');
    if (revealEls.length) {
        const revealObs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('in-view-3d');
                    revealObs.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(el => revealObs.observe(el));
    }

    /* ══════════════════════════════════════════════════════════════
       2. CURSOR-TRACKING 3D TILT
       Applies to: .tilt-3d, .port-card, .circle-content, .dept-panel
       ══════════════════════════════════════════════════════════════ */
    const TILT_STRENGTH = 10;   // max degrees
    const TILT_SMOOTH   = 0.12; // lerp factor

    // State per element
    const tiltState = new WeakMap();

    function initTilt(el, maxDeg = TILT_STRENGTH) {
        tiltState.set(el, { rx: 0, ry: 0, targetRx: 0, targetRy: 0, maxDeg, raf: null });

        el.addEventListener('mousemove', (e) => {
            const s = tiltState.get(el);
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width  - 0.5;  // -0.5 → 0.5
            const py = (e.clientY - r.top)  / r.height - 0.5;
            s.targetRy =  px * s.maxDeg;
            s.targetRx = -py * s.maxDeg * 0.65;

            if (!s.raf) tickTilt(el, s);
        }, { passive: true });

        el.addEventListener('mouseleave', () => {
            const s = tiltState.get(el);
            s.targetRx = 0;
            s.targetRy = 0;
        }, { passive: true });
    }

    function tickTilt(el, s) {
        s.rx += (s.targetRx - s.rx) * TILT_SMOOTH;
        s.ry += (s.targetRy - s.ry) * TILT_SMOOTH;

        el.style.transform =
            `perspective(900px) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg) scale3d(1.06,1.06,1.06)`;

        // Shadow deepens with tilt angle
        const depth = Math.abs(s.rx) + Math.abs(s.ry);
        el.style.boxShadow = depth > 0.05
            ? `0 ${20 + depth * 3}px ${50 + depth * 4}px rgba(0,0,0,${0.18 + depth * 0.015}), 0 0 30px var(--accent-glow, rgba(0,229,255,0.3))`
            : '';


        const deadzone = 0.05;
        if (Math.abs(s.rx - s.targetRx) > deadzone || Math.abs(s.ry - s.targetRy) > deadzone) {
            s.raf = requestAnimationFrame(() => tickTilt(el, s));
        } else {
            s.raf = null;
            if (s.targetRx === 0 && s.targetRy === 0) {
                el.style.transform = '';
                el.style.boxShadow = '';
            }
        }
    }

    // Attach to portfolio cards
    qsa('.port-card').forEach(el => initTilt(el, 8));

    // Attach to circular nav items
    qsa('.circle-content').forEach(el => initTilt(el, 6));

    // Attach to project cards in portfolio page
    qsa('.project-card').forEach(el => initTilt(el, 7));

    // Attach to dept panels (very subtle)
    qsa('.dept-panel').forEach(el => initTilt(el, 3));

    // Attach to contact form panel
    qsa('.contact-right').forEach(el => initTilt(el, 4));

    /* ══════════════════════════════════════════════════════════════
       3. SECTION SCROLL TILT — subtle rotateX as section enters
       ══════════════════════════════════════════════════════════════ */
    const sections = qsa('.home-section');

    function applyScrollTilt() {
        const winH = window.innerHeight;
        sections.forEach(sec => {
            const r = sec.getBoundingClientRect();
            // How far center is from viewport centre (−1 above, 0 centred, +1 below)
            const progress = (r.top + r.height * 0.5 - winH * 0.5) / (winH * 0.5);
            const clampedP = Math.max(-1, Math.min(1, progress));
            // Subtle forward tilt as section enters from below
            const rotX = clampedP * 4; // max ±4deg
            const transZ = -Math.abs(clampedP) * 40; // max −40px depth when off-center
            sec.style.transform =
                `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) translateZ(${transZ.toFixed(1)}px)`;
        });
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                applyScrollTilt();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    applyScrollTilt();

    /* ══════════════════════════════════════════════════════════════
       4. DEPT-PANEL DEEP PARALLAX (mouseX/Y within panel)
       ══════════════════════════════════════════════════════════════ */
    qsa('.dept-image-wrap').forEach(wrap => {
        const bg = wrap.querySelector('.dept-bg');
        if (!bg) return;

        wrap.addEventListener('mousemove', (e) => {
            const r = wrap.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width  - 0.5;
            const py = (e.clientY - r.top)  / r.height - 0.5;
            // Move background opposite to cursor for parallax depth
            bg.style.transform = `scale(1.08) translateX(${-px * 20}px) translateY(${-py * 14}px)`;
        }, { passive: true });

        wrap.addEventListener('mouseleave', () => {
            bg.style.transform = '';
        }, { passive: true });
    });

    /* ══════════════════════════════════════════════════════════════
       5. SLIDE INFO TEXT — 3D wave stagger on active slide
       ══════════════════════════════════════════════════════════════ */
    window.__bsdTriggerTextWave = function(slideEl) {
        if (!slideEl) return;
        const info   = slideEl.querySelector('.slide-info');
        if (!info) return;
        const items  = [
            info.querySelector('.slide-counter'),
            info.querySelector('h2'),
            info.querySelector('p'),
            info.querySelector('.action-btn'),
        ].filter(Boolean);

        items.forEach((el, i) => {
            el.style.opacity   = '0';
            el.style.transform = 'perspective(600px) translateZ(-30px) translateY(22px)';
            el.style.filter    = 'blur(3px)';
            el.style.transition = 'none';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    el.style.transition = `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${i * 80 + 80}ms,
                                           transform 0.7s cubic-bezier(0.16,1,0.3,1) ${i * 80 + 80}ms,
                                           filter 0.7s cubic-bezier(0.16,1,0.3,1) ${i * 80 + 80}ms`;
                    el.style.opacity   = '1';
                    el.style.transform = 'perspective(600px) translateZ(0) translateY(0)';
                    el.style.filter    = 'blur(0)';
                });
            });
        });
    };

    /* ══════════════════════════════════════════════════════════════
       6. NAVBAR LINKS — subtle 3D lift on hover
       ══════════════════════════════════════════════════════════════ */
    qsa('.nav-links a').forEach(link => {
        link.addEventListener('mouseenter', () => {
            link.style.transform = 'perspective(300px) translateZ(6px) translateY(-2px)';
            link.style.transition = 'transform 0.3s cubic-bezier(0.16,1,0.3,1)';
        });
        link.addEventListener('mouseleave', () => {
            link.style.transform = '';
        });
    });

    /* ══════════════════════════════════════════════════════════════
       7. HERO DEPT NAV ITEMS — floating depth orbit
       ══════════════════════════════════════════════════════════════ */
    const navItems = qsa('.nav-item');
    navItems.forEach((item, i) => {
        // Offset each item's float phase so they undulate independently
        item.style.animationDelay = `${i * -1.6}s`;
    });

    /* Set perspective on nav-container for children */
    const navContainer = qs('#circular-nav');
    if (navContainer) navContainer.classList.add('scene-3d');

    /* ══════════════════════════════════════════════════════════════
       8. APPLY reveal-3d to home sections for scroll tilt
       ═══════════════════════════════════════════════════════════════ */
    // Auto-tag dept panels, port cards, section intros for 3D reveal
    qsa('.dept-panel, .port-card, .section-intro, .contact-inner > *').forEach((el, i) => {
        if (!el.classList.contains('reveal-3d')) {
            el.classList.add('reveal-3d');
            el.dataset.delay = Math.min(i + 1, 5);
        }
    });

    // Re-run observer for newly tagged elements
    const autoRevealObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in-view-3d');
                autoRevealObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.10, rootMargin: '0px 0px -30px 0px' });

    qsa('.reveal-3d:not(.in-view-3d)').forEach(el => autoRevealObs.observe(el));

})();
