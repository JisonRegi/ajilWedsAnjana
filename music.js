/* Soft music-box version of the opening of J. S. Bach's "Jesu, Joy of Man's Desiring" (1723,
   public domain). It is played from the notes below, so there is no recording to license. */
window.weddingMusic = (function () {
  // Triplets, three groups to a bar. "-" is a rest.
  var tune = ('G4 G4 A4 B4 D5 C5 C5 E5 D5  D5 G5 F#5 G5 D5 B4 G4 A4 B4  C5 D5 E5 D5 C5 B4 A4 B4 G4  ' +
    'F#4 G4 A4 D4 F#4 A4 C5 B4 A4  B4 G4 A4 B4 D5 C5 C5 E5 D5  D5 G5 F#5 G5 D5 B4 G4 A4 B4  ' +
    'E5 D5 C5 B4 A4 G4 D4 G4 F#4').split(/\s+/);
  // One bass note and two inner notes for each group
  var harmony = ('G2 D3 B3|B2 D3 G3|C3 G3 C4  B2 D3 G3|G2 D3 B3|E3 G3 B3  C3 G3 C4|B2 D3 G3|A2 E3 C4  ' +
    'D3 F#3 A3|D3 F#3 A3|F#2 D3 A3  G2 D3 B3|B2 D3 G3|C3 G3 C4  B2 D3 G3|G2 D3 B3|E3 G3 B3  ' +
    'C3 E3 A3|D3 G3 B3|D2 D3 A3').split(/\s{2,}|\|/).map(function (c) { return c.split(' '); });
  var beat = 1.02;               // seconds for each group of three
  var beats = harmony.length * 2; // played twice, the second time an octave higher
  var length = beats * beat + 5;

  var steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(note, octaves) {
    var midi = steps[note[0]] + (note[1] === '#' ? 1 : 0) + 12 * (+note.slice(-1) + 1 + (octaves || 0));
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  var rate = 22050;

  // Works out the whole tune as sound samples. Much quicker than letting the browser render it.
  function compose() {
    var dry = new Float32Array(Math.ceil(length * rate));

    function tone(freq, at, level, decay, attack) {
      var from = Math.round(at * rate), count = Math.min(Math.round(decay * rate), dry.length - from);
      var rise = Math.max(1, attack * rate);
      var fade = Math.pow(0.0004, 1 / (decay * rate)); // near silence by the end of the note
      var w = 2 * Math.PI * freq / rate, k = 2 * Math.cos(w);
      var y1 = -Math.sin(w), y2 = -Math.sin(2 * w), env = level;
      for (var i = 0; i < count; i++) {
        var y = k * y1 - y2; // next point on a sine wave
        y2 = y1; y1 = y;
        dry[from + i] += y * env * (i < rise ? i / rise : 1);
        env *= fade;
      }
    }
    function pluck(freq, at, level) {
      tone(freq, at, level, 1.7, 0.004);
      tone(freq * 2, at, level * 0.28, 0.9, 0.003);
      tone(freq * 5.4, at, level * 0.07, 0.18, 0.002);
    }

    for (var pass = 0; pass < 2; pass++) {
      var start = 0.1 + pass * harmony.length * beat;
      tune.forEach(function (n, i) {
        if (!pass && i === 0) return; // the piece opens on a rest
        pluck(hz(n, pass), start + i * beat / 3, (i % 3 ? 0.2 : 0.26) * (pass ? 0.75 : 1));
      });
      harmony.forEach(function (c, i) {
        tone(hz(c[0]), start + i * beat, 0.26, 1.9, 0.02);
        tone(hz(c[1]), start + i * beat, 0.07, 1.8, 0.08);
        tone(hz(c[2]), start + i * beat, 0.07, 1.8, 0.08);
      });
    }
    var end = 0.1 + beats * beat;
    ['G2', 'D3', 'B3', 'G4', 'B4', 'G5'].forEach(function (n, i) { pluck(hz(n), end + i * 0.09, 0.16); });

    // A little room echo
    var out = new Float32Array(dry.length);
    [0.0297, 0.0371, 0.0411, 0.0437].forEach(function (seconds) {
      var gap = Math.round(seconds * rate), line = new Float32Array(gap), p = 0;
      for (var i = 0; i < dry.length; i++) {
        var echo = line[p];
        line[p] = dry[i] + echo * 0.78;
        out[i] += echo * 0.07;
        if (++p === gap) p = 0;
      }
    });
    for (var i = 0; i < out.length; i++) out[i] = (out[i] + dry[i]) * 0.75;
    return out;
  }

  var ctx, gain, wanted = false, started = false;

  // Prepared while the sealed cover is showing, so it is ready when the guest taps
  var samples;
  function prepare() { return samples || (samples = compose()); }
  window.addEventListener('load', function () { setTimeout(prepare, 600); });

  // Must be called from a tap: phones refuse to play sound before one
  function play() {
    var Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    wanted = true;
    if (!ctx) {
      ctx = new Audio();
      gain = ctx.createGain();
      gain.gain.value = 0.8;
      gain.connect(ctx.destination);
    }
    ctx.resume();
    if (!started) {
      started = true;
      var notes = prepare();
      var buffer = ctx.createBuffer(1, notes.length, rate);
      buffer.getChannelData(0).set(notes);
      var source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
    }
    return true;
  }
  function stop() { wanted = false; if (ctx) ctx.suspend(); }

  // Go quiet when the guest leaves the page or locks the phone
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (wanted) ctx.resume();
  });

  return { play: play, stop: stop, compose: compose, state: function () { return ctx ? ctx.state : 'none'; } };
})();
