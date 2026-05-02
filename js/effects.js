/* ============================================ */
/* EFFECTS.JS — UI Effects & Interactions       */
/* ============================================ */

const Effects = (() => {

    let cursorDots = [];
    let cursorX = 0, cursorY = 0;
    let dotPositions = [];
    let confettiFrameId = null;
    let parallaxElements = [];
    let tiltElements = [];

    /* ============================================ */
    /* CUSTOM CURSOR                               */
    /* ============================================ */

    function initCursor() {
        const trail = document.getElementById('cursorTrail');
        if (!trail) return;

        cursorDots = Array.from(trail.querySelectorAll('.cursor-dot'));
        if (cursorDots.length === 0) return;

        /* Initialize dot positions */
        dotPositions = cursorDots.map(() => ({ x: 0, y: 0 }));

        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
        });

        animateCursor();
    }

    function animateCursor() {
        /* Lead dot follows mouse directly */
        if (dotPositions.length > 0) {
            dotPositions[0].x += (cursorX - dotPositions[0].x) * 0.2;
            dotPositions[0].y += (cursorY - dotPositions[0].y) * 0.2;
        }

        /* Each subsequent dot follows the one before it */
        for (let i = 1; i < dotPositions.length; i++) {
            dotPositions[i].x += (dotPositions[i - 1].x - dotPositions[i].x) * 0.15;
            dotPositions[i].y += (dotPositions[i - 1].y - dotPositions[i].y) * 0.15;
        }

        /* Apply positions */
        cursorDots.forEach((dot, i) => {
            const size = parseInt(getComputedStyle(dot).width) || 8;
            dot.style.transform = `translate(${dotPositions[i].x - size / 2}px, ${dotPositions[i].y - size / 2}px)`;
        });

        requestAnimationFrame(animateCursor);
    }


    /* ============================================ */
    /* CLICK RIPPLE                                */
    /* ============================================ */

    function initClickRipple() {
        const container = document.getElementById('rippleContainer');
        if (!container) return;

        document.addEventListener('click', (e) => {
            const ripple = document.createElement('div');
            ripple.className = 'ripple';
            ripple.style.left = e.clientX + 'px';
            ripple.style.top = e.clientY + 'px';
            container.appendChild(ripple);

            ripple.addEventListener('animationend', () => {
                ripple.remove();
            });
        });
    }


    /* ============================================ */
    /* PARALLAX                                    */
    /* ============================================ */

    function initParallax() {
        /* Cache elements ONCE outside the listener */
        parallaxElements = Array.from(document.querySelectorAll('[data-parallax]'));
        if (parallaxElements.length === 0) return;

        document.addEventListener('mousemove', (e) => {
            const cx = (e.clientX / window.innerWidth - 0.5) * 2;
            const cy = (e.clientY / window.innerHeight - 0.5) * 2;

            parallaxElements.forEach((el) => {
                const depth = parseFloat(el.getAttribute('data-parallax')) || 0.05;
                const moveX = cx * depth * 100;
                const moveY = cy * depth * 100;
                el.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
        });
    }


    /* ============================================ */
    /* TILT EFFECT                                 */
    /* ============================================ */

    function initTilt() {
        tiltElements = Array.from(document.querySelectorAll('[data-tilt]'));
        if (tiltElements.length === 0) return;

        tiltElements.forEach((el) => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -8;
                const rotateY = ((x - centerX) / centerX) * 8;

                el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
            });

            el.addEventListener('mouseleave', (e) => {
                /* Only reset if we're truly leaving, not entering a child */
                if (!e.relatedTarget || !el.contains(e.relatedTarget)) {
                    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
                    el.style.transition = 'transform 0.5s ease';
                    setTimeout(() => {
                        el.style.transition = '';
                    }, 500);
                }
            });
        });
    }


    /* ============================================ */
    /* CONFETTI BURST                              */
    /* ============================================ */

    function fireConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        /* Cancel any existing confetti animation */
        if (confettiFrameId) {
            cancelAnimationFrame(confettiFrameId);
            confettiFrameId = null;
        }

        const particles = [];
        const colors = ['#4ecdc4', '#a78bfa', '#6ee7b7', '#ff6b6b', '#fbbf24', '#38bdf8', '#fb7185'];
        const particleCount = 150;

        /* Create particles */
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 200,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() * -18) - 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 8 + 3,
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                gravity: 0.25 + Math.random() * 0.15,
                opacity: 1,
                shape: Math.random() > 0.5 ? 'rect' : 'circle'
            });
        }

        let frame = 0;
        const maxFrames = 180;

        function animateConfetti() {
            confettiFrameId = requestAnimationFrame(animateConfetti);
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            frame++;
            if (frame > maxFrames) {
                cancelAnimationFrame(confettiFrameId);
                confettiFrameId = null;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                return;
            }

            particles.forEach((p) => {
                p.x += p.vx;
                p.vy += p.gravity;
                p.y += p.vy;
                p.vx *= 0.99;
                p.rotation += p.rotSpeed;

                /* Fade out near end */
                if (frame > maxFrames * 0.6) {
                    p.opacity = Math.max(0, 1 - (frame - maxFrames * 0.6) / (maxFrames * 0.4));
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;

                if (p.shape === 'rect') {
                    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            });
        }

        animateConfetti();
    }


    /* ============================================ */
    /* TOAST NOTIFICATION                          */
    /* ============================================ */

    let toastTimeout = null;

    function showToast(message, duration = 3000) {
        const toast = document.getElementById('toast');
        if (!toast) return;

        /* Clear existing timeout */
        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }

        toast.textContent = message;
        toast.classList.add('show');

        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
            toastTimeout = null;
        }, duration);
    }


    /* ============================================ */
    /* COUNTER ANIMATION                           */
    /* ============================================ */

    function animateCounter(element, target, suffix = '', duration = 2000) {
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            /* Ease out cubic */
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * eased);

            element.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }


    /* ============================================ */
    /* FILL BAR ANIMATION                          */
    /* ============================================ */

    function animateFillBar(element, percent) {
        element.style.width = percent + '%';
    }


    /* ============================================ */
    /* PUBLIC API                                  */
    /* ============================================ */

    return {
        initCursor,
        initClickRipple,
        initParallax,
        initTilt,
        fireConfetti,
        showToast,
        animateCounter,
        animateFillBar
    };

})();
