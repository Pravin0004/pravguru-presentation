/* ============================================ */
/* THREE-BG.JS — 3D Particle Galaxy Background  */
/* ============================================ */

const ThreeBG = (() => {

    let scene, camera, renderer;
    let particleSystem, floatingObjects = [];
    let mouseX = 0, mouseY = 0;
    let animationId;
    let clock;

    /* ----- PARTICLE CONFIG ----- */
    const PARTICLE_COUNT = 2000;
    const PARTICLE_SPREAD = 800;

    /* ----- INIT ----- */
    function init() {
        const canvas = document.getElementById('threeCanvas');
        if (!canvas) return;

        clock = new THREE.Clock();

        /* Scene */
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x060814, 0.0008);

        /* Camera */
        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 2000);
        camera.position.z = 500;

        /* Renderer */
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x060814, 1);

        createParticles();
        createFloatingGeometry();
        bindEvents();
        animate();
    }

    /* ----- CREATE PARTICLES ----- */
    function createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(PARTICLE_COUNT * 3);
        const colors = new Float32Array(PARTICLE_COUNT * 3);
        const sizes = new Float32Array(PARTICLE_COUNT);

        const colorPalette = [
            new THREE.Color(0x4ecdc4), /* cyan */
            new THREE.Color(0xa78bfa), /* lavender */
            new THREE.Color(0x6ee7b7), /* mint */
            new THREE.Color(0xff6b6b), /* coral */
            new THREE.Color(0x38bdf8), /* sky */
        ];

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const i3 = i * 3;

            /* Spiral galaxy distribution */
            const radius = Math.random() * PARTICLE_SPREAD;
            const angle = Math.random() * Math.PI * 2;
            const spiralOffset = radius * 0.003;
            const armCount = 3;
            const armAngle = (Math.floor(Math.random() * armCount) / armCount) * Math.PI * 2;

            positions[i3] = Math.cos(angle + spiralOffset + armAngle) * radius + (Math.random() - 0.5) * 100;
            positions[i3 + 1] = (Math.random() - 0.5) * 200;
            positions[i3 + 2] = Math.sin(angle + spiralOffset + armAngle) * radius + (Math.random() - 0.5) * 100;

            /* Random color from palette */
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;

            /* Random sizes */
            sizes[i] = Math.random() * 3 + 0.5;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        /* Custom shader material for soft glowing particles */
        const material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: renderer.getPixelRatio() }
            },
            vertexShader: `
                attribute float size;
                uniform float uTime;
                uniform float uPixelRatio;
                varying vec3 vColor;
                void main() {
                    vColor = color;
                    vec3 pos = position;
                    pos.y += sin(uTime * 0.3 + position.x * 0.01) * 5.0;
                    pos.x += cos(uTime * 0.2 + position.z * 0.01) * 3.0;
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * uPixelRatio * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                void main() {
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
                    alpha *= 0.6;
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        particleSystem = new THREE.Points(geometry, material);
        scene.add(particleSystem);
    }

    /* ----- CREATE FLOATING GEOMETRY ----- */
    function createFloatingGeometry() {
        const geometries = [
            new THREE.IcosahedronGeometry(20, 0),
            new THREE.OctahedronGeometry(15, 0),
            new THREE.TetrahedronGeometry(18, 0),
            new THREE.TorusGeometry(12, 4, 8, 6),
            new THREE.DodecahedronGeometry(16, 0),
        ];

        const colors = [0x4ecdc4, 0xa78bfa, 0x6ee7b7, 0xff6b6b, 0x38bdf8];

        for (let i = 0; i < 5; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: colors[i],
                wireframe: true,
                transparent: true,
                opacity: 0.08
            });

            const mesh = new THREE.Mesh(geometries[i], material);
            mesh.position.set(
                (Math.random() - 0.5) * 800,
                (Math.random() - 0.5) * 400,
                (Math.random() - 0.5) * 600
            );
            mesh.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );

            /* Store original position and random speed */
            mesh.userData = {
                originalPos: mesh.position.clone(),
                rotSpeedX: (Math.random() - 0.5) * 0.005,
                rotSpeedY: (Math.random() - 0.5) * 0.005,
                floatSpeed: Math.random() * 0.5 + 0.3,
                floatAmplitude: Math.random() * 30 + 10,
                phase: Math.random() * Math.PI * 2
            };

            scene.add(mesh);
            floatingObjects.push(mesh);
        }
    }

    /* ----- EVENTS ----- */
    function bindEvents() {
        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            if (particleSystem) {
                particleSystem.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
            }
        });
    }

    /* ----- ANIMATE ----- */
    function animate() {
        animationId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        /* Update particle shader time */
        if (particleSystem) {
            particleSystem.material.uniforms.uTime.value = elapsed;
            particleSystem.rotation.y += 0.0002;
        }

        /* Animate floating geometry */
        floatingObjects.forEach((obj) => {
            const d = obj.userData;
            obj.rotation.x += d.rotSpeedX;
            obj.rotation.y += d.rotSpeedY;
            obj.position.y = d.originalPos.y + Math.sin(elapsed * d.floatSpeed + d.phase) * d.floatAmplitude;
        });

        /* Camera follows mouse subtly */
        camera.position.x += (mouseX * 30 - camera.position.x) * 0.02;
        camera.position.y += (-mouseY * 20 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    /* ----- PUBLIC API ----- */
    return {
        init: init,
        getScene: () => scene,
        getCamera: () => camera
    };

})();
