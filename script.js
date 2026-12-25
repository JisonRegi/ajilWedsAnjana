(function () {
  var $ = function (s) { return document.querySelector(s); };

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
    document.querySelectorAll('.stamp, .words > *, .exhibits h2, figure, .list-head, .board, .list li, .save, .joy, .sharing, #share')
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

  // Native share sheet on phones, WhatsApp link everywhere else
  var share = document.getElementById('share');
  var url = location.href.split('#')[0];
  var text = 'Adv. Ajil David John with Adv. Anjana P Thomas\nMonday, 25 January 2027, 11.00 AM, Kaipattoor';
  share.href = 'https://wa.me/?text=' + encodeURIComponent(text + '\n' + url);
  share.hidden = false;
  share.addEventListener('click', function (e) {
    if (!navigator.share) return;
    e.preventDefault();
    navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
  });
})();
