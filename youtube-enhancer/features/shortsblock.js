// features/shortsblock.js

(function() {
    'use strict';

    let initTimer = null;
    let feedObserver = null;
    const hiddenElements = new Map();

    function init() {
        console.log('MisterTube: Initializing shortsblock feature');

        // Add delay to ensure page state is ready
        initTimer = setTimeout(() => {
            initTimer = null;
            // Following a link inside YouTube loads no new page. Its own event is the only sign:
            // a content script cannot see the page's history.pushState calls.
            document.addEventListener('yt-navigate-finish', checkForShortsUrl);
            window.addEventListener('popstate', checkForShortsUrl);
            checkForShortsUrl();
            hideShortsInFeed();
        }, 300); // 300ms delay to catch late redirects

        return cleanup;
    }

    // Remember original inline styles so cleanup can restore them exactly.
    function hideElement(el, props) {
        let originals = hiddenElements.get(el);
        if (!originals) {
            originals = new Map();
            hiddenElements.set(el, originals);
        }
        Object.entries(props).forEach(([prop, value]) => {
            if (!originals.has(prop)) originals.set(prop, el.style.getPropertyValue(prop));
            el.style.setProperty(prop, value, 'important');
        });
    }

    // (Homepage + search + suggested) — CSS alone can't catch YouTube's SPA
    // re-renders, so sweep for Shorts nodes that appear lazily and hide them.
    function hideShortsInFeed() {
        // Hide guide entry + collapse its gap
        document.querySelectorAll('#guide ytd-guide-entry-renderer, #guide tp-yt-paper-item').forEach(el => {
            const link = el.querySelector('a[href="/feed/shorts"]');
            if (el.getAttribute('aria-label') === 'Shorts' || link) {
                hideElement(el, {
                    display: 'none',
                    margin: '0',
                    padding: '0',
                    height: '0',
                    'min-height': '0'
                });
            }
        });
        const guide = document.getElementById('guide');
        if (guide) hideElement(guide, { gap: '0' });

        // Hide homepage shelves + grid cards that link to /shorts/
        document.querySelectorAll('ytd-rich-item-renderer, ytd-video-renderer, ytd-rich-shelf-renderer').forEach(el => {
            const shortsLink = el.querySelector('a[href*="/shorts/"]');
            if (shortsLink) {
                hideElement(el, { display: 'none' });
            }
        });

        if (!feedObserver && document.body) {
            feedObserver = new MutationObserver(hideShortsInFeed);
            feedObserver.observe(document.body, { childList: true, subtree: true });
        }
    }

    // A full load of the homepage, so the Short also stops playing.
    function checkForShortsUrl() {
        if (window.location.pathname.startsWith('/shorts/')) {
            window.location.replace('/');
        }
    }

    // Cleanup function for when feature is disabled
    function cleanup() {
        console.log('MisterTube: Cleaning up shortsblock feature');
        if (initTimer !== null) {
            clearTimeout(initTimer);
            initTimer = null;
        }
        if (feedObserver) {
            feedObserver.disconnect();
            feedObserver = null;
        }
        hiddenElements.forEach((originals, el) => {
            originals.forEach((value, prop) => {
                if (value === '') el.style.removeProperty(prop);
                else el.style.setProperty(prop, value);
            });
        });
        hiddenElements.clear();
        document.removeEventListener('yt-navigate-finish', checkForShortsUrl);
        window.removeEventListener('popstate', checkForShortsUrl);
    }

    // Register with MisterTube
    window.youtubeEnhancer = window.youtubeEnhancer || {};
    window.youtubeEnhancer.sblock = {
        init: init
    };
})();
