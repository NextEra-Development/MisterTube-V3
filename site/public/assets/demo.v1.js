/* The MisterTube demo. demo.css does the switching; this file adds what needs a script:
   the gear, the player buttons, the popup's status line and one spoken line per change.
   Names, status texts and rules follow the extension's own popup.js and vidplayer.js. */
(function () {
    'use strict';

    var demo = document.querySelector('.mt-demo');
    if (!demo) {
        return;
    }

    function one(selector) {
        return demo.querySelector(selector);
    }

    var LENGTH = 80;
    var main = one('#mt-main');
    var vidplayz = one('#mt-vidplayz');
    var features = Array.prototype.slice.call(demo.querySelectorAll('.mt-card input'));
    var pages = Array.prototype.slice.call(demo.querySelectorAll('.mt-tabs input'));
    var status = one('.mt-status');
    var say = one('.mt-site .mt-say');
    var toast = one('.mt-toast');
    var gear = one('.mt-gear');
    var cards = one('.mt-cards');
    var play = one('.mt-play');
    var speedButton = one('.mt-speed');
    var speeds = one('.mt-speeds');
    var focusButton = one('.mt-focus');
    var speed = 1;
    var time = 0;
    var clock = null;
    var statusTimer = null;
    var toastTimer = null;

    var lines = {
        'mt-shorts': ['Shorts, the side menu and the time stamps are gone.', 'Shorts, the side menu and the time stamps are back.'],
        'mt-frames': ['The video pictures are now plain frames from the videos.', 'The designed pictures are back.'],
        'mt-comments': ['The comments are gone.', 'The comments are back.'],
        'mt-vidplayz': ['The player is wide and the suggestions are gone. Speed and Focus mode are in the player.', 'The suggestions are back and the player has its old size.']
    };

    function on(input) {
        return main.checked && input.checked;
    }

    function openPage() {
        return pages.filter(function (page) { return page.checked; })[0].id;
    }

    function open(id) {
        one('#' + id).checked = true;
    }

    function showStatus(text, active) {
        window.clearTimeout(statusTimer);
        status.textContent = text;
        status.dataset.state = active ? 'active' : 'inactive';
    }

    function showMainStatus() {
        showStatus(main.checked ? 'Extension is Active' : 'Extension is Inactive', main.checked);
    }

    function showToast(text) {
        window.clearTimeout(toastTimer);
        toast.textContent = text;
        toast.classList.add('is-shown');
        toastTimer = window.setTimeout(function () {
            toast.classList.remove('is-shown');
        }, 3000);
    }

    function setFocus(active) {
        demo.classList.toggle('is-focus', active);
        focusButton.setAttribute('aria-pressed', String(active));
    }

    function closeSpeeds() {
        speeds.hidden = true;
        speedButton.setAttribute('aria-expanded', 'false');
    }

    /* Focus mode and the speed menu leave together with VidPlayz */
    function afterSwitch(input) {
        if (!on(vidplayz)) {
            setFocus(false);
            closeSpeeds();
            toast.classList.remove('is-shown');
        } else if (input === vidplayz || input === main) {
            showToast('MisterTube is on');
        }
    }

    features.forEach(function (input) {
        input.disabled = !main.checked;
        input.addEventListener('change', function () {
            var name = input.closest('.mt-card').querySelector('.mt-title').textContent;
            var watching = openPage() === 'mt-on-video' || openPage() === 'mt-on-list';
            /* Show the page where this switch does its work */
            if (input.id === 'mt-comments' || input === vidplayz) {
                if (!watching) {
                    open('mt-on-video');
                }
            } else {
                open('mt-on-home');
                setPlaying(false);
            }
            showStatus(name + ': ' + (input.checked ? 'on' : 'off'), input.checked);
            statusTimer = window.setTimeout(showMainStatus, 2000);
            say.textContent = lines[input.id][input.checked ? 0 : 1];
            afterSwitch(input);
        });
    });

    main.addEventListener('change', function () {
        features.forEach(function (input) {
            input.disabled = !main.checked;
        });
        showMainStatus();
        say.textContent = main.checked ? 'Your switches work again.' : 'Everything is off. The page is as it was.';
        afterSwitch(main);
    });

    pages.forEach(function (page) {
        page.addEventListener('change', function () {
            var blocked = page.id === 'mt-on-short' && on(one('#mt-shorts'));
            setFocus(false);
            closeSpeeds();
            if (page.id === 'mt-on-home' || page.id === 'mt-on-short') {
                setPlaying(false);
            }
            if (blocked) {
                open('mt-on-home');
                one('#mt-on-home').focus();
                say.textContent = 'That was a Shorts address. Shortz Block opened the home page instead.';
            } else if (page.id === 'mt-on-list' && on(vidplayz)) {
                say.textContent = 'On a playlist page the suggestions stay, so you can reach the list.';
            } else {
                say.textContent = { 'mt-on-home': 'The home page.', 'mt-on-video': 'A video page.', 'mt-on-list': 'A video from a playlist.', 'mt-on-short': 'A Short.' }[page.id];
            }
        });
    });

    gear.disabled = false;
    gear.addEventListener('click', function () {
        cards.hidden = !cards.hidden;
        gear.setAttribute('aria-expanded', String(!cards.hidden));
    });

    /* The drawn player */
    function clockText(seconds) {
        var whole = Math.floor(seconds);
        return Math.floor(whole / 60) + ':' + ('0' + whole % 60).slice(-2);
    }

    function showTime() {
        one('.mt-clock').textContent = clockText(time) + ' / ' + clockText(LENGTH);
        one('.mt-line i').style.width = time / LENGTH * 100 + '%';
    }

    function setSpeed(value) {
        speed = value;
        speedButton.textContent = value + 'x';
        speedButton.setAttribute('aria-label', 'Speed, now ' + value + 'x');
        Array.prototype.forEach.call(speeds.children, function (button) {
            button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === value));
        });
        one('.mt-film').getAnimations({ subtree: true }).forEach(function (animation) {
            animation.playbackRate = value;
        });
    }

    function setPlaying(playing) {
        window.clearInterval(clock);
        demo.classList.toggle('is-playing', playing);
        play.setAttribute('aria-label', playing ? 'Pause the drawn video' : 'Play the drawn video');
        if (playing) {
            setSpeed(speed);
            clock = window.setInterval(function () {
                time += 0.25 * speed;
                if (time >= LENGTH) {
                    time = 0;
                    setPlaying(false);
                }
                showTime();
            }, 250);
        }
    }

    [play, speedButton, focusButton].forEach(function (button) {
        button.disabled = false;
    });

    play.addEventListener('click', function () {
        setPlaying(!demo.classList.contains('is-playing'));
    });

    focusButton.addEventListener('click', function () {
        var active = !demo.classList.contains('is-focus');
        setFocus(active);
        showToast(active ? 'Focus mode enabled' : 'Focus mode disabled');
        say.textContent = active ? 'Focus mode: the page around the video is dark.' : 'Focus mode is off.';
    });

    speedButton.addEventListener('click', function () {
        speeds.hidden = !speeds.hidden;
        speedButton.setAttribute('aria-expanded', String(!speeds.hidden));
        if (!speeds.hidden) {
            speeds.querySelector('[aria-pressed="true"]').focus();
        }
    });

    speeds.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (button) {
            setSpeed(Number(button.dataset.speed));
            closeSpeeds();
            speedButton.focus();
            showToast('Speed: ' + button.dataset.speed + 'x');
            say.textContent = 'The video plays at ' + button.dataset.speed + 'x.';
        }
    });

    document.addEventListener('click', function (event) {
        if (!event.target.closest('.mt-speed, .mt-speeds')) {
            closeSpeeds();
        }
    });

    demo.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !speeds.hidden) {
            closeSpeeds();
            speedButton.focus();
        }
    });

    showTime();
}());
