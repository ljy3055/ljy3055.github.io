/**
 * Smooth Scroll Implementation using Lenis
 * Provides momentum-based scrolling for a premium feel.
 */

(function () {
    // Initialize Lenis with optimized parameters for smoother, longer scroll
    const lenis = new Lenis({
        duration: 1.8,           // 增加滚动时长，惯性更强
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1.5,       // 增加鼠标滚轮灵敏度
        touchMultiplier: 2.5,       // 增加触屏灵敏度
        smoothTouch: true,          // 启用触屏平滑
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Synchronize with anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || !targetId.startsWith('#') || targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                lenis.scrollTo(targetElement, {
                    offset: -100,
                    duration: 1.2,
                });
            }
        });
    });

    // Scroll indicator interaction
    const scrollIndicator = document.querySelector('.hero__scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const articles = document.querySelector('#articles');
            if (articles) {
                lenis.scrollTo(articles, {
                    offset: -100,
                    duration: 1.2,
                });
            }
        });
    }

    // Expose lenis globally
    window.lenis = lenis;
})();