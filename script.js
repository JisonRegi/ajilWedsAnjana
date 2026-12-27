(function () {
  var $ = function (s) { return document.querySelector(s); };

  // The sealed file. Everything behind it waits until the guest opens it.
  var root = document.documentElement;
  var behind = document.querySelectorAll('.hero, main, .close');
  var guest = (new URLSearchParams(location.search).get('to') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (guest) $('#guest').textContent = guest;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  behind.forEach(function (el) { el.inert = true; });

  function open() {
    if (!root.classList.contains('sealed')) return;
    window.scrollTo(0, 0);
    behind.forEach(function (el) { el.inert = false; });
    root.classList.add('opening');
    setTimeout(function () { root.classList.remove('sealed'); }, 700); // the hero starts as the file parts
    setTimeout(function () { root.classList.remove('opening'); }, 1800);
    drift();
  }
  $('#gate').addEventListener('click', open); // the seal, or anywhere else on the cover

  // Nobody tapped? Open by itself, counting only while the guest can see the page
  var OPEN_AFTER = 3500;
  var opener;
  function waitToOpen() {
    clearTimeout(opener);
    if (!document.hidden) opener = setTimeout(open, OPEN_AFTER);
  }
  document.addEventListener('visibilitychange', waitToOpen);
  waitToOpen();

  // Then drift slowly down the page until the guest touches, scrolls, clicks or presses a key
  var DRIFT_AFTER = 3500;  // time to take in the first screen
  var DRIFT_SPEED = 40;    // pixels a second
  function drift() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var signs = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    var stopped = false, at = 0, last = 0;

    function stop() {
      stopped = true;
      signs.forEach(function (s) { window.removeEventListener(s, stop, true); });
    }
    function step(now) {
      if (stopped) return;
      // Moved by something else, such as the scroll bar: the guest has taken over
      if (Math.abs(window.scrollY - at) > 4) return stop();
      at += DRIFT_SPEED * Math.min(now - last, 50) / 1000;
      last = now;
      var end = root.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.min(at, end));
      if (at >= end) return stop();
      requestAnimationFrame(step);
    }

    signs.forEach(function (s) { window.addEventListener(s, stop, { capture: true, passive: true }); });
    setTimeout(function () {
      requestAnimationFrame(function (now) { last = now; step(now); });
    }, DRIFT_AFTER);
  }

  // Live countdown to 11.00 AM India time (05.30 UTC), correct wherever the guest is
  var start = Date.UTC(2027, 0, 25, 5, 30);
  var dayEnd = Date.UTC(2027, 0, 25, 18, 30); // midnight in India
  var board = $('#board');

  function show(id, value) {
    var el = $('#t-' + id);
    var text = String(value).padStart(2, '0');
    while (el.children.length > text.length || el.firstChild && el.firstChild.nodeType === 3) el.removeChild(el.firstChild);
    while (el.children.length < text.length) el.appendChild(document.createElement('b'));
    for (var i = 0; i < text.length; i++) {
      var digit = el.children[i];
      if (digit.textContent === text[i]) continue;
      digit.textContent = text[i];
      digit.classList.remove('roll');
      void digit.offsetWidth; // restart the roll
      digit.classList.add('roll');
    }
  }

  function tick() {
    var now = Date.now();
    var left = Math.ceil((start - now) / 1000);
    if (left > 0) {
      show('d', Math.floor(left / 86400));
      show('h', Math.floor(left / 3600) % 24);
      show('m', Math.floor(left / 60) % 60);
      show('s', left % 60);
      setTimeout(tick, (start - now) % 1000 || 1000);
    } else {
      board.classList.add('done');
      $('#board-title').textContent = now < dayEnd ? 'Today is the day' : 'Married on 25 January 2027';
    }
    board.hidden = false;
  }
  tick();

  // Scroll animation. Skipped, with everything visible, if the guest prefers less motion.
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    document.querySelectorAll('.stamp, .words > *, .exhibits h2, .tap, figure, .list-head, .board, .list li, .save, .rsvp h2, .rsvp .lead, .rsvp form, .joy, .sharing, #share')
      .forEach(function (el) { el.classList.add('rv'); });
    document.documentElement.classList.add('anim');

    var watch = function (selector, className, options) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add(className); io.unobserve(e.target); }
        });
      }, options);
      document.querySelectorAll(selector).forEach(function (el) { io.observe(el); });
    };
    watch('.rv, .sheet', 'in', { threshold: 0.12 });
    watch('.tape', 'in', { threshold: 1 });
    watch('.scales', 'weigh', { threshold: 0.6 });

    [['.hero', 10, 3], ['.close', 7, 0]].forEach(function (p) {
      var box = document.createElement('div');
      box.className = 'petals';
      box.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < p[1]; i++) {
        var petal = document.createElement('i');
        petal.style.left = (i + Math.random()) / p[1] * 100 + '%';
        petal.style.animationDelay = p[2] + Math.random() * 10 + 's';
        petal.style.animationDuration = 9 + Math.random() * 6 + 's';
        petal.style.scale = 0.6 + Math.random() * 0.6;
        box.appendChild(petal);
      }
      $(p[0]).appendChild(box);
    });
  }

  // Photos open full screen: arrows, swipe or arrow keys to move, and close, Esc or the phone's back button to leave
  var viewer = $('#viewer');
  if (viewer.showModal) {
    var big = $('#v-img'), shots = [].slice.call(document.querySelectorAll('.photos img')), at = 0;

    var look = function (n) {
      at = (n + shots.length) % shots.length;
      big.src = shots[at].src;
      big.alt = shots[at].alt;
      big.classList.remove('turn');
      void big.offsetWidth; // restarts the fade
      big.classList.add('turn');
      $('#v-cap').textContent = shots[at].closest('figure').querySelector('figcaption').textContent + ', ' + (at + 1) + ' of ' + shots.length;
    };
    shots.forEach(function (img, n) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'zoom';
      button.setAttribute('aria-haspopup', 'dialog');
      img.parentNode.insertBefore(button, img);
      button.appendChild(img);
      button.addEventListener('click', function () {
        look(n);
        root.classList.add('viewing');
        viewer.showModal();
        history.pushState({ viewer: true }, '');
      });
    });
    $('#tap').hidden = false;

    $('#v-prev').addEventListener('click', function () { look(at - 1); });
    $('#v-next').addEventListener('click', function () { look(at + 1); });
    $('#v-close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') look(at - 1);
      if (e.key === 'ArrowRight') look(at + 1);
    });
    viewer.addEventListener('close', function () {
      root.classList.remove('viewing');
      if (history.state && history.state.viewer) history.back();
    });
    window.addEventListener('popstate', function () { if (viewer.open) viewer.close(); });

    var from = null;
    viewer.addEventListener('touchstart', function (e) {
      from = e.touches.length === 1 ? e.touches[0] : null; // two fingers are zooming, not swiping
    }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (!from || (window.visualViewport && window.visualViewport.scale > 1.05)) return;
      var x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) look(at + (x < 0 ? 1 : -1));
    }, { passive: true });
  }

  // RSVP: saves each reply through a Google Form into the couple's private Google Sheet
  var RSVP_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSdG_RgoJuZ6yGcwpQ5U9Ym8KLw__sdtiR4YaGIV3zfrmtLmEQ/formResponse';
  var RSVP_FIELDS = { name: 'entry.1916548827', attending: 'entry.1274859252', guests: 'entry.914917041' };
  var reply = $('#reply'), nameBox = $('#r-name'), party = $('#r-party'), count = $('#r-count');
  if (guest) nameBox.value = guest;

  function change(by) {
    count.value = Math.min(50, Math.max(1, (parseInt(count.value, 10) || 1) + by));
  }
  $('#r-less').addEventListener('click', function () { change(-1); });
  $('#r-more').addEventListener('click', function () { change(1); });
  nameBox.addEventListener('input', function () { nameBox.setCustomValidity(''); });
  reply.addEventListener('change', function () {
    party.hidden = count.disabled = reply.elements.attending.value === 'No';
  });
  reply.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = nameBox.value.replace(/\s+/g, ' ').trim();
    if (!name) {
      nameBox.setCustomValidity('Please enter your name');
      nameBox.reportValidity();
      return;
    }
    var coming = reply.elements.attending.value === 'Yes';
    var answer = new URLSearchParams();
    answer.set(RSVP_FIELDS.name, name);
    answer.set(RSVP_FIELDS.attending, coming ? 'Yes' : 'No');
    answer.set(RSVP_FIELDS.guests, coming ? Number(count.value) : 0);

    var send = $('#r-send'), sent = $('#r-sent');
    send.disabled = true;
    send.textContent = 'Sending…';
    sent.textContent = '';
    // Google does not let a page read its answer, so only a lost connection shows up as an error
    fetch(RSVP_FORM, { method: 'POST', mode: 'no-cors', body: answer }).then(function () {
      reply.hidden = $('.rsvp .lead').hidden = true;
      sent.className = 'sent done';
      sent.textContent = coming ? 'Thank you. We look forward to seeing you!' : 'Thank you for letting us know. You will be missed!';
    }, function () {
      send.disabled = false;
      send.textContent = 'Send reply';
      sent.textContent = 'Your reply was not sent. Please check your internet connection and try again.';
    });
  });
  $('#rsvp').hidden = false;

  // Share on WhatsApp
  var share = document.getElementById('share');
  var url = location.origin + location.pathname; // never passes on another guest's name
  var text = 'Adv. Ajil David John with Adv. Anjana P Thomas\nMonday, 25 January 2027, 11.00 AM, Kaipattoor';
  share.href = 'https://wa.me/?text=' + encodeURIComponent(text + '\n' + url);
  share.hidden = false;
})();
