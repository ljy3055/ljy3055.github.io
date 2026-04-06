/**
 * hero-bg.js — Dual-mode hero background animation
 *
 * Dark mode:  Starfield — particles fly towards camera with size/brightness variance + mouse parallax
 * Light mode: Coloured rain streaks falling with mouse parallax on position & angle
 */

(function () {
    'use strict';

    var canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    var ctx;
    var supportsP3 = window.matchMedia && window.matchMedia('(color-gamut: p3)').matches;

    try {
        if (supportsP3) {
            ctx = canvas.getContext('2d', { colorSpace: 'display-p3' });
        } else {
            ctx = canvas.getContext('2d');
        }
    } catch (e) {
        ctx = canvas.getContext('2d');
        supportsP3 = false;
    }

    // State
    var W, H;
    var mouse = { x: 0.5, y: 0.5 };
    var particles = [];
    var raindrops = [];
    var raf;
    var currentMode = '';

    // Config
    var STAR_COUNT = 400;
    var RAIN_COUNT = 400;

    var RAIN_COLORS = [
        'rgba(0, 120, 212, 0.35)',
        'rgba(76, 175, 80, 0.30)',
        'rgba(156, 39, 176, 0.25)',
        'rgba(255, 152, 0, 0.25)',
        'rgba(233, 30, 99, 0.22)',
        'rgba(0, 188, 212, 0.30)',
    ];

    // Resize
    function resize() {
        var rect = canvas.parentElement.getBoundingClientRect();
        var dpr = window.devicePixelRatio || 1;
        W = rect.width;
        H = rect.height;

        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Theme detection
    function getMode() {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    // Stars (dark mode)
    function initStars() {
        particles = [];
        for (var i = 0; i < STAR_COUNT; i++) {
            particles.push(createStar());
        }
    }

    function createStar() {
        return {
            x: Math.random() * 2 - 1,
            y: Math.random() * 2 - 1,
            z: Math.random() * 1.5 + 0.2,
            baseSize: Math.random() * 1.8 + 0.4,
            brightness: Math.random() * 0.6 + 0.4,
            twinkleSpeed: Math.random() * 0.02 + 0.005,
            twinklePhase: Math.random() * Math.PI * 2,
        };
    }

    function drawStars(t) {
        ctx.clearRect(0, 0, W, H);

        var parallaxX = (mouse.x - 0.5) * 40;
        var parallaxY = (mouse.y - 0.5) * 40;

        var globalFade = spawnProgress;

        for (var i = 0; i < particles.length; i++) {
            var s = particles[i];

            s.z -= 0.002;
            if (s.z <= 0.05) {
                s.x = Math.random() * 2 - 1;
                s.y = Math.random() * 2 - 1;
                s.z = 1.5;
                s.brightness = Math.random() * 0.6 + 0.4;
            }

            var invZ = 1 / s.z;
            var pFactor = Math.max(0, 1.5 - s.z);
            var sx = W / 2 + s.x * W * 0.5 * invZ + parallaxX * pFactor;
            var sy = H / 2 + s.y * H * 0.5 * invZ + parallaxY * pFactor;

            if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;

            var zFade = Math.min(1, (1.5 - s.z) * 4) * Math.min(1, s.z * 5);

            var twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
            var alpha = s.brightness * (0.5 + twinkle * 0.5) * zFade * globalFade;

            var size = s.baseSize * invZ * 0.6;
            size = Math.min(size, 3.5);

            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            if (supportsP3) {
                ctx.fillStyle = 'color(display-p3 1 1 1 / ' + (alpha * 0.98) + ')';
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, ' + (alpha * 0.95) + ')';
            }
            ctx.fill();

            if (alpha > 0.6 && size > 1) {
                ctx.beginPath();
                ctx.arc(sx, sy, size * 3, 0, Math.PI * 2);
                if (supportsP3) {
                    ctx.fillStyle = 'color(display-p3 0.7 0.85 1 / ' + (alpha * 0.12) + ')';
                } else {
                    ctx.fillStyle = 'rgba(180, 210, 255, ' + (alpha * 0.08) + ')';
                }
                ctx.fill();
            }
        }
    }

    // Rain (light mode)
    function initRain() {
        raindrops = [];
        for (var i = 0; i < RAIN_COUNT; i++) {
            raindrops.push(createRaindrop());
        }
    }

    function createRaindrop() {
        return {
            x: Math.random() * 1.4 - 0.2,
            y: Math.random() * -1.5,
            speed: Math.random() * 3 + 2,
            length: Math.random() * 40 + 20,
            thickness: Math.random() * 2.0 + 1.2,
            color: RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)],
            depth: Math.random() * 0.7 + 0.3,
        };
    }

    function drawRain() {
        ctx.clearRect(0, 0, W, H);

        var angleOffset = (mouse.x - 0.5) * 0.35;
        var parallaxX = (mouse.x - 0.5) * 60;
        var parallaxY = (mouse.y - 0.5) * 30;

        var globalFade = spawnProgress;

        for (var i = 0; i < raindrops.length; i++) {
            var r = raindrops[i];

            r.y += r.speed * 0.008;

            if (r.y > 1.3) {
                r.y = Math.random() * -0.5 - 0.1;
                r.x = Math.random() * 1.4 - 0.2;
                r.color = RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)];
            }

            var pFactor = (r.depth - 0.3) / 0.7;
            var sx = r.x * W + parallaxX * pFactor;
            var sy = r.y * H + parallaxY * pFactor;

            var angle = Math.PI / 2;
            var dx = 0;
            var dy = r.length * r.depth;

            ctx.globalAlpha = globalFade;

            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + dx, sy + dy);
            ctx.strokeStyle = r.color;
            ctx.lineWidth = r.thickness * r.depth;
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.globalAlpha = 1.0;
        }
    }

    // Animation state
    var frameCount = 0;
    var spawnProgress = 0;
    var isInitialised = false;

    function loop() {
        frameCount++;

        if (isInitialised && spawnProgress < 1) {
            spawnProgress += 0.005;
            if (spawnProgress > 1) spawnProgress = 1;
        }

        var mode = getMode();

        if (mode !== currentMode) {
            currentMode = mode;
            if (mode === 'dark') {
                initStars();
            } else {
                initRain();
            }
        }

        if (mode === 'dark') {
            drawStars(frameCount);
        } else {
            drawRain();
        }

        raf = requestAnimationFrame(loop);
    }

    // Mouse tracking
    function onMouseMove(e) {
        var rect = canvas.parentElement.getBoundingClientRect();
        mouse.x = (e.clientX - rect.left) / rect.width;
        mouse.y = (e.clientY - rect.top) / rect.height;
    }

    function onTouchMove(e) {
        if (e.touches.length > 0) {
            var rect = canvas.parentElement.getBoundingClientRect();
            mouse.x = (e.touches[0].clientX - rect.left) / rect.width;
            mouse.y = (e.touches[0].clientY - rect.top) / rect.height;
        }
    }

    // Init
    function init() {
        var rect = canvas.parentElement.getBoundingClientRect();
        var initialW = rect.width;
        var scale = Math.max(0.3, Math.min(initialW / 1920, 1.2));
        STAR_COUNT = Math.floor(600 * scale);
        RAIN_COUNT = Math.floor(600 * scale);

        resize();
        currentMode = getMode();
        if (currentMode === 'dark') {
            initStars();
        } else {
            initRain();
        }
        loop();
        isInitialised = true;

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('touchmove', onTouchMove, { passive: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();