/**
 * Navbar + Hero Slide-up Effect
 */

(function () {
    var header = document.querySelector('.site-header');
    var hero = document.querySelector('.hero');
    if (!header || !hero) return;

    var HERO_HIDE_DISTANCE = 300;

    function update() {
        var isWide = window.innerWidth >= 1024;
        var scrollY = window.scrollY;
        var heroHeight = window.innerHeight;

        // Hero上滑
        if (isWide && scrollY > 0) {
            var progress = Math.min(scrollY / heroHeight, 1);
            var heroScroll = progress * HERO_HIDE_DISTANCE;
            hero.style.transform = 'translateY(-' + heroScroll + 'px)';
            hero.style.opacity = Math.max(0.3, 1 - progress * 0.7);
        } else {
            hero.style.transform = '';
            hero.style.opacity = '';
        }

        // Header
        if (isWide) {
            var targetTop = Math.max(16, (heroHeight + 80) - scrollY);
            header.style.top = targetTop + 'px';
            header.className = targetTop <= 16 ? 'site-header floating' : 'site-header';
        }
    }

    // 原生scroll事件，不用Lenis
    window.addEventListener('scroll', function() {
        requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener('resize', update);

    update();
})();