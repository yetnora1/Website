/**
 * slideshow.js — Cinematic Fullscreen Gallery Engine v2.0
 * Features:
 *   - Directional depth-zoom transitions (forward / backward)
 *   - Cinematic intro on first load
 *   - Mouse parallax on active slide background
 *   - Mixed image/video slide support with active-only playback
 *   - Ambient particle canvas overlay
 *   - Scroll / swipe / keyboard / dot / arrow navigation
 *   - Bottom progress bar
 *   - Scroll hint auto-hides after first interaction
 */
document.addEventListener('DOMContentLoaded', () => {

    // Ensure every department slide has its own department video layer.
    const deptVideoConfig = {
        'dept-arch': {
            poster: 'media/optimized/arch-hero-poster.jpg',
            webm: 'media/optimized/arch-hero.webm',
            mp4: 'media/optimized/arch-hero.mp4'
        },
        'dept-civil': {
            poster: 'media/optimized/civil-hero-poster.jpg',
            webm: 'media/optimized/civil-hero.webm',
            mp4: 'media/optimized/civil-hero.mp4'
        },
        'dept-it': {
            poster: 'media/optimized/it-hero-poster.jpg',
            webm: 'media/optimized/it-hero.webm',
            mp4: 'media/optimized/it-hero.mp4'
        },
        'dept-sanitary': {
            poster: 'media/optimized/sanitary-hero-poster.jpg',
            webm: 'media/optimized/sanitary-hero.webm',
            mp4: 'media/optimized/sanitary-hero.mp4'
        }
    };

    const deptClass = Object.keys(deptVideoConfig).find(c => document.body.classList.contains(c));
    if (deptClass) {
        const cfg = deptVideoConfig[deptClass];
        document.querySelectorAll('.slideshow .slide').forEach(slide => {
            if (slide.classList.contains('no-video') || slide.querySelector('.slide-video')) return;
            const video = document.createElement('video');
            video.className = 'slide-video slide-media';
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.preload = 'metadata';
            video.setAttribute('poster', cfg.poster);
            video.innerHTML = `
                <source src="${cfg.webm}" type="video/webm">
                <source src="${cfg.mp4}" type="video/mp4">
            `;
            const overlay = slide.querySelector('.slide-overlay');
            if (overlay) {
                slide.insertBefore(video, overlay);
                return;
            }
            slide.appendChild(video);
        });
    }

    /* ── Slide collection ──────────────────────────────────────────── */
    const allSlides = Array.from(document.querySelectorAll('.slide'));
    if (allSlides.length === 0) return;

    // Visible slides (portfolio may hide some via filter)
    let slides = allSlides.filter(s => s.style.display !== 'none');
    let current = 0;
    let isAnimating = false;
    const ANIM_MS = 1120; // matched to cinematic wipe timing

    /* ── Ambient particle canvas ───────────────────────────────────── */
    const slideshow = document.querySelector('.slideshow');
    const pCanvas = document.createElement('canvas');
    pCanvas.id = 'slide-particles';
    slideshow.prepend(pCanvas);
    const pCtx = pCanvas.getContext('2d');
    let pW, pH;

    function resizeParticles() {
        pW = pCanvas.width  = window.innerWidth;
        pH = pCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeParticles);
    resizeParticles();

    // Lightweight light-streak particles
    const PARTICLE_COUNT = 60;
    const pArr = Array.from({ length: PARTICLE_COUNT }, () => createParticle());

    function createParticle() {
        return {
            x:     Math.random() * pW,
            y:     Math.random() * pH,
            vx:    (Math.random() - 0.5) * 0.4,
            vy:    -Math.random() * 0.6 - 0.1,
            len:   Math.random() * 60 + 20,
            alpha: Math.random() * 0.3 + 0.05,
            cyan:  Math.random() > 0.6,
        };
    }

    function animateParticles() {
        pCtx.clearRect(0, 0, pW, pH);
        pArr.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;

            // Reset on exit
            if (p.y + p.len < 0 || p.x < -10 || p.x > pW + 10) {
                pArr[i] = createParticle();
                pArr[i].y = pH + 10;
                return;
            }

            const color = p.cyan ? `rgba(0,229,255,${p.alpha})` : `rgba(255,255,255,${p.alpha})`;
            pCtx.strokeStyle = color;
            pCtx.lineWidth   = 0.8;
            pCtx.beginPath();
            pCtx.moveTo(p.x, p.y);
            pCtx.lineTo(p.x - p.vx * p.len, p.y - p.vy * p.len);
            pCtx.stroke();
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    /* ── Progress bar ──────────────────────────────────────────────── */
    const progressBar = document.createElement('div');
    progressBar.className = 'slide-progress';
    document.body.appendChild(progressBar);

    function updateProgress() {
        const pct = slides.length > 1 ? (current / (slides.length - 1)) * 100 : 100;
        progressBar.style.width = pct + '%';
    }

    /* ── Dots ──────────────────────────────────────────────────────── */
    const dotsWrap = document.querySelector('.slide-dots');

    function buildDots(visibleSlides) {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        visibleSlides.forEach((_, i) => {
            const d = document.createElement('div');
            d.className = 'dot' + (i === 0 ? ' active' : '');
            d.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(d);
        });
    }

    function updateDots() {
        if (!dotsWrap) return;
        Array.from(dotsWrap.querySelectorAll('.dot'))
             .forEach((d, i) => d.classList.toggle('active', i === current));
    }

    buildDots(slides);

    /* ── Media helpers (image + video slides) ─────────────────────── */
    function safePlay(video) {
        if (!video) return;
        const maybePromise = video.play();
        if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {});
        }
    }

    function syncVideoPlayback(resetHidden = false) {
        allSlides.forEach(slide => {
            const isVisibleSlide = slide.classList.contains('active') && slide.style.display !== 'none';
            slide.querySelectorAll('.slide-video').forEach(video => {
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                if (isVisibleSlide) {
                    safePlay(video);
                    return;
                }
                video.pause();
                if (resetHidden) {
                    try { video.currentTime = 0; } catch (_) {}
                }
            });
        });
    }

    /* ── Core transition ───────────────────────────────────────────── */
    function resetActiveParallax() {
        const active = slides[current];
        if (!active) return;
        active.querySelectorAll('.slide-bg, .slide-video').forEach(layer => {
            layer.style.transform = '';
        });
    }

    function goTo(next, forward = true) {
        if (isAnimating || next === current) return;
        isAnimating = true;
        resetActiveParallax();

        const prev = slides[current];
        const nextSlide = slides[next];

        // Direction-aware class names
        const enterClass = forward ? 'enter-forward'  : 'enter-backward';
        const leaveClass = forward ? 'leave-forward'  : 'leave-backward';

        prev.classList.add(leaveClass);
        nextSlide.classList.add('active', enterClass);
        syncVideoPlayback();

        current = next;
        updateDots();
        updateProgress();

        setTimeout(() => {
            prev.classList.remove('active', leaveClass);
            nextSlide.classList.remove(enterClass);
            syncVideoPlayback(true);
            resetActiveParallax();
            isAnimating = false;
            if (window.__bsdTriggerTextWave) window.__bsdTriggerTextWave(nextSlide);
        }, ANIM_MS);
    }

    function goNext() { goTo((current + 1) % slides.length, true);  }
    function goPrev() { goTo((current - 1 + slides.length) % slides.length, false); }

    /* ── Cinematic intro on first slide ────────────────────────────── */
    slides[0].classList.add('active');
    syncVideoPlayback();
    setTimeout(() => {
        slides[0].classList.add('cinematic-intro');
        setTimeout(() => slides[0].classList.remove('cinematic-intro'), 1500);
        if (window.__bsdTriggerTextWave) window.__bsdTriggerTextWave(slides[0]);
    }, 50);
    updateProgress();

    function playFilterWipe(reverse = false) {
        if (!slideshow) return;
        slideshow.classList.remove('filter-wipe', 'filter-wipe-rev');
        void slideshow.offsetWidth;
        slideshow.classList.add(reverse ? 'filter-wipe-rev' : 'filter-wipe');
        setTimeout(() => {
            slideshow.classList.remove('filter-wipe', 'filter-wipe-rev');
        }, 920);
    }

    /* ── Arrow buttons ─────────────────────────────────────────────── */
    const arrowPrev = document.getElementById('arrow-prev');
    const arrowNext = document.getElementById('arrow-next');
    if (arrowPrev) arrowPrev.addEventListener('click', goPrev);
    if (arrowNext) arrowNext.addEventListener('click', goNext);

    /* ── Keyboard ──────────────────────────────────────────────────── */
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') goNext();
        if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  goPrev();
    });

    /* ── Scroll wheel ──────────────────────────────────────────────── */
    let wheelLock = false;
    window.addEventListener('wheel', e => {
        if (wheelLock) return;
        wheelLock = true;
        e.deltaY > 0 ? goNext() : goPrev();
        setTimeout(() => { wheelLock = false; }, ANIM_MS + 150);
    }, { passive: true });

    /* ── Touch swipe ───────────────────────────────────────────────── */
    let tsY = null, tsX = null;
    window.addEventListener('touchstart', e => {
        tsY = e.touches[0].clientY;
        tsX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchend', e => {
        if (tsY === null) return;
        const dy = tsY - e.changedTouches[0].clientY;
        const dx = tsX - e.changedTouches[0].clientX;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40) {
            dy > 0 ? goNext() : goPrev();
        }
        tsY = tsX = null;
    }, { passive: true });

    /* ── Layered mouse parallax on active slide ────────────────────── */
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let parallaxTicking = false;

    function applyLayeredParallax() {
        if (isAnimating) return;
        const activeSlide = slides[current];
        if (!activeSlide) return;

        const dx = (mouseX / window.innerWidth  - 0.5);
        const dy = (mouseY / window.innerHeight - 0.5);
        const bg    = activeSlide.querySelector('.slide-bg');
        const video = activeSlide.querySelector('.slide-video');

        if (bg) {
            bg.style.transform = `translate3d(${(-dx * 16).toFixed(2)}px, ${(-dy * 10).toFixed(2)}px, 0) scale(1.07)`;
        }
        if (video) {
            video.style.transform = `translate3d(${(-dx * 24).toFixed(2)}px, ${(-dy * 15).toFixed(2)}px, 0) scale(1.1)`;
        }
    }

    window.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (parallaxTicking) return;
        parallaxTicking = true;
        requestAnimationFrame(() => {
            applyLayeredParallax();
            parallaxTicking = false;
        });
    }, { passive: true });

    window.addEventListener('mouseleave', resetActiveParallax, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            allSlides.forEach(slide => {
                slide.querySelectorAll('.slide-video').forEach(video => video.pause());
            });
            resetActiveParallax();
            return;
        }
        syncVideoPlayback();
    });

    /* ── Scroll hint auto-hide ─────────────────────────────────────── */
    const hint = document.querySelector('.scroll-hint');
    if (hint) {
        const hideHint = () => { hint.style.opacity = '0'; };
        ['wheel','keydown','touchstart'].forEach(ev =>
            window.addEventListener(ev, hideHint, { once: true, passive: true })
        );
    }

    /* ── Portfolio filter integration ──────────────────────────────── */
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const f = btn.dataset.filter;
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                playFilterWipe(false);

                allSlides.forEach(s => {
                    s.classList.remove('active', 'enter-forward', 'enter-backward', 'leave-forward', 'leave-backward');
                    s.style.display = (f === 'all' || s.dataset.dept === f) ? '' : 'none';
                });

                slides  = allSlides.filter(s => s.style.display !== 'none');
                current = 0;
                isAnimating = false;

                if (slides.length) {
                    slides[0].classList.add('active');
                    // Cinematic entrance on filter switch
                    slides[0].classList.add('cinematic-intro');
                    setTimeout(() => slides[0].classList.remove('cinematic-intro'), 1500);
                    if (window.__bsdTriggerTextWave) window.__bsdTriggerTextWave(slides[0]);
                }

                buildDots(slides);
                updateProgress();
                syncVideoPlayback(true);
            });
        });
    }

}); // end DOMContentLoaded
