// The demo on the website must stay true to the real popup.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('the website uses the popup stylesheet unchanged', () => {
    assert.strictEqual(read('site/public/assets/popup.v1.css'), read('youtube-enhancer/popup_styles.css'));
});

test('the demo shows the popup names and the extension version', () => {
    const names = (html) => [...html.matchAll(/class="mt-title"[^>]*>([^<]+)</g)].map((match) => match[1]);
    const page = read('site/public/index.html');
    assert.ok(names(page).length === 5);
    assert.deepStrictEqual(names(page), names(read('youtube-enhancer/popup.html')));
    assert.ok(page.includes(`>v${JSON.parse(read('youtube-enhancer/manifest.json')).version}<`));
});
