(function () {
  'use strict';
  var BOOKS = window.BOOKS || [];
  var STORE_KEY = 'kody.done.v1';
  var done = load();

  function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(done)); } catch (e) {} }
  function key(b, l) { return 'b' + b + 'l' + l; }
  function isDone(b, l) { return !!done[key(b, l)]; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(id) { return document.getElementById(id); }
  var app = el('app');

  function bookById(id) { for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id === id) return BOOKS[i]; return null; }
  function countDone(b) {
    var n = 0;
    for (var i = 0; i < b.lessons.length; i++) if (isDone(b.id, b.lessons[i].id)) n++;
    return n;
  }
  var ORDER = [];
  BOOKS.forEach(function (b) { b.lessons.forEach(function (l) { ORDER.push({ b: b.id, l: l.id }); }); });
  function step(bid, lid, dir) {
    for (var i = 0; i < ORDER.length; i++) {
      if (ORDER[i].b === bid && ORDER[i].l === lid) {
        var n = ORDER[i + dir];
        return n || null;
      }
    }
    return null;
  }
  function totalLessons() { return ORDER.length; }
  function totalDone() {
    var n = 0;
    BOOKS.forEach(function (b) { n += countDone(b); });
    return n;
  }

  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function arNum(n) { return String(n).split('').map(function (d) { return AR[+d] || d; }).join(''); }
  function fixDigits(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.')
      .replace(/\u066C/g, '');
  }

  var LOGO = '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">' +
    '<rect width="100" height="100" rx="26" fill="#0E7C6B"/>' +
    '<path d="M34 26 L58 50 L34 74" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M64 62 L78 62" stroke="#F2A93B" stroke-width="10" stroke-linecap="round"/></svg>';

  function header(title, sub, backHash) {
    var lead = backHash === null
      ? '<div class="back logo" aria-hidden="true">' + LOGO + '</div>'
      : '<button class="back" id="backBtn" aria-label="رجوع">›</button>';
    return '<div class="top"><div class="top-in">' + lead +
      '<div style="min-width:0"><div class="top-title">' + esc(title) + '</div>' +
      (sub ? '<div class="top-sub">' + esc(sub) + '</div>' : '') + '</div>' +
      '</div></div>';
  }
  function bindBack(backHash) {
    var b = el('backBtn');
    if (!b) return;
    b.addEventListener('click', function () {
      if (backHash === null) { location.hash = '#/'; }
      else if (history.length > 1) { history.back(); }
      else { location.hash = backHash; }
    });
  }

  function renderHome() {
    var cards = BOOKS.map(function (b, i) {
      var d = countDone(b);
      var pct = Math.round(100 * d / b.lessons.length);
      return '<a class="bookcard" href="#/b/' + b.id + '">' +
        '<div class="bicon" style="background:' + b.color + '">' + b.icon + '</div>' +
        '<div class="bmain">' +
        '<div class="bnum">الكتاب ' + arNum(i + 1) + ' · ' + arNum(b.lessons.length) + ' درس</div>' +
        '<div class="btitle">' + esc(b.title) + '</div>' +
        '<div class="bsub">' + esc(b.sub) + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%;background:' + b.color + '"></i></div>' +
        '</div></a>';
    }).join('');

    app.innerHTML = header('كودي', 'تعلّم بايثون بالعربي', null) +
      '<div class="wrap">' +
      '<div class="hero">' +
      '<div class="mark">' + LOGO + '</div>' +
      '<h1>كودي</h1>' +
      '<p class="tag">أربع كتب بتعلّمك <b>بايثون</b> بالعربي. كل كود في الكتاب بتجرّبه على موبايلك في نفس اللحظة.</p>' +
      '<div class="meta">مجاني · من غير تحميل · من غير حساب</div>' +
      '</div>' +
      '<div class="books">' + cards + '</div>' +
      '<a class="cta" href="#/play">🧪 جرّب براحتك — صفحة كود فاضية</a>' +
      '<div class="foot">' + arNum(totalDone()) + ' من ' + arNum(totalLessons()) + ' درس خلصتهم · بيتحفظ لوحده على جهازك</div>' +
      '</div>';
    bindBack(null);
  }

  function renderBook(bid) {
    var b = bookById(bid);
    if (!b) { location.hash = '#/'; return; }
    var d = countDone(b);
    var rows = b.lessons.map(function (l) {
      var dn = isDone(b.id, l.id);
      return '<a class="lrow' + (dn ? ' done' : '') + '" href="#/b/' + b.id + '/l/' + l.id + '">' +
        '<span class="lnum">' + (dn ? '✓' : arNum(l.id)) + '</span>' +
        '<span class="ltitle">' + esc(l.title) + '</span>' +
        (dn ? '<span class="lcheck">✓</span>' : '') + '</a>';
    }).join('');

    app.innerHTML = header(b.title, 'الكتاب ' + arNum(b.id) + ' من ' + arNum(BOOKS.length), '#/') +
      '<div class="wrap">' +
      '<div class="hero" style="padding-bottom:0">' +
      '<div class="bicon" style="background:' + b.color + ';width:76px;height:76px;flex:0 0 76px;border-radius:22px;margin:0 auto 8px;font-size:38px">' + b.icon + '</div>' +
      '<h1 style="font-size:28px">' + esc(b.title) + '</h1>' +
      '<p class="tag">' + esc(b.sub) + '</p>' +
      '<div class="meta">' + arNum(d) + ' من ' + arNum(b.lessons.length) + ' درس خلصتهم</div>' +
      '</div>' +
      '<div class="lessonlist">' + rows + '</div>' +
      '</div>';
    bindBack('#/');
  }

  function renderLesson(bid, lid) {
    var b = bookById(bid);
    if (!b) { location.hash = '#/'; return; }
    var lesson = null;
    for (var i = 0; i < b.lessons.length; i++) if (b.lessons[i].id === lid) lesson = b.lessons[i];
    if (!lesson) { location.hash = '#/b/' + b.id; return; }

    var html = '';
    lesson.blocks.forEach(function (blk, idx) {
      if (blk.t === 'p') {
        html += '<div class="blk"><p>' + blk.x + '</p></div>';
      } else if (blk.t === 'note') {
        html += '<div class="blk"><div class="note">' + blk.x + '</div></div>';
      } else if (blk.t === 'task') {
        html += '<div class="blk"><div class="task">' + blk.x + '</div></div>';
      } else if (blk.t === 'code') {
        html += '<div class="blk"><div class="codewrap" data-code="' + idx + '">' +
          '<div class="codebar"><span class="dots"><i></i><i></i><i></i></span><span class="lang">python</span>' +
          '<button class="runbtn" data-run="' + idx + '">▶ جرّب</button></div>' +
          '<textarea class="codearea" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" dir="ltr" rows="1">' + esc(blk.x) + '</textarea>' +
          '<div class="output" hidden></div>' +
          '</div></div>';
      }
    });

    var prev = step(b.id, lesson.id, -1);
    var next = step(b.id, lesson.id, 1);
    var dn = isDone(b.id, lesson.id);

    html += '<div class="lnav">' +
      (prev ? '<button class="btn" data-go="' + prev.b + '/' + prev.l + '">→ اللي قبله</button>' : '') +
      '<button class="btn ' + (dn ? 'done' : 'primary') + '" id="doneBtn">' + (dn ? '✓ خلصته' : 'خلصت الدرس') + '</button>' +
      (next ? '<button class="btn" data-go="' + next.b + '/' + next.l + '">اللي بعده ←</button>' : '') +
      '</div>';

    app.innerHTML = header(b.title, 'الدرس ' + arNum(lesson.id) + ' من ' + arNum(b.lessons.length), '#/b/' + b.id) +
      '<div class="wrap lesson">' +
      '<div class="lhead"><div class="lkicker">الكتاب ' + arNum(b.id) + ' · ' + esc(b.title) + '</div>' +
      '<h1 class="lh1">' + esc(lesson.title) + '</h1></div>' +
      html + '</div>';

    bindBack('#/b/' + b.id);

    Array.prototype.forEach.call(document.querySelectorAll('.codewrap'), function (wrap) {
      var ta = wrap.querySelector('.codearea');
      var out = wrap.querySelector('.output');
      var btn = wrap.querySelector('.runbtn');
      grow(ta);
      ta.addEventListener('input', function () { grow(ta); });
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        btn.disabled = true;
        runCode(ta.value, out).then(function () { btn.disabled = false; });
      });
    });

    var db = el('doneBtn');
    db.addEventListener('click', function () {
      var k = key(b.id, lesson.id);
      if (done[k]) { delete done[k]; db.className = 'btn primary'; db.textContent = 'خلصت الدرس'; }
      else { done[k] = 1; db.className = 'btn done'; db.textContent = '✓ خلصته'; }
      save();
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (bt) {
      bt.addEventListener('click', function () {
        var p = bt.getAttribute('data-go').split('/');
        location.hash = '#/b/' + p[0] + '/l/' + p[1];
      });
    });

    window.scrollTo(0, 0);
  }

  function grow(ta) {
    ta.style.height = 'auto';
    ta.style.height = Math.max(52, ta.scrollHeight + 2) + 'px';
  }

  function renderPlay() {
    var sample = '# اكتب كود بايثون هنا وجرّبه\nprint("أهلاً بيك في كودي")\n';
    app.innerHTML = header('جرّب براحتك', 'صفحة كود فاضية', '#/') +
      '<div class="wrap play">' +
      '<p>هنا مفيش درس. اكتب اللي انت عايزه، ودوس «جرّب». أي كود من الكتب تقدر تنقله هنا وتغيّره.</p>' +
      '<div class="codewrap">' +
      '<div class="codebar"><span class="dots"><i></i><i></i><i></i></span><span class="lang">python</span>' +
      '<button class="runbtn" id="pRun">▶ جرّب</button></div>' +
      '<textarea class="codearea" id="pCode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" dir="ltr" rows="4">' + esc(sample) + '</textarea>' +
      '<div class="output" id="pOut" hidden></div>' +
      '</div>' +
      '<div class="hint">لو حصل خطأ، اقرأ الرسالة: بايثون بيقولك نوع الغلط ورقم السطر.</div>' +
      '</div>';
    bindBack('#/');
    var ta = el('pCode'), out = el('pOut'), btn = el('pRun');
    grow(ta);
    ta.addEventListener('input', function () { grow(ta); });
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      btn.disabled = true;
      runCode(ta.value, out).then(function () { btn.disabled = false; });
    });
  }

  var skPromise = null;
  function loadSkulpt() {
    if (skPromise) return skPromise;
    skPromise = new Promise(function (resolve, reject) {
      var a = document.createElement('script');
      a.src = 'lib/skulpt.min.js';
      a.onload = function () {
        var b = document.createElement('script');
        b.src = 'lib/skulpt-stdlib.js';
        b.onload = function () { resolve(window.Sk); };
        b.onerror = reject;
        document.head.appendChild(b);
      };
      a.onerror = reject;
      document.head.appendChild(a);
    });
    return skPromise;
  }

  var HINTS = {
    SyntaxError: 'في حاجة مكتوبة غلط. بص على السطر اللي في الرسالة — غالبًا علامة تنصيص أو قوس ناقص.',
    IndentationError: 'المسافات قبل السطر مش مظبوطة. السطور اللي جوه if أو while أو for لازم تبدأ بنفس الفراغ (٤ مسافات).',
    NameError: 'استخدمت اسم بايثون مش عارفه. يمكن الصندوق لسه ما عملتهوش، أو كتبت الاسم غلط.',
    TypeError: 'بتجمع حاجتين مش زي بعض — رقم مع كلام مثلًا. جرّب str() للكلام أو int() للأرقام.',
    ValueError: 'القيمة مش من النوع المطلوب — زي int() على كلام مش رقم.',
    ZeroDivisionError: 'مينفعش تقسم على صفر.',
    IndexError: 'بتطلب عنصر مش موجود في القائمة.',
    KeyError: 'بتطلب مفتاح مش موجود.',
    TimeLimitError: 'برنامجك فضل شغال من غير ما يقف. غالبًا الحلقة مش بتخلص — اتأكد إن فيه حاجة بتوقفها.',
    InternalError: 'حصلت مشكلة غريبة في التشغيل. جرّب تبسّط الكود.'
  };

  function showError(box, e) {
    var msg = '';
    try { msg = (e && e.toString) ? e.toString() : String(e); } catch (x) { msg = 'خطأ'; }
    var name = (msg.split(':')[0] || '').trim();
    if (!HINTS[name] && e && e.tp$name) name = e.tp$name;
    var hint = HINTS[name] || 'بص على الرسالة اللي تحت، وفيها اسم الغلط ورقم السطر.';
    var lineMatch = msg.match(/on line (\d+)/);
    var where = lineMatch ? 'السطر ' + arNum(lineMatch[1]) : '';
    var clean = msg.replace(/ on line \d+\.?/, '').trim();
    var d = document.createElement('div');
    d.className = 'err';
    d.innerHTML = '<div class="etitle">' + esc(name || 'خطأ') + (where ? ' · ' + where : '') + '</div>' +
      '<div class="emsg">' + esc(clean) + '</div>' +
      '<div class="ehint">' + esc(hint) + '</div>';
    box.appendChild(d);
  }

  function runCode(src, box) {
    box.hidden = false;
    box.innerHTML = '<div class="outstatus">بجهّز بايثون…</div>';
    return loadSkulpt().then(function (Sk) {
      box.innerHTML = '';
      var lastPre = null;
      function write(t) {
        if (!lastPre) { lastPre = document.createElement('pre'); lastPre.className = 'out-text'; box.appendChild(lastPre); }
        lastPre.textContent += t;
      }
      function brk() { lastPre = null; }

      function askInput(promptText) {
        brk();
        return new Promise(function (resolve) {
          var row = document.createElement('form');
          row.className = 'in-row';
          var lab = document.createElement('label');
          lab.textContent = promptText ? String(promptText) : 'اكتب ردك:';
          var inp = document.createElement('input');
          inp.type = 'text'; inp.dir = 'auto'; inp.autocomplete = 'off';
          inp.autocapitalize = 'off'; inp.setAttribute('aria-label', 'ردك');
          var btn = document.createElement('button');
          btn.type = 'submit'; btn.textContent = 'إرسال';
          row.appendChild(lab); row.appendChild(inp); row.appendChild(btn);
          box.appendChild(row);
          var echo = document.createElement('div');
          echo.className = 'in-echo';
          row.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var v = fixDigits(inp.value);
            echo.textContent = (promptText ? String(promptText) : '') + v;
            if (row.parentNode) row.parentNode.replaceChild(echo, row);
            brk();
            resolve(v);
          });
          setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
        });
      }

      try {
        Sk.configure({
          output: write,
          read: function (x) {
            if (!Sk.builtinFiles || Sk.builtinFiles['files'][x] === undefined) throw new Error("File not found: '" + x + "'");
            return Sk.builtinFiles['files'][x];
          },
          inputfun: askInput,
          inputfunTakesPrompt: true,
          __future__: Sk.python3,
          execLimit: 8000
        });
      } catch (e) { showError(box, e); return; }

      var p;
      try {
        p = Sk.misceval.asyncToPromise(function () { return Sk.importMainWithBody('<stdin>', false, src, true); });
      } catch (e) { showError(box, e); return; }

      return p.then(function () {}, function (e) { showError(box, e); }).then(function () {
        if (!box.childNodes.length) {
          var d = document.createElement('div');
          d.className = 'outstatus';
          d.textContent = 'البرنامج خلص من غير ما يطبع حاجة.';
          box.appendChild(d);
        }
      });
    }).catch(function () {
      box.innerHTML = '<div class="outstatus">مش قادر أحمّل بايثون. اتأكد من النت وجرّب تاني.</div>';
    });
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return renderHome();
    if (parts[0] === 'play') return renderPlay();
    if (parts[0] === 'b' && parts[1]) {
      var bid = parseInt(parts[1], 10);
      if (parts[2] === 'l' && parts[3]) return renderLesson(bid, parseInt(parts[3], 10));
      return renderBook(bid);
    }
    renderHome();
  }

  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
