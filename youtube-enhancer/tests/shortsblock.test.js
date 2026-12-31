// youtube-enhancer/tests/shortsblock.test.js
// stdlib node:test only, hand-rolled DOM stub. No deps.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FEATURES = path.join(__dirname, '..', 'features');

function load(pathname) {
  const listeners = {};
  const visits = [];
  const target = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: (type) => { delete listeners[type]; }
  };
  const window = { ...target, location: { pathname, replace: (url) => visits.push(url) } };
  const document = { ...target, body: null, getElementById: () => null, querySelectorAll: () => [] };
  vm.runInNewContext(fs.readFileSync(path.join(FEATURES, 'shortsblock.js'), 'utf8'), {
    window, document, console: { log() {} }, setTimeout: (fn) => { fn(); return 1; }, clearTimeout() {}
  });
  return { cleanup: window.youtubeEnhancer.sblock.init(), window, listeners, visits };
}

describe('shortsblock', () => {
  it('sends a Shorts address to the homepage, every time', () => {
    assert.deepEqual(load('/shorts/abcdefghijk').visits, ['/']);
    assert.deepEqual(load('/shorts/abcdefghijk').visits, ['/']);
    assert.deepEqual(load('/watch').visits, []);
  });

  it('also catches a Shorts link followed inside YouTube, until it is switched off', () => {
    const page = load('/results');
    page.window.location.pathname = '/shorts/abcdefghijk';
    page.listeners['yt-navigate-finish']();
    assert.deepEqual(page.visits, ['/']);
    page.cleanup();
    assert.deepEqual(Object.keys(page.listeners), []);
  });
});

describe('feature styles', () => {
  it('only apply while their switch is on', () => {
    const switches = { 'shortsblock.css': 'sblock', 'subs-comment.css': 'subsComment', 'vidplayer.css': 'vid' };
    for (const [file, feature] of Object.entries(switches)) {
      const css = fs.readFileSync(path.join(FEATURES, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{/g, '');
      for (const [, selectors] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
        for (const selector of selectors.split(/,(?![^(]*\))/).map((part) => part.trim())) {
          const own = selector === ':root' || selector.startsWith('.youtube-enhancer-');
          assert.ok(own || selector.startsWith(`body.youtube-enhancer-enabled.youtube-enhancer-feature-${feature}`), `${file}: ${selector}`);
        }
      }
    }
  });
});
