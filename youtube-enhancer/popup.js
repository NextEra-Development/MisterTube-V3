// popup.js
// The popup only writes storage. content.js sees the change and applies it to
// the open YouTube tabs, without a reload.
'use strict';

const STATUS_UPDATE_DELAY = 2000;

const mainSwitch = document.getElementById('toggleSwitch');
const featureSwitches = [...document.querySelectorAll('.feature-toggle')];
const statusText = document.getElementById('statusText');
const gear = document.getElementById('openSettings');
const cards = document.getElementById('settings');
let statusTimer = null;

document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;
document.getElementById('currentYear').textContent = new Date().getFullYear();

function showStatus(message, state) {
    clearTimeout(statusTimer);
    statusText.textContent = message;
    statusText.dataset.state = state;
}

function showMainStatus() {
    const on = mainSwitch.checked;
    showStatus(on ? 'Extension is Active' : 'Extension is Inactive', on ? 'active' : 'inactive');
}

gear.addEventListener('click', () => {
    cards.hidden = !cards.hidden;
    gear.setAttribute('aria-expanded', String(!cards.hidden));
});

featureSwitches.forEach((input) => {
    input.addEventListener('change', async () => {
        await chrome.storage.sync.set({ [input.dataset.feature]: input.checked });
        const name = input.closest('.mt-card').querySelector('.mt-title').textContent;
        showStatus(`${name}: ${input.checked ? 'on' : 'off'}`, input.checked ? 'active' : 'inactive');
        statusTimer = setTimeout(showMainStatus, STATUS_UPDATE_DELAY);
    });
});

mainSwitch.addEventListener('change', async () => {
    featureSwitches.forEach((input) => { input.disabled = !mainSwitch.checked; });
    await chrome.storage.sync.set({ extensionEnabled: mainSwitch.checked });
    showMainStatus();
});

async function start() {
    const saved = await chrome.storage.sync.get(['extensionEnabled', ...featureSwitches.map((input) => input.dataset.feature)]);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const onYouTube = /^https?:\/\/(www\.)?youtube\.com/.test(tab?.url || '');

    mainSwitch.checked = saved.extensionEnabled !== false;
    mainSwitch.disabled = !onYouTube;
    featureSwitches.forEach((input) => {
        input.checked = saved[input.dataset.feature] !== false;
        input.disabled = !onYouTube || !mainSwitch.checked;
    });
    if (!onYouTube) {
        showStatus('Open YouTube to use this extension', 'warning');
        return;
    }
    showMainStatus();
    // A tab that was open before MisterTube was installed or updated has no working content script yet.
    chrome.tabs.sendMessage(tab.id, { action: 'ping' }).catch(() => showStatus('Refresh this YouTube tab once', 'warning'));
}

start().catch((error) => {
    console.error('MisterTube popup:', error);
    [mainSwitch, ...featureSwitches].forEach((input) => { input.disabled = true; });
    showStatus('Error accessing tab information', 'error');
});
