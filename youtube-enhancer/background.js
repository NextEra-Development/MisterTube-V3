// background.js – MV3 service worker (port of MisterTube-V2 background.js)
// Seeds defaults once (never overwrites existing settings). Switches need no
// message from here: content.js sees every storage change by itself.
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.get(['extensionEnabled', 'vid', 'subsComment', 'sblock', 'thumbnails'], (current) => {
        if (chrome.runtime.lastError) {
            console.warn('MisterTube: could not read settings:', chrome.runtime.lastError.message);
            return;
        }
        const defaults = {};
        if (current.extensionEnabled === undefined) defaults.extensionEnabled = true;
        if (current.vid === undefined) defaults.vid = true;
        // Comments stay visible by default; user opts in via Disable Comments.
        if (current.subsComment === undefined) defaults.subsComment = false;
        if (current.sblock === undefined) defaults.sblock = true;
        if (current.thumbnails === undefined) defaults.thumbnails = true;
        if (Object.keys(defaults).length === 0) return;
        chrome.storage.sync.set(defaults, () => {
            if (chrome.runtime.lastError) {
                console.warn('MisterTube: could not write defaults:', chrome.runtime.lastError.message);
            } else {
                console.log('MisterTube initialized with default settings');
            }
        });
    });
});
