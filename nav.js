/**
 * nav.js — Global Navigation Controller
 * Handles: sticky scroll, mobile hamburger, cinematic transitions, theme toggle
 */

function initGlobalNav() {
    if (window.__bsdNavInitDone) return;
    window.__bsdNavInitDone = true;

    // ─── Element Refs ───────────────────────────────────────────────────────────
    const nav        = document.querySelector('.main-nav');
    const hamburger  = document.getElementById('hamburger') || document.querySelector('.hamburger');
    const navLinks   = document.querySelector('.nav-links');
    const themeBtn   = document.getElementById('theme-toggle') || document.querySelector('.theme-toggle');
    const body       = document.body;
    const root       = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ENTER_MS   = prefersReducedMotion ? 80 : 980;
    const EXIT_MS    = prefersReducedMotion ? 80 : 760;

    /* ─── Cinematic Text Helpers ─────────────────────────────────────────────── */
    const groupSelector = [
        'section', 'main', '.hero-content', '.section-intro', '.dept-content',
        '.slide-info', '.contact-content', '.contact-left', '.contact-right',
        '.filter-bar', '.project-card', '.port-card-body', '.dg-slide-info', '.main-nav'
    ].join(', ');

    const textSelector = [
        'h1', 'h2', 'h3', 'h4', 'p', '.section-tag', '.section-sub', '.dept-tag-pill',
        '.metric-val', '.metric-label', '.slide-counter', '.dept-tag', '.dg-counter',
        '.dg-badge', '.dg-spec-label', '.dg-spec-val', '.contact-label', '.contact-val',
        '.nav-links a', '.explore-btn', '.action-btn', '.view-link', '.filter-btn',
        '.dept-cta', '.full-portfolio-btn', '.form-submit-btn', '.port-link'
    ].join(', ');

    function shouldSkipTextNode(node) {
        if (!node) return true;
        if (node.closest('.hamburger')) return true;
        if (node.classList.contains('glow-wrap') || node.classList.contains('orb-ring')) return true;
        return node.textContent.trim().length === 0;
    }

    function decorateCinematicText(scope = document) {
        const groups = [];
        if (scope instanceof Element && scope.matches(groupSelector)) groups.push(scope);
        groups.push(...scope.querySelectorAll(groupSelector));

        groups.forEach(group => {
            let order = 0;
            group.querySelectorAll(textSelector).forEach(node => {
                if (shouldSkipTextNode(node)) return;
                node.classList.add('cine-text');
                node.style.setProperty('--cine-order', String(order % 14));
                order += 1;
            });
        });

        scope.querySelectorAll('.explore-btn, .view-link, .port-link').forEach(btn => {
            btn.classList.add('cine-hover-wipe');
        });
    }

    function triggerTextWave(scope = document) {
        decorateCinematicText(scope);
        const texts = Array.from(scope.querySelectorAll('.cine-text'));
        if (!texts.length) return;
        texts.forEach(el => el.classList.remove('cine-wave'));
        requestAnimationFrame(() => {
            texts.forEach(el => el.classList.add('cine-wave'));
        });
        window.setTimeout(() => {
            texts.forEach(el => el.classList.remove('cine-wave'));
        }, 1250);
    }

    window.__bsdTriggerTextWave = triggerTextWave;

    /* ─── 1. Cinematic Overlay Engine ────────────────────────────────────────── */
    const pt = document.createElement('div');
    pt.id = 'page-transition';
    pt.className = 'idle';
    pt.innerHTML = `
        <div class="pt-layer pt-base"></div>
        <div class="pt-layer pt-glow"></div>
        <div class="pt-grain"></div>
    `;
    body.appendChild(pt);

    const ptStyle = document.createElement('style');
    ptStyle.textContent = `
        #page-transition {
            position: fixed;
            inset: 0;
            z-index: 9999;
            pointer-events: none;
            visibility: hidden;
            opacity: 0;
            overflow: hidden;
        }
        #page-transition.run {
            visibility: visible;
            opacity: 1;
            pointer-events: none;
        }
        #page-transition.idle {
            visibility: hidden;
            opacity: 0;
            pointer-events: none;
        }
        #page-transition.phase-exit {
            pointer-events: auto;
        }
        #page-transition .pt-layer,
        #page-transition .pt-grain {
            position: absolute;
            inset: -2px;
            transform: translate3d(0, 0, 0);
            will-change: transform, opacity;
        }
        #page-transition .pt-base {
            background:
                radial-gradient(circle at 25% 30%, rgba(0, 176, 255, 0.22) 0%, transparent 48%),
                linear-gradient(132deg, #00050a 0%, #031223 52%, #063764 100%);
        }
        #page-transition .pt-glow {
            background: linear-gradient(90deg, transparent 0%, rgba(0, 176, 255, 0.28) 48%, transparent 100%);
            mix-blend-mode: screen;
            opacity: 0.55;
            filter: blur(1px);
        }
        #page-transition .pt-grain {
            background-image: radial-gradient(rgba(255, 255, 255, 0.09) 0.5px, transparent 0.5px);
            background-size: 3px 3px;
            opacity: 0.08;
            animation: ptGrainShift 1.2s linear infinite;
        }
        @keyframes ptGrainShift {
            from { transform: translate(0, 0); }
            to   { transform: translate(2px, -2px); }
        }

        #page-transition.phase-enter.dir-lr .pt-layer,
        #page-transition.phase-enter.dir-lr .pt-grain { animation: ptEnterLR 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        #page-transition.phase-enter.dir-rl .pt-layer,
        #page-transition.phase-enter.dir-rl .pt-grain { animation: ptEnterRL 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        #page-transition.phase-enter.dir-tb .pt-layer,
        #page-transition.phase-enter.dir-tb .pt-grain { animation: ptEnterTB 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }

        #page-transition.phase-exit.dir-lr .pt-layer,
        #page-transition.phase-exit.dir-lr .pt-grain { animation: ptExitLR 760ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }
        #page-transition.phase-exit.dir-rl .pt-layer,
        #page-transition.phase-exit.dir-rl .pt-grain { animation: ptExitRL 760ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }
        #page-transition.phase-exit.dir-tb .pt-layer,
        #page-transition.phase-exit.dir-tb .pt-grain { animation: ptExitTB 760ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }

        @keyframes ptEnterLR { from { transform: translateX(0); } to { transform: translateX(105%); } }
        @keyframes ptEnterRL { from { transform: translateX(0); } to { transform: translateX(-105%); } }
        @keyframes ptEnterTB { from { transform: translateY(0); } to { transform: translateY(105%); } }

        @keyframes ptExitLR { from { transform: translateX(-105%); } to { transform: translateX(0); } }
        @keyframes ptExitRL { from { transform: translateX(105%); } to { transform: translateX(0); } }
        @keyframes ptExitTB { from { transform: translateY(-105%); } to { transform: translateY(0); } }
    `;
    document.head.appendChild(ptStyle);
    // Failsafe: never let the transition layer block navigation.
    window.setTimeout(() => pt.classList.add('idle'), 2200);

    const directions = ['dir-lr', 'dir-rl', 'dir-tb'];

    function applyDirection(direction) {
        pt.classList.remove(...directions);
        pt.classList.add(direction || 'dir-rl');
    }

    function oppositeDirection(direction) {
        if (direction === 'dir-lr') return 'dir-rl';
        if (direction === 'dir-rl') return 'dir-lr';
        return 'dir-tb';
    }

    function runOverlay(phase, direction, onDone) {
        if (prefersReducedMotion) {
            if (typeof onDone === 'function') onDone();
            return;
        }
        applyDirection(direction);
        pt.classList.remove('idle', 'phase-enter', 'phase-exit', 'run');
        void pt.offsetWidth;
        pt.classList.add('run', phase === 'enter' ? 'phase-enter' : 'phase-exit');
        const duration = phase === 'enter' ? ENTER_MS : EXIT_MS;
        window.setTimeout(() => {
            if (phase === 'enter') pt.classList.add('idle');
            if (typeof onDone === 'function') onDone();
        }, duration);
    }

    function runSectionTransition(target, direction = 'dir-tb') {
        if (!target) return;

        const scrollToTarget = () => {
            const offset = nav ? nav.offsetHeight : 0;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        };

        body.classList.remove('page-cinematic-ready');
        body.classList.add('page-cinematic-enter');

        if (prefersReducedMotion) {
            scrollToTarget();
            body.classList.remove('page-cinematic-enter');
            body.classList.add('page-cinematic-ready');
            triggerTextWave(target);
            return;
        }

        runOverlay('exit', direction, () => {
            scrollToTarget();
            window.setTimeout(() => {
                runOverlay('enter', oppositeDirection(direction), () => {
                    body.classList.remove('page-cinematic-enter');
                    body.classList.add('page-cinematic-ready');
                    triggerTextWave(target);
                });
            }, 130);
        });
    }

    window.__bsdRunSectionTransition = runSectionTransition;

    function pickDirectionForLink(link, pathname) {
        const href = (link.getAttribute('href') || '').toLowerCase();
        
        // Return thematic style name instead of just direction if it's a department
        if (href.includes('arch.html')) return 'arch-style';
        if (href.includes('civil.html')) return 'civil-style';
        if (href.includes('it.html')) return 'it-style';
        if (href.includes('sanitary.html')) return 'sanitary-style';

        if (link.classList.contains('explore-btn') || link.classList.contains('dept-cta')) return 'dir-tb';
        if (/portfolio/.test(pathname) || /portfolio/.test(href)) return 'dir-rl';
        if (/contact/.test(pathname) || /contact/.test(href)) return 'dir-lr';
        return 'dir-rl';
    }

    /* ─── 8. Thematic Wipe Engine ─────────────────────────────────────────── */
    const dw = document.createElement('div');
    dw.id = 'dept-wipe';
    dw.innerHTML = `
        <div class="wipe-layer wipe-arch">
            <div class="blueprint-panel"></div><div class="blueprint-panel"></div>
            <div class="blueprint-panel"></div><div class="blueprint-panel"></div>
        </div>
        <div class="wipe-layer wipe-civil">
            <div class="civil-beam"></div><div class="civil-beam"></div>
            <div class="civil-beam"></div><div class="civil-beam"></div>
        </div>
        <div class="wipe-layer wipe-it">
            ${Array.from({length: 12}).map(() => `<div class="it-circuit" style="--rot:${Math.random()*360}deg; --del:${Math.random()*0.5}s"></div>`).join('')}
        </div>
        <div class="wipe-layer wipe-sanitary"></div>
        <div class="dept-loader">Initializing Interface...</div>
    `;
    body.appendChild(dw);

    function runThematicWipe(style, onDone) {
        if (prefersReducedMotion) { onDone(); return; }
        
        dw.classList.remove('arch-style', 'civil-style', 'it-style', 'sanitary-style', 'run');
        void dw.offsetWidth;
        dw.classList.add(style, 'run');

        // Capture middle point for timing (approx 800ms)
        setTimeout(() => {
            if (typeof onDone === 'function') onDone();
        }, 850);

        // Cleanup
        setTimeout(() => {
            dw.classList.remove('run');
        }, 1800);
    }


    function isModifiedClick(e) {
        return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    }

    body.classList.add('page-cinematic-enter');
    decorateCinematicText(document);

    const onEntryReady = () => {
        body.classList.remove('page-cinematic-enter');
        body.classList.add('page-cinematic-ready');
        triggerTextWave(document);
    };

    const startEntry = () => {
        if (prefersReducedMotion) {
            onEntryReady();
            return;
        }
        runOverlay('enter', 'dir-lr', onEntryReady);
    };

    window.setTimeout(startEntry, document.readyState === 'complete' ? 60 : 140);

    // ─── 2. Sticky header: shrink on scroll ─────────────────────────────────────
    if (nav) {
        window.addEventListener('scroll', () => {
            nav.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    // ─── 3. Mobile hamburger toggle ──────────────────────────────────────────────
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when any nav link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // ─── 4. Smooth scroll for in-page anchor links with section wipe ─────────────
    document.querySelectorAll('.nav-links a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                runSectionTransition(target, 'dir-tb');
            }
        });
    });

    // ─── 5. Intercept outbound links for cinematic page wipe ────────────────────
    document.querySelectorAll('a[href]').forEach(link => {
        link.addEventListener('click', e => {
            if (e.defaultPrevented || isModifiedClick(e)) return;

            const href = link.getAttribute('href') || '';
            const isEmpty = href === '';
            const isAnchor = href.startsWith('#');
            const isSpecial = /^(mailto:|tel:|javascript:)/i.test(href);
            const hasTarget = link.getAttribute('target');
            const isExternalTarget = hasTarget && hasTarget !== '_self';
            if (isEmpty || isAnchor || isSpecial || isExternalTarget || link.hasAttribute('download')) return;

            let url;
            try {
                url = new URL(href, window.location.href);
            } catch (_) {
                return;
            }
            if (url.origin !== window.location.origin) return;

            const isSamePageHash = (
                url.pathname === window.location.pathname &&
                url.search === window.location.search &&
                !!url.hash
            );
            if (isSamePageHash) return;

            e.preventDefault();
            body.classList.remove('page-cinematic-ready');
            body.classList.add('page-cinematic-enter');

            if (prefersReducedMotion) {
                window.location.href = url.href;
                return;
            }

            const styleOrDir = pickDirectionForLink(link, url.pathname.toLowerCase());
            
            if (styleOrDir.includes('-style')) {
                runThematicWipe(styleOrDir, () => {
                    window.location.href = url.href;
                });
            } else {
                runOverlay('exit', styleOrDir, () => {
                    window.location.href = url.href;
                });
            }

        });
    });

    // ─── 6. Day / Night Mode Toggle ──────────────────────────────────────────────
    if (themeBtn) {
        const getSavedTheme = () => {
            try {
                return localStorage.getItem('bsd-theme');
            } catch (_) {
                return null;
            }
        };
        const saveTheme = (value) => {
            try {
                localStorage.setItem('bsd-theme', value);
            } catch (_) {
                // Ignore storage errors (private mode / blocked storage).
            }
        };

        // Restore preference on load
        const saved = getSavedTheme();
        const svgMoon = `<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path></svg>`;
        const svgSun = `<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;

        const applyTheme = (isDark) => {
            root.setAttribute('data-theme', isDark ? 'dark' : 'light');
            root.classList.toggle('dark', isDark);
            root.classList.toggle('light', !isDark);
            body.classList.toggle('dark', isDark);
            body.classList.toggle('light', !isDark);
            themeBtn.innerHTML = isDark ? svgSun : svgMoon;
            themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        };

        applyTheme(saved !== 'light');

        themeBtn.addEventListener('click', () => {
            const isDark = !root.classList.contains('dark');
            applyTheme(isDark);
            saveTheme(isDark ? 'dark' : 'light');
        });
    }

    // ─── 7. AI Search Toggle Integration ────────────────────────────────────────
    const navActions = document.querySelector('.nav-actions');
    if (navActions) {
        const searchBtn = document.createElement('button');
        searchBtn.className = 'theme-toggle ai-search-trigger';
        const svgSearch = `<svg class="icon-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;
        searchBtn.innerHTML = svgSearch;
        searchBtn.style.marginRight = '8px';
        searchBtn.setAttribute('aria-label', 'Open AI Search');
        navActions.insertBefore(searchBtn, themeBtn);
        
        searchBtn.addEventListener('click', () => {
            if (window.__bsdAI) window.__bsdAI.openSearch();
        });
    }


    // ─── 7. Magnetic button micro-interactions ──────────────────────────────────
    document.querySelectorAll('.explore-btn, .action-btn, .filter-btn, .view-link').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width  / 2) * 0.25;
            const y = (e.clientY - r.top  - r.height / 2) * 0.25;
            btn.style.transform = `translate(${x}px,${y}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    // Observe dynamic content (deep gallery, slide swaps) and auto-attach text FX.
    const dynamicObserver = new MutationObserver(mutations => {
        let hasAdded = false;
        mutations.forEach(m => {
            if (m.type === 'childList' && m.addedNodes.length > 0) hasAdded = true;
        });
        if (!hasAdded) return;
        requestAnimationFrame(() => decorateCinematicText(document));
    });
    dynamicObserver.observe(body, { childList: true, subtree: true });

}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalNav, { once: true });
} else {
    initGlobalNav();
}
