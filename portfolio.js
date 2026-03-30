/* ══════════════════════════════════════════════════════════════
   PORTFOLIO ENGINE v2 — Interaction, Filter, Modal, Canvas
   ══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    /* ─── Project Registry ──────────────────────────────────── */
    const PROJECTS = [
        {
            id: 0, dept: 'arch', deptName: 'Architecture',
            title: 'The Zenith Spire',
            desc: 'The Zenith Spire is a 285-meter luxury residential tower redefining sustainable high-rise living. Electrochromic smart glass tints dynamically based on solar radiation, while 8 horizontal sky gardens act as vertical lungs for residents. Parametric concrete forms interweave nature with precision engineering.',
            media: 'arch_zenith.png',
            type: 'image',
            specs: { loc: 'Dubai, UAE', scale: '145,000 m²', complex: 'Tier 1 Sustainable' }
        },
        {
            id: 1, dept: 'civil', deptName: 'Civil Engineering',
            title: 'Aurora Overpass',
            desc: 'Spanning 3.2km across the Aurora Estuary, this cable-stay bridge uses carbon-fiber composite decking and fiber-optic embedded stay cables that glow with real-time atmospheric data — wind speeds and traffic density visualized as light.',
            media: 'civil_bridge_aurora.png',
            type: 'image',
            specs: { loc: 'Reykjavík, IS', scale: '3.2km Span', complex: 'Smart Infrastructure' }
        },
        {
            id: 2, dept: 'it', deptName: 'IT Solutions',
            title: 'Quantum Datacenter',
            desc: 'A 48,000 sq ft hyperscale compute campus featuring non-conductive immersion cooling at 100kW+ rack density. Powered by a dedicated 12MW solar farm, its neural network optimizer achieves PUE 1.06 — the most efficient facility in the region.',
            media: 'cyber-security-monitoring-room-with-high-tech-equipment_482257-121606.jpg',
            type: 'image',
            specs: { loc: 'Luleå, SE', scale: '12MW Load', complex: 'Hyperscale AI' }
        },
        {
            id: 3, dept: 'arch', deptName: 'Architecture',
            title: 'Luminous Pavilion',
            desc: 'Built for the Tech Expo, this adaptive pavilion features 2,100 kinetic metal panels that open to capture sunlight and close against heavy rain. Smart glass partitions reconfigure space dynamically, making the building itself a responsive performer.',
            media: 'contemporary-islamic-architecture-with-clean-lines-minimalist-aesthetic_230068-14409.jpg',
            type: 'image',
            specs: { loc: 'Doha, QA', scale: '4,200 m²', complex: 'Kinetic Facade' }
        },
        {
            id: 4, dept: 'san', deptName: 'Sanitary Engineering',
            title: 'Nexus Purification',
            desc: 'A central node in the smart city sanitary grid, the Nexus Hub processes waste water through a 7-stage molecular scrubbing system achieving 99.98% purity — exceeding WHO Tier-3+ standards. The modular architecture allows rapid expansion as urban populations grow.',
            media: 'sanitary_nexus.png',
            type: 'image',
            specs: { loc: 'Singapore, SG', scale: '8.4M LPD', complex: 'Molecular Scrubbing' }
        },
        {
            id: 5, dept: 'arch', deptName: 'Architecture',
            title: 'Neon Metropolis',
            desc: 'A 24-building smart city development interconnected via sky bridges and a central Cyber-Brain neural grid. Every structure optimizes energy distribution, traffic flow, and air quality in real time, making Neon Metropolis the definitive expression of the Living City concept.',
            media: 'contemporary-triangle-shape-design-modern-architecture-building-exterior_146508-379.jpg',
            type: 'image',
            specs: { loc: 'Tokyo, JP', scale: '2.4km² Area', complex: 'Neural Grid Integrated' }
        },
        {
            id: 6, dept: 'civil', deptName: 'Civil Engineering',
            title: 'Axelborough Core',
            desc: 'A surgical feat of structural engineering: 12 historic cast-iron facades were reinforced while a 4-level subterranean logistics hub was excavated beneath them. Modern HVAC and fiber-optic backbones were invisibly integrated into 19th-century shells.',
            media: 'civil_heritage_axel.png',
            type: 'image',
            specs: { loc: 'Copenhagen, DK', scale: 'Mixed-use Hub', complex: 'Heritage Structural' }
        },
        {
            id: 7, dept: 'it', deptName: 'IT Solutions',
            title: 'Cyber-Shield',
            desc: 'A national-scale digital defense deployment. A distributed sentinel network uses ML to detect micro-anomalies in industrial control systems, with three hardened Security Operations Centers capable of surviving electromagnetic pulse events.',
            media: 'cyber-defense-team-working-governmental-security-operations-center_482257-121495.jpg',
            type: 'image',
            specs: { loc: 'Classified', scale: 'National Grid', complex: 'Hardened Infrastructure' }
        },
        {
            id: 8, dept: 'san', deptName: 'Sanitary Engineering',
            title: 'Smart Aqua-Nodes',
            desc: '1,200 intelligent sensors deployed across the metropolitan water grid, each monitoring 42 chemical parameters in real-time via a blockchain-verified quality ledger. Immediate pipe segment isolation reduces contamination response time by 94% and annual water waste by 34%.',
            media: 'bathroom-sink-faucet-no-humans-mirror-reflection-tiles-indoors_943272-600.jpg',
            type: 'image',
            specs: { loc: 'Austin, US', scale: '1,200 Nodes', complex: 'Real-time Analytics' }
        },
        {
            id: 9, dept: 'arch', deptName: 'Architecture',
            title: 'The Geometric Void',
            desc: 'A brutalist concrete museum that uses light as its primary building material. Massive skylights track the solar path, casting shifting geometric shadows that act as a living sundial through the galleries. Post-tensioned cantilevered slabs span 35 meters without interior columns.',
            media: 'arch_void.png',
            type: 'image',
            specs: { loc: 'Berlin, DE', scale: '12,500 m²', complex: 'Post-Tensioned' }
        }
    ];

    /* ─── DOM Refs ──────────────────────────────────────────── */
    const grid      = document.getElementById('port-grid');
    const items     = Array.from(document.querySelectorAll('.pg-item'));
    const pills     = Array.from(document.querySelectorAll('.fd-pill'));
    const countEl   = document.getElementById('project-count');
    const modal     = document.getElementById('port-modal');
    const backdrop  = document.getElementById('pm-backdrop');
    const closeBtn  = document.getElementById('pm-close');
    const prevBtn   = document.getElementById('pm-prev');
    const nextBtn   = document.getElementById('pm-next');

    let currentIndex = 0;
    let visibleIds   = PROJECTS.map(p => p.id);

    /* ─── 1. Filter System ──────────────────────────────────── */
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            const filter = pill.dataset.filter;
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            applyFilter(filter);
        });
    });

    function applyFilter(filter) {
        visibleIds = filter === 'all'
            ? PROJECTS.map(p => p.id)
            : PROJECTS.filter(p => p.dept === filter).map(p => p.id);

        if (countEl) countEl.textContent = visibleIds.length;

        items.forEach(item => {
            const id = parseInt(item.dataset.id, 10);
            const show = visibleIds.includes(id);

            if (!show) {
                item.classList.add('transitioning-out');
                setTimeout(() => {
                    item.classList.add('hidden-out');
                    item.classList.remove('transitioning-out');
                }, 320);
            } else {
                item.classList.remove('hidden-out', 'transitioning-out');
                setTimeout(() => item.classList.add('in-view'), 10);
            }
        });
    }

    /* ─── 2. Scroll Reveal ──────────────────────────────────── */
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                revealObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05, rootMargin: '0px 0px 60px 0px' });

    requestAnimationFrame(() => {
        const vh = window.innerHeight;
        let stagger = 0;
        items.forEach(item => {
            const r = item.getBoundingClientRect();
            if (r.top < vh + 120) {
                setTimeout(() => item.classList.add('in-view'), stagger);
                stagger += 70;
                revealObs.unobserve(item);
            } else {
                revealObs.observe(item);
            }
        });
    });

    /* ─── 3. Card 3D Parallax ───────────────────────────────── */
    items.forEach(item => {
        const card = item.querySelector('.pg-card');
        if (!card) return;

        item.addEventListener('mousemove', e => {
            const r = item.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width  - 0.5;
            const y = (e.clientY - r.top)  / r.height - 0.5;
            card.style.transform = `translateY(-10px) scale(1.015) rotateX(${y * -8}deg) rotateY(${x * 8}deg)`;
        });
        item.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });

        /* Open modal on card/button click */
        card.addEventListener('click', () => {
            const id = parseInt(item.dataset.id, 10);
            openModal(id);
        });
    });

    /* ─── 4. Modal System ───────────────────────────────────── */
    function openModal(id) {
        const proj = PROJECTS[id];
        if (!proj) return;
        currentIndex = id;
        renderModal(proj);
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function renderModal(proj) {
        const mediaEl   = document.getElementById('pm-media-inner');
        const fxEl      = document.getElementById('pm-dept-fx');
        const badgeEl   = document.getElementById('pm-dept-badge');
        const titleEl   = document.getElementById('pm-title');
        const descEl    = document.getElementById('pm-desc');
        const locEl     = document.getElementById('pm-loc');
        const scaleEl   = document.getElementById('pm-scale');
        const complexEl = document.getElementById('pm-complex');
        const curEl     = document.getElementById('pm-cur');
        const totEl     = document.getElementById('pm-tot');

        /* Fade out, swap, fade in */
        if (mediaEl) mediaEl.style.opacity = '0';
        setTimeout(() => {
            /* Media */
            if (mediaEl) {
                if (proj.type === 'video') {
                    mediaEl.innerHTML = `<video src="${proj.media}" autoplay muted loop playsinline></video>`;
                } else {
                    mediaEl.innerHTML = `<img src="${proj.media}" alt="${proj.title}">`;
                }
                mediaEl.style.opacity = '1';
            }
            /* FX class */
            if (fxEl) {
                fxEl.className = 'pm-dept-fx';
                fxEl.classList.add(`fx-${proj.dept}`);
            }
            /* Badge */
            if (badgeEl) {
                badgeEl.textContent = proj.deptName;
                badgeEl.className = `pm-dept-badge ${proj.dept}`;
            }
            /* Text */
            if (titleEl)   titleEl.textContent  = proj.title;
            if (descEl)    descEl.textContent   = proj.desc;
            if (locEl)     locEl.textContent    = proj.specs.loc;
            if (scaleEl)   scaleEl.textContent  = proj.specs.scale;
            if (complexEl) complexEl.textContent = proj.specs.complex;
            /* Counter */
            const vis = visibleIds.length ? visibleIds : PROJECTS.map(p => p.id);
            const pos = vis.indexOf(proj.id) + 1;
            if (curEl) curEl.textContent = String(pos).padStart(2, '0');
            if (totEl) totEl.textContent = String(vis.length).padStart(2, '0');
        }, 280);
    }

    function navigateModal(dir) {
        const pool = visibleIds.length ? visibleIds : PROJECTS.map(p => p.id);
        const pos  = pool.indexOf(currentIndex);
        const next = (pos + dir + pool.length) % pool.length;
        currentIndex = pool[next];
        renderModal(PROJECTS[currentIndex]);
    }

    if (closeBtn)  closeBtn.addEventListener('click', closeModal);
    if (backdrop)  backdrop.addEventListener('click', closeModal);
    if (nextBtn)   nextBtn.addEventListener('click', () => navigateModal(1));
    if (prevBtn)   prevBtn.addEventListener('click', () => navigateModal(-1));

    /* Keyboard navigation */
    document.addEventListener('keydown', e => {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape')        closeModal();
        if (e.key === 'ArrowRight')    navigateModal(1);
        if (e.key === 'ArrowLeft')     navigateModal(-1);
    });

    /* ─── 5. Canvas Background ──────────────────────────────── */
    const canvas = document.getElementById('port-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let W, H;

        const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
        window.addEventListener('resize', resize);
        resize();

        class Node {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.sz = 40 + Math.random() * 90;
                this.spd = .08 + Math.random() * .2;
                this.a = .015 + Math.random() * .055;
                this.t = Math.floor(Math.random() * 3);
            }
            draw() {
                ctx.strokeStyle = `rgba(0,229,255,${this.a})`;
                ctx.lineWidth = .8;
                ctx.beginPath();
                if (this.t === 0) ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
                else if (this.t === 1) ctx.rect(this.x - this.sz/2, this.y - this.sz/2, this.sz, this.sz * .65);
                else { ctx.moveTo(this.x, this.y); ctx.lineTo(this.x + this.sz, this.y + this.sz * .35); }
                ctx.stroke();
                this.y -= this.spd;
                if (this.y + this.sz < 0) this.reset();
            }
        }

        const nodes = Array.from({ length: 12 }, () => new Node());
        let gridOff = 0;

        const tick = () => {
            ctx.clearRect(0, 0, W, H);
            /* Grid */
            ctx.strokeStyle = 'rgba(0,229,255,.022)';
            ctx.lineWidth = 1;
            const gs = 64;
            for (let x = gridOff % gs; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
            for (let y = gridOff % gs; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
            gridOff += .12;
            nodes.forEach(n => n.draw());
            requestAnimationFrame(tick);
        };
        tick();
    }

    /* ─── 6. Hero Parallax on Scroll ───────────────────────── */
    const hero = document.getElementById('port-hero');
    window.addEventListener('scroll', () => {
        if (!hero) return;
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
            hero.style.transform = `translateY(${y * .3}px)`;
            hero.style.opacity   = 1 - y / (window.innerHeight * .9);
        }
    }, { passive: true });

    /* ─── 7. Filter dock sticky class ──────────────────────── */
    const dock = document.getElementById('filter-dock');
    if (dock) {
        const heroEl = document.getElementById('port-hero');
        const triggerObs = new IntersectionObserver(entries => {
            dock.classList.toggle('docked', !entries[0].isIntersecting);
        }, { threshold: 0 });
        if (heroEl) triggerObs.observe(heroEl);
    }

});
