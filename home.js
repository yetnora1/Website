/**
 * home.js — Cinematic Scroll Engine v1.0
 *
 * Features:
 *   1. IntersectionObserver for reveal-block / reveal-panel / reveal-card
 *   2. Staggered card delays for portfolio grid
 *   3. Parallax on department hero media (rAF-driven, lightweight)
 *   4. Active nav anchor tracking per section
 *   5. Circular-nav fade-out when hero scrolls out of view
 */

(function () {
    'use strict';

    /* ── Helpers ─────────────────────────────────────────────── */
    const qs  = (s, ctx = document) => ctx.querySelector(s);
    const qsa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

    /* ══════════════════════════════════════════════════════════
       1. REVEAL ANIMATIONS — IntersectionObserver
       ══════════════════════════════════════════════════════════ */
    const revealOpts = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

    // Stagger portfolio cards
    qsa('.reveal-card').forEach((card, i) => {
        card.style.transitionDelay = `${i * 80}ms`;
    });

    // Stagger dept panels slightly
    qsa('.reveal-panel').forEach((panel, i) => {
        panel.style.transitionDelay = `${i * 60}ms`;
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                revealObserver.unobserve(entry.target); // animate once
            }
        });
    }, revealOpts);

    qsa('.reveal-block, .reveal-panel, .reveal-card').forEach(el => {
        revealObserver.observe(el);
    });

    /* ══════════════════════════════════════════════════════════
       2. PARALLAX — DISABLED for static fullscreen images
       ══════════════════════════════════════════════════════════ */
    // Parallax effects removed - images are now static fullscreen

    /* ── Video playback manager (hero/dept/portfolio/portal media) ─────── */
    const managedVideos = qsa('.hero-media-video, .dept-video, .port-card-video, .portal-bg-item video');
    if (managedVideos.length) {
        const playVideo = (video) => {
            const maybePromise = video.play();
            if (maybePromise && typeof maybePromise.catch === 'function') {
                maybePromise.catch(() => {});
            }
        };

        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const video = entry.target;
                if (entry.isIntersecting && entry.intersectionRatio > 0.28) {
                    playVideo(video);
                    return;
                }
                video.pause();
            });
        }, { threshold: [0, 0.28, 0.6] });

        managedVideos.forEach(video => {
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            videoObserver.observe(video);
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                managedVideos.forEach(video => video.pause());
                return;
            }
            managedVideos.forEach(video => {
                const rect = video.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < window.innerHeight) {
                    playVideo(video);
                }
            });
        });
    }

    /* ══════════════════════════════════════════════════════════
       3. ACTIVE NAV TRACKING
       ══════════════════════════════════════════════════════════ */
    const sections    = qsa('section[id]');
    const navAnchors  = qsa('.nav-anchor');

    const sectionObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navAnchors.forEach(a => {
                    a.classList.toggle('active', a.dataset.section === id);
                });
            }
        });
    }, { threshold: 0.35 });

    sections.forEach(s => sectionObs.observe(s));

    /* Smooth scroll for nav anchor clicks
       Global nav.js owns cinematic section wipe if available. */
    if (!window.__bsdRunSectionTransition) {
        navAnchors.forEach(anchor => {
            anchor.addEventListener('click', e => {
                const target = qs(`#${anchor.dataset.section}`);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    /* ══════════════════════════════════════════════════════════
       4. FLOATING CARDS INTERACTION MANAGER
       ══════════════════════════════════════════════════════════ */
    const cards = qsa('.department-card');
    const bgItems = qsa('.portal-bg-item');

    if (cards.length) {
        let activeIndex = 0;

        const switchPortalBG = (index) => {
            if (index === activeIndex) return;
            bgItems.forEach((item, i) => {
                item.classList.toggle('active', i === index);
            });
            activeIndex = index;
        };

        cards.forEach((card, index) => {
            // Hover logic for background
            card.addEventListener('mouseenter', () => {
                switchPortalBG(index);
            });

            // Cinematic 3D Tilt per card
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                
                const inner = card.querySelector('.card-inner');
                if (inner) {
                    inner.style.transform = `
                        rotateX(${y * -20}deg) 
                        rotateY(${x * 20}deg) 
                        translateY(-10px) 
                        translateZ(20px)
                    `;
                }
            });

            card.addEventListener('mouseleave', () => {
                const inner = card.querySelector('.card-inner');
                if (inner) inner.style.transform = '';
            });
        });

        // Initialize first background
        if (bgItems[0]) bgItems[0].classList.add('active');
    }

    /* ══════════════════════════════════════════════════════════
       5. 3D REVEAL & TILT ENGINE
       ══════════════════════════════════════════════════════════ */
    
    // 3D Scroll Reveal for Panels and Cards
    const revealTargets = qsa('.about-section-inline .reveal-panel, .about-section-inline .reveal-card, .portfolio-section .reveal-card');
    
    const reveal3DObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible-3d');
                // Optional: stop observing if you only want it once
                // reveal3DObs.unobserve(entry.target);
            } else {
                // Re-enable if you want it to "close" when scrolling away
                entry.target.classList.remove('is-visible-3d');
            }
        });
    }, { threshold: 0.15 });

    revealTargets.forEach(el => {
        el.classList.add('reveal-3d-init');
        reveal3DObs.observe(el);
    });

    /* Tilt interactions are now handled by bsd-3d.js */


    /* ══════════════════════════════════════════════════════════
       6. PORTFOLIO CARD HOVER — background-position parallax
       ══════════════════════════════════════════════════════════ */
    qsa('.port-card').forEach(card => {
        const media = qs('.port-card-video, .port-card-image-fallback', card);
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const xPct = ((e.clientX - rect.left) / rect.width  - 0.5) * 12;
            const yPct = ((e.clientY - rect.top)  / rect.height - 0.5) * 8;
            if (!media) {
                card.style.backgroundPosition = `calc(50% + ${xPct}px) calc(50% + ${yPct}px)`;
                return;
            }
            media.style.transform = `translate3d(${-xPct * 0.55}px, ${-yPct * 0.45}px, 0) scale(1.1)`;
        });
        card.addEventListener('mouseleave', () => {
            if (media) {
                media.style.transform = '';
                return;
            }
            card.style.backgroundPosition = 'center';
        });
    });

    /* ══════════════════════════════════════════════════════════
       7. CONTACT FORM — modern inline validation UX
       ══════════════════════════════════════════════════════════ */
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const successMsg = document.getElementById('success-msg');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (submitBtn) {
                submitBtn.classList.add('loading');
                submitBtn.style.pointerEvents = 'none';
            }
            
            setTimeout(() => {
                if (submitBtn) {
                    submitBtn.classList.remove('loading');
                    submitBtn.style.display = 'none';
                }
                
                if (successMsg) {
                    successMsg.classList.remove('hidden');
                }
                
                form.reset();
            }, 1500);
        });
    }

    /* ══════════════════════════════════════════════════════════
       7. SYSTEM OUTPUT 3D WORLD — DISABLED for static images
       ══════════════════════════════════════════════════════════ */
    // 3D background world generation removed - using static fullscreen images

})();
