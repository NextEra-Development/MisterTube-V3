/* The four big switches flip on once when they come into view.
   Without this file, or with reduced motion, they are simply on. */
(function () {
    'use strict';

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                watcher.unobserve(entry.target);
                window.setTimeout(function () {
                    entry.target.checked = true;
                }, 500);
            }
        });
    }, { threshold: 0.7 });

    document.querySelectorAll('.big input').forEach(function (input) {
        if (input.getBoundingClientRect().top > window.innerHeight) {
            input.checked = false;
            watcher.observe(input);
        }
    });
}());
