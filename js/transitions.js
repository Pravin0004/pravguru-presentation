/* ============================================ */
/* TRANSITIONS.JS — Unique Slide Transitions    */
/* FIX: proper cleanup of filter/transform      */
/* after every transition completes              */
/* ============================================ */

const Transitions = (() => {

    let isTransitioning = false;
    const DURATION = 1.2;


    /* ============================================ */
    /* HELPERS                                     */
    /* ============================================ */

    function createTempContainer(parent) {
        const el = document.createElement('div');
        el.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:100;overflow:hidden;';
        parent.appendChild(el);
        return el;
    }

    function cleanup(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function resetSlide(slide) {
        /* FIX: clear ALL GSAP inline styles including filter */
        gsap.set(slide, {
            clearProps: 'all'
        });
        /* FIX: force-remove residual filter and transform */
        slide.style.filter = 'none';
        slide.style.transform = 'none';
        slide.style.visibility = 'hidden';
        slide.style.opacity = '0';
        slide.style.pointerEvents = 'none';
        slide.classList.remove('active');
    }

    function cleanTarget(slide) {
        /* FIX: ensure target slide has no residual styles */
        gsap.set(slide, { clearProps: 'filter,transform' });
        slide.style.filter = 'none';
        slide.style.transform = 'none';
    }


    /* ============================================ */
    /* MAIN RUN FUNCTION                           */
    /* ============================================ */

    function run(from, to) {
        if (isTransitioning) return Promise.resolve(false);
        isTransitioning = true;

        const type = to.getAttribute('data-transition') || 'fade';

        return new Promise((resolve) => {
            /* Prepare target slide */
            to.style.visibility = 'visible';
            to.style.opacity = '1';
            to.style.pointerEvents = 'auto';

            const transitionFn = transitions[type] || transitions['fade'];

            transitionFn(from, to, () => {
                resetSlide(from);
                cleanTarget(to);
                to.classList.add('active');
                to.style.visibility = 'visible';
                to.style.opacity = '1';
                to.style.pointerEvents = 'auto';
                isTransitioning = false;
                resolve(true);
            });
        });
    }


    /* ============================================ */
    /* TRANSITION DEFINITIONS                      */
    /* ============================================ */

    const transitions = {

        /* ----- 1. FADE (fallback) ----- */
        'fade': (from, to, done) => {
            gsap.set(to, { opacity: 0 });

            const tl = gsap.timeline({
                onComplete: () => {
                    gsap.set(to, { clearProps: 'filter,opacity' });
                    to.style.filter = 'none';
                    done();
                }
            });

            tl.to(from, { opacity: 0, duration: DURATION * 0.5, ease: 'power2.in' })
              .to(to, { opacity: 1, duration: DURATION * 0.5, ease: 'power2.out' }, 0.2);
        },


        /* ----- 2. PARTICLE DISSOLVE ----- */
        'particle-dissolve': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);
            const cols = 20;
            const rows = 12;
            const cellW = 1920 / cols;
            const cellH = 1080 / rows;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const cell = document.createElement('div');
                    cell.style.cssText = `
                        position:absolute;
                        left:${c * cellW}px;
                        top:${r * cellH}px;
                        width:${cellW}px;
                        height:${cellH}px;
                        background:#060814;
                        opacity:1;
                    `;
                    temp.appendChild(cell);
                }
            }

            const cells = temp.children;

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(to, { opacity: 0 });

            for (let i = 0; i < cells.length; i++) {
                const delay = Math.random() * 0.6;
                const angle = Math.random() * Math.PI * 2;
                const dist = 200 + Math.random() * 600;
                tl.to(cells[i], {
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    rotation: (Math.random() - 0.5) * 360,
                    opacity: 0,
                    scale: 0.2,
                    duration: DURATION * 0.8,
                    ease: 'power3.in'
                }, delay);
            }

            tl.to(to, { opacity: 1, duration: DURATION * 0.4, ease: 'power2.out' }, DURATION * 0.3);
            tl.set(from, { opacity: 0 }, 0);
        },


        /* ----- 3. GLITCH SLASH ----- */
        'glitch-slash': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const barCount = 8;
            for (let i = 0; i < barCount; i++) {
                const bar = document.createElement('div');
                const top = (i / barCount) * 100;
                const height = (100 / barCount);
                bar.style.cssText = `
                    position:absolute;
                    left:0;top:${top}%;width:100%;height:${height}%;
                    background:${i % 2 === 0 ? '#4ecdc4' : '#ff6b6b'};
                    mix-blend-mode:screen;
                    opacity:0;
                    transform:translateX(${i % 2 === 0 ? '-100%' : '100%'});
                `;
                temp.appendChild(bar);
            }

            const bars = Array.from(temp.children);

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    /* FIX: clear clip-path from both slides */
                    gsap.set([from, to], { clearProps: 'clipPath,filter' });
                    from.style.clipPath = '';
                    to.style.clipPath = '';
                    done();
                }
            });

            tl.set(to, { opacity: 0 });

            bars.forEach((bar, i) => {
                tl.to(bar, { opacity: 0.6, x: 0, duration: 0.08, ease: 'none' }, i * 0.05);
                tl.to(bar, { opacity: 0, duration: 0.08, ease: 'none' }, i * 0.05 + 0.08);
            });

            tl.to(from, { clipPath: 'inset(0 100% 0 0)', duration: DURATION * 0.4, ease: 'power3.inOut' }, 0.3);

            tl.fromTo(to,
                { clipPath: 'inset(0 0 0 100%)' },
                { clipPath: 'inset(0 0 0 0%)', opacity: 1, duration: DURATION * 0.4, ease: 'power3.inOut' },
                0.5
            );
        },


        /* ----- 4. COLOR WIPE ----- */
        'color-wipe': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const wipe = document.createElement('div');
            wipe.style.cssText = `
                position:absolute;inset:0;
                background:linear-gradient(135deg, #4ecdc4, #a78bfa);
                transform:translateX(-100%);
                z-index:101;
            `;
            temp.appendChild(wipe);

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(to, { opacity: 0 });

            tl.to(wipe, { x: 0, duration: DURATION * 0.5, ease: 'power3.inOut' });
            tl.set(to, { opacity: 1 }, DURATION * 0.45);
            tl.set(from, { opacity: 0 }, DURATION * 0.45);
            tl.to(wipe, { x: '100%', duration: DURATION * 0.5, ease: 'power3.inOut' });
        },


        /* ----- 5. ZOOM BURST ----- */
        'zoom-burst': (from, to, done) => {
            const tl = gsap.timeline({
                onComplete: () => {
                    /* FIX: clear filter from both */
                    gsap.set([from, to], { clearProps: 'filter,scale' });
                    from.style.filter = 'none';
                    to.style.filter = 'none';
                    done();
                }
            });

            tl.set(to, { opacity: 0, scale: 0.3 });

            tl.to(from, {
                scale: 2,
                opacity: 0,
                filter: 'blur(20px)',
                duration: DURATION * 0.6,
                ease: 'power3.in'
            });

            tl.to(to, {
                scale: 1,
                opacity: 1,
                duration: DURATION * 0.6,
                ease: 'power3.out'
            }, DURATION * 0.3);
        },


        /* ----- 6. LIQUID WIPE (circle expand) ----- */
        'liquid-wipe': (from, to, done) => {
            const tl = gsap.timeline({
                onComplete: () => {
                    /* FIX: clear clip-path */
                    gsap.set(to, { clearProps: 'clipPath' });
                    to.style.clipPath = '';
                    done();
                }
            });

            tl.set(to, { clipPath: 'circle(0% at 50% 50%)', opacity: 1 });

            tl.to(to, {
                clipPath: 'circle(150% at 50% 50%)',
                duration: DURATION,
                ease: 'power2.inOut'
            });

            tl.to(from, { opacity: 0, duration: DURATION * 0.3, ease: 'power2.in' }, 0);
        },


        /* ----- 7. 3D CUBE ROTATE ----- */
        '3d-cube': (from, to, done) => {
            const parent = from.parentElement;
            parent.style.perspective = '2000px';
            parent.style.transformStyle = 'preserve-3d';

            const tl = gsap.timeline({
                onComplete: () => {
                    parent.style.perspective = '';
                    parent.style.transformStyle = '';
                    /* FIX: clear rotation/transform from both */
                    gsap.set([from, to], { clearProps: 'transform,rotationY,transformOrigin,opacity' });
                    from.style.transform = '';
                    to.style.transform = '';
                    done();
                }
            });

            tl.set(from, { transformOrigin: 'left center' });
            tl.to(from, { rotationY: -90, opacity: 0, duration: DURATION * 0.5, ease: 'power2.in' });

            tl.set(to, { transformOrigin: 'right center', rotationY: 90, opacity: 0 });
            tl.to(to, { rotationY: 0, opacity: 1, duration: DURATION * 0.5, ease: 'power2.out' }, DURATION * 0.35);
        },


        /* ----- 8. CURTAIN PULL ----- */
        'curtain-pull': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const left = document.createElement('div');
            left.style.cssText = `
                position:absolute;top:0;left:0;width:50%;height:100%;
                background:linear-gradient(90deg, #060814, #0a0e27);
                transform:translateX(-100%);z-index:101;
            `;

            const right = document.createElement('div');
            right.style.cssText = `
                position:absolute;top:0;right:0;width:50%;height:100%;
                background:linear-gradient(-90deg, #060814, #0a0e27);
                transform:translateX(100%);z-index:101;
            `;

            temp.appendChild(left);
            temp.appendChild(right);

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(to, { opacity: 0 });

            tl.to(left, { x: '0%', duration: DURATION * 0.4, ease: 'power3.inOut' });
            tl.to(right, { x: '0%', duration: DURATION * 0.4, ease: 'power3.inOut' }, 0);

            tl.set(to, { opacity: 1 }, DURATION * 0.45);
            tl.set(from, { opacity: 0 }, DURATION * 0.45);

            tl.to(left, { x: '-100%', duration: DURATION * 0.4, ease: 'power3.inOut' });
            tl.to(right, { x: '100%', duration: DURATION * 0.4, ease: 'power3.inOut' }, '-=0.05');
        },


        /* ----- 9. PARALLAX DEPTH ----- */
        'parallax-depth': (from, to, done) => {
            const tl = gsap.timeline({
                onComplete: () => {
                    /* FIX: clear x transform */
                    gsap.set([from, to], { clearProps: 'x,transform' });
                    from.style.transform = '';
                    to.style.transform = '';
                    done();
                }
            });

            tl.to(from, { x: -1920, opacity: 0, duration: DURATION * 0.6, ease: 'power3.in' });

            tl.set(to, { x: 1920, opacity: 0 });
            tl.to(to, { x: 0, opacity: 1, duration: DURATION * 0.8, ease: 'power3.out' }, DURATION * 0.15);
        },


        /* ----- 10. SHATTER GLASS ----- */
        'shatter-glass': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);
            const cols = 8;
            const rows = 5;
            const cellW = 1920 / cols;
            const cellH = 1080 / rows;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const shard = document.createElement('div');
                    const cx = c * cellW + cellW / 2;
                    const cy = r * cellH + cellH / 2;
                    shard.style.cssText = `
                        position:absolute;
                        left:${c * cellW}px;
                        top:${r * cellH}px;
                        width:${cellW}px;
                        height:${cellH}px;
                        background:rgba(78, 205, 196, 0.03);
                        border:1px solid rgba(255,255,255,0.05);
                    `;
                    shard.dataset.cx = cx;
                    shard.dataset.cy = cy;
                    temp.appendChild(shard);
                }
            }

            const shards = Array.from(temp.children);

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(from, { opacity: 0 });
            tl.set(to, { opacity: 0 });

            shards.forEach((shard, i) => {
                const cx = parseFloat(shard.dataset.cx);
                const cy = parseFloat(shard.dataset.cy);
                const angle = Math.atan2(cy - 540, cx - 960);
                const dist = 300 + Math.random() * 800;

                tl.to(shard, {
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist + Math.random() * 200,
                    rotation: (Math.random() - 0.5) * 180,
                    opacity: 0,
                    scale: 0.3,
                    duration: DURATION * 0.7,
                    ease: 'power3.in'
                }, Math.random() * 0.3);
            });

            tl.to(to, { opacity: 1, duration: DURATION * 0.4, ease: 'power2.out' }, DURATION * 0.4);
        },


        /* ----- 11. MORPH (blur crossfade) ----- */
        'morph': (from, to, done) => {
            const tl = gsap.timeline({
                onComplete: () => {
                    /* FIX: explicitly remove filter from both slides */
                    gsap.set([from, to], { clearProps: 'filter,scale' });
                    from.style.filter = 'none';
                    to.style.filter = 'none';
                    done();
                }
            });

            tl.to(from, {
                filter: 'blur(30px)',
                opacity: 0,
                scale: 1.05,
                duration: DURATION * 0.5,
                ease: 'power2.in'
            });

            tl.set(to, { filter: 'blur(30px)', opacity: 0, scale: 0.95 });
            tl.to(to, {
                filter: 'blur(0px)',
                opacity: 1,
                scale: 1,
                duration: DURATION * 0.5,
                ease: 'power2.out'
            }, DURATION * 0.3);
        },


        /* ----- 12. TIMELINE DRAW ----- */
        'timeline-draw': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const line = document.createElement('div');
            line.style.cssText = `
                position:absolute;
                top:50%;left:0;
                width:0;height:3px;
                background:linear-gradient(90deg, #4ecdc4, #a78bfa, #6ee7b7);
                z-index:101;
                box-shadow:0 0 30px rgba(78,205,196,0.5);
            `;
            temp.appendChild(line);

            const dot = document.createElement('div');
            dot.style.cssText = `
                position:absolute;
                top:50%;left:0;
                width:16px;height:16px;
                border-radius:50%;
                background:#4ecdc4;
                box-shadow:0 0 30px #4ecdc4, 0 0 60px rgba(78,205,196,0.5);
                z-index:102;
                margin-top:-7px;
            `;
            temp.appendChild(dot);

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(from, { opacity: 0 });
            tl.set(to, { opacity: 0 });

            tl.to(line, { width: '100%', duration: DURATION * 0.5, ease: 'power2.inOut' });
            tl.to(dot, { left: '100%', duration: DURATION * 0.5, ease: 'power2.inOut' }, 0);

            tl.to(temp, { opacity: 0, duration: DURATION * 0.3, ease: 'power2.in' });
            tl.to(to, { opacity: 1, duration: DURATION * 0.4, ease: 'power2.out' }, DURATION * 0.4);
        },


        /* ----- 13. COUNTER BLAST ----- */
        'counter-blast': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const numbers = ['0', '1', '2', '3', '5', '8', '%', '+', '₹'];
            const fragments = [];
            const colors = ['#4ecdc4', '#a78bfa', '#6ee7b7', '#ff6b6b', '#fbbf24'];

            for (let i = 0; i < 30; i++) {
                const frag = document.createElement('div');
                const num = numbers[Math.floor(Math.random() * numbers.length)];
                frag.textContent = num;
                frag.style.cssText = `
                    position:absolute;
                    left:50%;top:50%;
                    font-family:'Space Grotesk',sans-serif;
                    font-size:${20 + Math.random() * 40}px;
                    font-weight:700;
                    color:${colors[Math.floor(Math.random() * colors.length)]};
                    opacity:0;
                    pointer-events:none;
                    transform:translate(-50%, -50%);
                `;
                temp.appendChild(frag);
                fragments.push(frag);
            }

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(from, { opacity: 0 });
            tl.set(to, { opacity: 0 });

            fragments.forEach((frag, i) => {
                const angle = (i / fragments.length) * Math.PI * 2;
                const dist = 200 + Math.random() * 600;

                tl.fromTo(frag,
                    { opacity: 0, scale: 0 },
                    {
                        x: Math.cos(angle) * dist,
                        y: Math.sin(angle) * dist,
                        opacity: 1,
                        scale: 1,
                        rotation: (Math.random() - 0.5) * 180,
                        duration: DURATION * 0.6,
                        ease: 'power3.out'
                    },
                    Math.random() * 0.2
                );

                tl.to(frag, {
                    opacity: 0,
                    duration: DURATION * 0.3,
                    ease: 'power2.in'
                }, DURATION * 0.5 + Math.random() * 0.2);
            });

            tl.to(to, { opacity: 1, duration: DURATION * 0.4, ease: 'power2.out' }, DURATION * 0.5);
        },


        /* ----- 14. GALAXY EXPAND ----- */
        'galaxy-expand': (from, to, done) => {
            const parent = from.parentElement;
            const temp = createTempContainer(parent);

            const glow = document.createElement('div');
            glow.style.cssText = `
                position:absolute;
                left:50%;top:50%;
                width:0;height:0;
                border-radius:50%;
                background:radial-gradient(circle, rgba(78,205,196,0.8), rgba(167,139,250,0.3), transparent);
                transform:translate(-50%, -50%);
                z-index:101;
            `;
            temp.appendChild(glow);

            const dots = [];
            const dotColors = ['#4ecdc4', '#a78bfa', '#6ee7b7'];
            for (let i = 0; i < 20; i++) {
                const dot = document.createElement('div');
                dot.style.cssText = `
                    position:absolute;
                    left:50%;top:50%;
                    width:6px;height:6px;
                    border-radius:50%;
                    background:${dotColors[i % 3]};
                    box-shadow:0 0 10px ${dotColors[i % 3]};
                    transform:translate(-50%, -50%);
                    opacity:0;
                `;
                dot.dataset.angle = (i / 20) * Math.PI * 2;
                temp.appendChild(dot);
                dots.push(dot);
            }

            const tl = gsap.timeline({
                onComplete: () => {
                    cleanup(temp);
                    done();
                }
            });

            tl.set(from, { opacity: 0 });
            tl.set(to, { opacity: 0 });

            tl.to(glow, {
                width: 3000, height: 3000, opacity: 0,
                duration: DURATION, ease: 'power2.out'
            });

            dots.forEach((dot, i) => {
                const angle = parseFloat(dot.dataset.angle);
                const dist = 300 + Math.random() * 500;

                tl.to(dot, {
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    opacity: 1,
                    duration: DURATION * 0.5,
                    ease: 'power2.out'
                }, Math.random() * 0.3);

                tl.to(dot, {
                    opacity: 0,
                    duration: DURATION * 0.3,
                    ease: 'power2.in'
                }, DURATION * 0.6);
            });

            tl.to(to, { opacity: 1, duration: DURATION * 0.5, ease: 'power2.out' }, DURATION * 0.4);
        }

    };


    /* ============================================ */
    /* PUBLIC API                                  */
    /* ============================================ */

    return {
        run: run,
        isAnimating: () => isTransitioning
    };

})();
