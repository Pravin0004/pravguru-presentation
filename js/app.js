/* ============================================ */
/* APP.JS — The Brain of PravGuru Presentation  */
/* ============================================ */

const App = (() => {

    let currentSlide = 1;
    const totalSlides = 18;
    let isTransitioning = false;
    let introDismissed = false;
    let slidePlayed = {};


    /* ============================================ */
    /* RESPONSIVE SCALING — ZOOM ONLY              */
    /* ============================================ */

    function scaleCanvas() {
        const canvas = document.getElementById('slideCanvas');
        if (!canvas) return;

        const scaleX = window.innerWidth / 1920;
        const scaleY = window.innerHeight / 1080;
        const scale = Math.min(scaleX, scaleY);

        canvas.style.zoom = scale;
    }


    /* ============================================ */
    /* INTRO OVERLAY                               */
    /* ============================================ */

    function runIntro() {
        const overlay = document.getElementById('introOverlay');
        if (!overlay) { introDismissed = true; return; }

        setTimeout(() => {
            overlay.classList.add('hidden');
            introDismissed = true;
            activateSlide(1);
        }, 3000);
    }


    /* ============================================ */
    /* NAVIGATION                                  */
    /* ============================================ */

    function goToSlide(num) {
        if (num < 1 || num > totalSlides || num === currentSlide) return;
        if (isTransitioning) return;
        if (!introDismissed) return;

        isTransitioning = true;

        const from = document.querySelector(`.slide[data-slide="${currentSlide}"]`);
        const to = document.querySelector(`.slide[data-slide="${num}"]`);

        if (!from || !to) {
            isTransitioning = false;
            return;
        }

        Transitions.run(from, to).then((success) => {
            if (success) {
                currentSlide = num;
                updateNavUI();
                playSlideAnimation(num);
            }
            isTransitioning = false;
        });
    }

    function nextSlide() {
        if (currentSlide < totalSlides) goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        if (currentSlide > 1) goToSlide(currentSlide - 1);
    }

    function activateSlide(num) {
        const slide = document.querySelector(`.slide[data-slide="${num}"]`);
        if (!slide) return;

        slide.style.visibility = 'visible';
        slide.style.opacity = '1';
        slide.style.pointerEvents = 'auto';
        slide.classList.add('active');

        currentSlide = num;
        updateNavUI();
        playSlideAnimation(num);
    }


    /* ============================================ */
    /* NAV UI UPDATES                              */
    /* ============================================ */

    function updateNavUI() {
        document.querySelectorAll('.nav-dot').forEach((dot) => {
            dot.classList.toggle('active', parseInt(dot.getAttribute('data-slide')) === currentSlide);
        });

        const counter = document.getElementById('currentSlide');
        if (counter) counter.textContent = String(currentSlide).padStart(2, '0');

        const prev = document.getElementById('arrowPrev');
        const next = document.getElementById('arrowNext');
        if (prev) prev.classList.toggle('hidden', currentSlide <= 1);
        if (next) next.classList.toggle('hidden', currentSlide >= totalSlides);

        const hint = document.getElementById('navHint');
        if (hint && currentSlide > 1) hint.classList.add('hidden');
    }


    /* ============================================ */
    /* BIND NAVIGATION EVENTS                      */
    /* ============================================ */

    function bindNavigation() {
        document.addEventListener('keydown', (e) => {
            const tag = document.activeElement.tagName.toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;

            switch (e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                case 'PageDown':
                    e.preventDefault();
                    nextSlide();
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                case 'PageUp':
                    e.preventDefault();
                    prevSlide();
                    break;
                case ' ':
                    e.preventDefault();
                    if (tag === 'button' || tag === 'a') return;
                    nextSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    goToSlide(1);
                    break;
                case 'End':
                    e.preventDefault();
                    goToSlide(totalSlides);
                    break;
            }
        });

        /* NO WHEEL LISTENER */

        document.querySelectorAll('.nav-dot').forEach((dot) => {
            dot.addEventListener('click', () => {
                goToSlide(parseInt(dot.getAttribute('data-slide')));
            });
        });

        const arrowPrev = document.getElementById('arrowPrev');
        const arrowNext = document.getElementById('arrowNext');
        if (arrowPrev) arrowPrev.addEventListener('click', prevSlide);
        if (arrowNext) arrowNext.addEventListener('click', nextSlide);

        const heroCta = document.getElementById('heroCta');
        if (heroCta) heroCta.addEventListener('click', () => goToSlide(2));
    }


    /* ============================================ */
    /* GSAP ENTRANCE TIMELINES                     */
    /* CSS sets opacity:0, GSAP animates TO 1      */
    /* No gsap.set() needed — CSS handles it        */
    /* ============================================ */

    function playSlideAnimation(num) {
        if (slidePlayed[num]) return;
        slidePlayed[num] = true;

        const slide = document.querySelector(`.slide[data-slide="${num}"]`);
        if (!slide) return;

        const animators = {
            1: animateHero,
            2: animateProblem,
            3: animatePain,
            4: animateVision,
            5: animateRoles,
            6: animateArchitecture,
            7: animateAdminShowcase,
            8: animateTeacherShowcase,
            9: animateStudent,
            10: animateTech,
            11: animateDifferentiator,
            12: animateProgress,
            13: animateRoadmap,
            14: animateImpact,
            15: animateScale,
            16: animateQuote,
            17: animateLoginTeaser,
            18: animateClosing
        };

        if (animators[num]) animators[num](slide);
    }


    /* ----- SLIDE 1: HERO ----- */
    function animateHero(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(slide.querySelector('.hero-logo-wrap'), { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'back.out(1.7)' })
          .to(slide.querySelector('.hero-title'), { opacity: 1, y: 0, duration: 0.8 }, '-=0.4')
          .to(slide.querySelector('.hero-tagline'), { opacity: 1, y: 0, letterSpacing: '0.25em', duration: 0.6 }, '-=0.4')
          .to(slide.querySelector('.hero-subtitle'), { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
          .to(slide.querySelector('.hero-cta'), { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, '-=0.2');
    }


    /* ----- SLIDE 2: PROBLEM ----- */
    function animateProblem(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const cards = slide.querySelectorAll('.chaos-card');
        const items = slide.querySelectorAll('.problem-item');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, x: 0, duration: 0.8 });

        cards.forEach((card, i) => {
            tl.fromTo(card,
                { x: (Math.random() - 0.5) * 800, y: (Math.random() - 0.5) * 600, rotation: (Math.random() - 0.5) * 90, opacity: 0, scale: 0.3 },
                { x: 0, y: 0, rotation: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.2)' },
                0.1 + i * 0.08
            );
        });

        items.forEach((item, i) => {
            tl.to(item, { opacity: 1, x: 0, duration: 0.6 }, 0.4 + i * 0.12);
        });
    }


    /* ----- SLIDE 3: PAIN BY NUMBERS ----- */
    function animatePain(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const cards = slide.querySelectorAll('.pain-stat-card');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.8 })
          .to(slide.querySelector('.pain-subtitle'), { opacity: 1, y: 0, duration: 0.6 }, '-=0.4');

        cards.forEach((card, i) => {
            tl.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.5)' }, 0.3 + i * 0.15);

            const numEl = card.querySelector('.pain-stat-number');
            if (numEl) {
                const target = parseInt(numEl.getAttribute('data-count')) || 0;
                const suffix = numEl.getAttribute('data-suffix') || '';
                setTimeout(() => Effects.animateCounter(numEl, target, suffix, 2000), (0.3 + i * 0.15) * 1000 + 400);
            }

            const bar = card.querySelector('.pain-stat-bar-fill');
            if (bar) {
                const fill = parseInt(bar.getAttribute('data-fill')) || 50;
                setTimeout(() => Effects.animateFillBar(bar, fill), (0.3 + i * 0.15) * 1000 + 600);
            }
        });
    }


    /* ----- SLIDE 4: VISION ----- */
    function animateVision(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const quoteText = slide.querySelector('#visionQuoteText');
        const pillars = slide.querySelectorAll('.pillar');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.5)' })
          .to(slide.querySelector('.vision-quote'), { opacity: 1, y: 0, scale: 1, duration: 0.8 }, '-=0.3');

        if (quoteText) {
            const words = quoteText.textContent.split(' ');
            quoteText.innerHTML = words.map(w => `<span class="vision-word" style="display:inline-block;filter:blur(8px);opacity:0;">${w}</span>`).join(' ');
            quoteText.querySelectorAll('.vision-word').forEach((w, i) => {
                tl.to(w, { filter: 'blur(0px)', opacity: 1, duration: 0.15 }, 0.8 + i * 0.04);
            });
        }

        pillars.forEach((p, i) => {
            tl.to(p, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.5)' }, 1.8 + i * 0.15);
        });
    }


    /* ----- SLIDE 5: ROLES ----- */
    function animateRoles(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const cards = slide.querySelectorAll('.role-card');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 })
          .to(slide.querySelector('.roles-subtitle'), { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        cards.forEach((card, i) => {
            tl.to(card, { opacity: 1, y: 0, scale: 1, rotationY: 0, duration: 0.8, ease: 'back.out(1.5)' }, 0.3 + i * 0.2);
        });
    }


    /* ----- SLIDE 6: ARCHITECTURE ----- */
    function animateArchitecture(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(slide.querySelector('.arch-title-block'), { opacity: 1, y: 0, duration: 0.8 })
          .to(slide.querySelector('.hub-center'), { opacity: 1, scale: 1, duration: 1, ease: 'elastic.out(1, 0.5)' }, '-=0.4');

        slide.querySelectorAll('.orbit-node-wrap').forEach((orb, i) => {
            tl.to(orb, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' }, 0.8 + i * 0.2);
        });

        slide.querySelectorAll('.data-packet').forEach((p, i) => {
            tl.to(p, { opacity: 1, scale: 1, duration: 0.4 }, 1.2 + i * 0.15);
        });
    }


    /* ----- SLIDE 7: ADMIN SHOWCASE ----- */
    function animateAdminShowcase(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(slide.querySelector('.admin-showcase-text'), { opacity: 1, x: 0, duration: 0.8 })
          .to(slide.querySelector('.admin-showcase-frame'), { opacity: 1, x: 0, scale: 1, duration: 1 }, '-=0.5');

        slide.querySelectorAll('.tab-btn').forEach((tab, i) => {
            tl.to(tab, { opacity: 1, y: 0, duration: 0.3 }, 0.6 + i * 0.08);
        });
    }


    /* ----- SLIDE 8: TEACHER SHOWCASE ----- */
    function animateTeacherShowcase(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const stats = slide.querySelectorAll('.mini-stat');
        const tabs = slide.querySelectorAll('.teacher-tab-buttons .tab-btn');

        tl.to(slide.querySelector('.teacher-showcase-phone'), { opacity: 1, x: 0, scale: 1, duration: 1, ease: 'back.out(1.3)' })
          .to(slide.querySelector('.teacher-showcase-text'), { opacity: 1, x: 0, duration: 0.8 }, '-=0.6');

        tabs.forEach((tab, i) => {
            tl.to(tab, { opacity: 1, y: 0, duration: 0.3 }, 0.6 + i * 0.08);
        });

        stats.forEach((stat, i) => {
            tl.to(stat, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.5)' }, 0.8 + i * 0.12);

            const numEl = stat.querySelector('.mini-stat-num');
            if (numEl) {
                const target = parseInt(numEl.getAttribute('data-count')) || 0;
                const suffix = numEl.getAttribute('data-suffix') || '';
                setTimeout(() => Effects.animateCounter(numEl, target, suffix, 1500), (0.8 + i * 0.12) * 1000 + 300);
            }
        });
    }


    /* ----- SLIDE 9: STUDENT ----- */
    function animateStudent(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(slide.querySelector('.student-text-side'), { opacity: 1, x: 0, duration: 0.8 })
          .to(slide.querySelector('.wireframe-container'), { opacity: 1, x: 0, scale: 1, duration: 1, ease: 'back.out(1.3)' }, '-=0.5');

        slide.querySelectorAll('.student-feature').forEach((feat, i) => {
            tl.to(feat, { opacity: 1, x: 0, duration: 0.5 }, 0.5 + i * 0.1);
        });
    }


    /* ----- SLIDE 10: TECH STACK ----- */
    function animateTech(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const orbs = slide.querySelectorAll('.tech-orb');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 })
          .to(slide.querySelector('.tech-subtitle'), { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        orbs.forEach((orb, i) => {
            tl.fromTo(orb,
                { opacity: 0, y: 60, scale: 0.5, rotation: (Math.random() - 0.5) * 30 },
                { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' },
                0.3 + i * 0.15
            );
        });

        slide.querySelectorAll('.tech-why-card').forEach((card, i) => {
            tl.to(card, { opacity: 1, y: 0, duration: 0.5 }, 0.8 + i * 0.15);
        });
    }


    /* ----- SLIDE 11: DIFFERENTIATOR ----- */
    function animateDifferentiator(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const rows = slide.querySelectorAll('.diff-row');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 })
          .to(slide.querySelector('.diff-subtitle'), { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
          .to(slide.querySelector('.diff-header'), { opacity: 1, x: 0, duration: 0.5 }, '-=0.2');

        rows.forEach((row, i) => {
            tl.fromTo(row,
                { opacity: 0, x: i % 2 === 0 ? -40 : 40 },
                { opacity: 1, x: 0, duration: 0.4 },
                0.4 + i * 0.08
            );
        });
    }


    /* ----- SLIDE 12: PROGRESS ----- */
    function animateProgress(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const sections = slide.querySelectorAll('.progress-section');
        const items = slide.querySelectorAll('.progress-item');
        const overallBar = slide.querySelector('.overall-progress-fill');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 });

        const subtitle = slide.querySelector('.progress-header .body-lg');
        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        sections.forEach((sec, i) => {
            tl.to(sec, { opacity: 1, x: 0, duration: 0.8 }, 0.2 + i * 0.2);
        });

        items.forEach((item, i) => {
            tl.to(item, { opacity: 1, x: 0, duration: 0.3 }, 0.5 + i * 0.06);
        });

        if (overallBar) {
            const fill = parseInt(overallBar.getAttribute('data-fill')) || 45;
            setTimeout(() => Effects.animateFillBar(overallBar, fill), 1200);
        }
    }


    /* ----- SLIDE 13: ROADMAP ----- */
    function animateRoadmap(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const line = slide.querySelector('.roadmap-line');
        const nodes = slide.querySelectorAll('.roadmap-node');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 });

        const subtitle = slide.querySelector('.roadmap-subtitle');
        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        if (line) tl.to(line, { opacity: 1, scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0.3);

        nodes.forEach((node, i) => {
            tl.to(node, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.6 + i * 0.2);
        });
    }


    /* ----- SLIDE 14: IMPACT ----- */
    function animateImpact(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const cards = slide.querySelectorAll('.impact-card');
        const bottomText = slide.querySelector('.impact-bottom-text');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.5)' });

        const subtitle = slide.querySelector('.impact-subtitle');
        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        cards.forEach((card, i) => {
            tl.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.8)' }, 0.3 + i * 0.15);

            const numEl = card.querySelector('.impact-number');
            if (numEl) {
                const target = parseInt(numEl.getAttribute('data-count')) || 0;
                const suffix = numEl.getAttribute('data-suffix') || '';
                setTimeout(() => Effects.animateCounter(numEl, target, suffix, 2000), (0.3 + i * 0.15) * 1000 + 500);
            }
        });

        if (bottomText) tl.to(bottomText, { opacity: 1, y: 0, duration: 0.6 }, 1.2);
    }


    /* ----- SLIDE 15: SCALE ----- */
    function animateScale(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const hub = slide.querySelector('.scale-hub');
        const nodes = slide.querySelectorAll('.scale-node');
        const features = slide.querySelectorAll('.scale-feature');

        tl.to(slide.querySelector('.display-lg'), { opacity: 1, y: 0, duration: 0.7 });

        const subtitle = slide.querySelector('.scale-subtitle');
        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');

        if (hub) tl.to(hub, { opacity: 1, scale: 1, duration: 1, ease: 'elastic.out(1, 0.5)' }, 0.3);

        nodes.forEach((node, i) => {
            tl.to(node, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.8 + i * 0.12);
        });

        features.forEach((feat, i) => {
            tl.to(feat, { opacity: 1, y: 0, duration: 0.4 }, 1.2 + i * 0.1);
        });
    }


    /* ----- SLIDE 16: QUOTE ----- */
    function animateQuote(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const mark = slide.querySelector('.quote-mark');
        const quote = slide.querySelector('.big-quote');
        const author = slide.querySelector('.quote-author');
        const divider = slide.querySelector('.quote-divider');
        const bridge = slide.querySelector('.quote-bridge');

        if (mark) tl.to(mark, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' });

        if (quote) {
            const words = quote.textContent.split(' ');
            quote.innerHTML = words.map(w => `<span class="quote-word" style="display:inline-block;opacity:0;filter:blur(6px);">${w}</span>`).join(' ');
            quote.style.opacity = '1';
            quote.querySelectorAll('.quote-word').forEach((w, i) => {
                tl.to(w, { opacity: 1, filter: 'blur(0px)', duration: 0.12 }, 0.5 + i * 0.04);
            });
        }

        if (author) tl.to(author, { opacity: 1, y: 0, duration: 0.5 }, 1.8);
        if (divider) tl.to(divider, { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 2.0);
        if (bridge) tl.to(bridge, { opacity: 1, y: 0, duration: 0.5 }, 2.2);
    }


    /* ----- SLIDE 17: LOGIN TEASER ----- */
    function animateLoginTeaser(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(slide.querySelector('.login-teaser-text'), { opacity: 1, x: 0, duration: 0.8 })
          .to(slide.querySelector('.login-teaser-frame'), { opacity: 1, x: 0, scale: 1, duration: 1 }, '-=0.5');

        slide.querySelectorAll('.login-teaser-feat').forEach((feat, i) => {
            tl.to(feat, { opacity: 1, x: 0, duration: 0.4 }, 0.6 + i * 0.12);
        });
    }


    /* ----- SLIDE 18: CLOSING ----- */
    function animateClosing(slide) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const logo = slide.querySelector('.closing-logo-wrap');
        const title = slide.querySelectorAll('.closing-wave');
        const subtitle = slide.querySelector('.closing-subtitle');
        const links = slide.querySelectorAll('.closing-link');
        const tagline = slide.querySelector('.closing-tagline');

        if (logo) tl.to(logo, { opacity: 1, scale: 1, duration: 1, ease: 'back.out(1.7)' });

        title.forEach((letter, i) => {
            tl.fromTo(letter,
                { opacity: 0, y: 80, rotation: (Math.random() - 0.5) * 30 },
                { opacity: 1, y: 0, rotation: 0, duration: 0.5, ease: 'back.out(2)' },
                0.6 + i * 0.06
            );
        });

        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.6 }, 1.4);

        links.forEach((link, i) => {
            tl.to(link, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 1.6 + i * 0.15);
        });

        if (tagline) tl.to(tagline, { opacity: 1, y: 0, duration: 0.4 }, 2.0);

        setTimeout(() => Effects.fireConfetti(), 2200);
    }


    /* ============================================ */
    /* TAB SWITCHING                               */
    /* ============================================ */

    function initTabs() {
        /* Admin tabs */
        const adminTabs = document.getElementById('adminTabs');
        if (adminTabs) {
            const buttons = adminTabs.querySelectorAll('.tab-btn');
            const screenshots = document.querySelectorAll('.admin-screenshot');
            const mockups = document.querySelectorAll('.admin-mockup');
            const descs = document.querySelectorAll('.admin-tab-descriptions .tab-desc');
            const urlEl = document.getElementById('adminFrameUrl');

            buttons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const target = btn.getAttribute('data-target');
                    const isDev = btn.classList.contains('tab-dev');

                    /* Update buttons */
                    buttons.forEach(b => b.classList.remove('active', 'dev-active'));
                    btn.classList.add(isDev ? 'dev-active' : 'active');

                    /* Hide all screenshots */
                    screenshots.forEach(img => img.classList.remove('active'));

                    /* Hide all mockups */
                    mockups.forEach(m => m.classList.remove('active'));

                    if (isDev) {
                        /* Show matching mockup */
                        mockups.forEach(m => {
                            m.classList.toggle('active', m.getAttribute('data-id') === target);
                        });
                    } else {
                        /* Show matching screenshot */
                        screenshots.forEach(img => {
                            img.classList.toggle('active', img.getAttribute('data-id') === target);
                        });
                    }

                    /* Update descriptions */
                    descs.forEach(desc => {
                        desc.classList.toggle('active', desc.getAttribute('data-for') === target);
                    });

                    /* Update URL bar */
                    if (urlEl) {
                        const urlMap = {
                            'admin-teachers': 'pravguru.app/admin/teachers',
                            'admin-class-ascribe': 'pravguru.app/admin/class-ascribe',
                            'admin-inbox-messages': 'pravguru.app/admin/inbox/messages',
                            'admin-inbox-announcements': 'pravguru.app/admin/inbox/announcements',
                            'admin-inbox-applications': 'pravguru.app/admin/inbox/applications',
                            'admin-students': 'pravguru.app/admin/students',
                            'admin-fees': 'pravguru.app/admin/fees',
                            'admin-attendance': 'pravguru.app/admin/attendance',
                            'admin-exam-tt': 'pravguru.app/admin/exam-timetable',
                            'admin-class-tt': 'pravguru.app/admin/class-timetable'
                        };
                        urlEl.textContent = urlMap[target] || 'pravguru.app/admin';
                    }
                });
            });
        }

        /* Teacher tabs */
        const teacherTabs = document.getElementById('teacherTabs');
        if (teacherTabs) {
            const buttons = teacherTabs.querySelectorAll('.tab-btn');
            const screenshots = document.querySelectorAll('.teacher-screenshot');
            const descs = document.querySelectorAll('.teacher-tab-descriptions .tab-desc');

            buttons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const target = btn.getAttribute('data-target');
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    screenshots.forEach(img => img.classList.toggle('active', img.getAttribute('data-id') === target));
                    descs.forEach(desc => desc.classList.toggle('active', desc.getAttribute('data-for') === target));
                });
            });
        }
    }



    /* ============================================ */
    /* ORBIT NODE CLICKS                           */
    /* ============================================ */

    function initOrbitClicks() {
        const nodes = document.querySelectorAll('.orbit-node');
        const panels = {
            admin: document.getElementById('detailAdmin'),
            teacher: document.getElementById('detailTeacher'),
            student: document.getElementById('detailStudent')
        };

        nodes.forEach((node) => {
            node.addEventListener('click', () => {
                const detail = node.getAttribute('data-detail');
                Object.values(panels).forEach(p => { if (p) p.classList.remove('active'); });
                if (panels[detail]) panels[detail].classList.add('active');
            });
        });

        const hubCore = document.getElementById('hubCore');
        if (hubCore) {
            hubCore.addEventListener('click', () => {
                Object.values(panels).forEach(p => { if (p) p.classList.remove('active'); });
            });
        }
    }


    /* ============================================ */
    /* EASTER EGG                                  */
    /* ============================================ */

    function initEasterEgg() {
        const egg = document.getElementById('easterEgg');
        if (!egg) return;
        let clickCount = 0;
        egg.addEventListener('click', () => {
            clickCount++;
            if (clickCount >= 3) {
                Effects.fireConfetti();
                Effects.showToast('You found the easter egg!');
                clickCount = 0;
            }
        });
    }


    /* ============================================ */
    /* INIT                                        */
    /* ============================================ */

    function init() {
        scaleCanvas();
        window.addEventListener('resize', scaleCanvas);

        ThreeBG.init();
        Effects.initCursor();
        Effects.initClickRipple();
        Effects.initParallax();
        Effects.initTilt();

        initTabs();
        initOrbitClicks();
        initEasterEgg();

        bindNavigation();
        updateNavUI();

        runIntro();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { goToSlide, nextSlide, prevSlide };

})();
