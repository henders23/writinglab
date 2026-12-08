/* Draft Lab – prototype of the "My draft" mode.
 * No backend: learning points are hand-authored for the sample draft.
 * In the real app, an AI service would return the same shapes (spots + lessons). */
(function () {
  'use strict';

  // ---------- Content ----------

  var SKILLS = {
    np: { name: 'Noun phrases', tab: 'Noun phrases', letter: 'N', color: 'var(--amber)' },
    pv: { name: 'Precise vocabulary', tab: 'Vocabulary', letter: 'V', color: 'var(--blue)' },
    cv: { name: 'Concision', tab: 'Concision', letter: 'C', color: 'var(--teal)' }
  };

  var SAMPLE = {
    title: "How has social media changed young people's political participation?",
    label: 'Sample draft · POLI1002 · Social media and youth participation',
    // Each paragraph is a list of plain strings and highlighted spots.
    paragraphs: [
      ['Social media has changed ', { t: 'a lot of things', s: 'pv', n: 1 }, ' about how young people get involved in politics. ', { t: 'Lots of', s: 'pv', n: 2 }, ' young people use platforms like TikTok and Instagram every day, ', { t: 'and this means that', s: 'cv', n: 1 }, ' they see political content more often than older people do.'],
      [{ t: 'When young people share political posts', s: 'np', n: 1 }, ', it can make their friends more interested in elections. However, ', { t: 'because the algorithms decide what people see', s: 'np', n: 2 }, ', users often only see ', { t: 'opinions that are the same as theirs', s: 'cv', n: 2 }, '. This is ', { t: 'a big problem', s: 'pv', n: 3 }, ' because it makes people more divided.'],
      ['Also, ', { t: 'when governments try to control what is posted online', s: 'np', n: 3 }, ', it affects how freely people can discuss politics. Overall, social media is mostly positive for democracy, but it needs to be regulated carefully.']
    ]
  };

  function words(t) { return t.trim().split(/\s+/).filter(Boolean).length; }
  function low(t) { return (t || '').toLowerCase(); }

  var LESSONS = {
    np: {
      kicker: 'Mini-lesson · Academic style',
      title: 'Noun phrases: turning actions into ideas',
      intro: 'In conversation we describe events: <em>someone did something</em>. Academic writing often turns that event into a single noun phrase. The event then becomes an idea you can examine, compare or criticise.',
      why: [
        'It packs more information into each sentence.',
        'It lets the next sentence comment on the idea ("This rise…").',
        'It sounds more objective, because it focuses on the process rather than the people.'
      ],
      compareLabels: ['Everyday', 'Academic'],
      compare: [
        ['When prices rise quickly, families struggle.', '<strong>A rapid rise in prices</strong> places pressure on families.'],
        ['Because scientists tested the vaccine widely, people trusted it.', '<strong>Extensive testing of the vaccine</strong> increased public trust.']
      ],
      stepsTitle: 'How to do it',
      steps: [
        ['Find the action.', 'Look for the main verb in the clause (rise, test, share).'],
        ['Make it a noun.', 'Common endings: -tion, -ment, -ance, -ing, -al.'],
        ['Attach the details.', 'Adverbs become adjectives (quickly → rapid); the doer moves into <em>of</em>, <em>by</em> or a possessive.'],
        ['Give it a new verb.', 'Say what the idea does: <em>causes, reflects, increases, undermines</em>.']
      ],
      watch: 'Too many long noun phrases make a text heavy to read. Use one or two per sentence, where the idea really matters.',
      activity: {
        title: 'Activity: rewrite with a noun phrase',
        items: [
          { id: 'np_a', prompt: 'a) Because the council closed the library, residents complained.', ph: "The council's…",
            check: function (t) { return /closure|closing/.test(low(t)) ? [true, 'Good: "closure" carries the action of closing.'] : [false, 'Try turning "closed" into a noun. Which word names the act of closing?']; } },
          { id: 'np_b', prompt: 'b) When temperatures rose sharply, crops failed.', ph: 'A sharp…',
            check: function (t) { return /\brise\b|increase/.test(low(t)) ? [true, 'Yes: "rise" is now the subject, and "sharply" became "sharp".'] : [false, 'Which noun names the act of rising? Remember: adverbs become adjectives.']; } },
          { id: 'np_c', prompt: 'c) If schools use AI tools, teachers may need training.', ph: '',
            check: function (t) { return /\buse\b|adoption|introduction/.test(low(t)) ? [true, 'Nice: the action "use" is now a noun you can build on.'] : [false, 'Look for a noun form of "use". What does that idea then require?']; } }
        ],
        answers: [
          "a) The council's closure of the library angered residents.",
          'b) A sharp rise in temperatures led to crop failure.',
          'c) The use of AI tools in schools may require teacher training.'
        ]
      },
      yours: 'Spots N1–N3 each describe an event as a full clause. Try the four steps on each one yourself.',
      reflect: 'Reflect: did your noun phrase keep the meaning of the original, and is the sentence easier or harder to read?'
    },
    pv: {
      kicker: 'Mini-lesson · Academic style',
      title: 'Precise vocabulary: replacing vague words',
      intro: 'Words like <em>things, lots, big</em> and <em>good</em> leave the reader to guess what you mean. Academic readers expect you to name exactly what you are talking about, and how much of it there is.',
      why: [
        'Precise words show you understand the topic in detail.',
        'They make your claims testable: "numerous studies" invites the reader to check.',
        'They help you meet the formal register your discipline expects.'
      ],
      compareLabels: ['Vague', 'Precise'],
      compare: [
        ['Lots of studies show it has a big effect.', '<strong>Numerous studies</strong> report a <strong>substantial</strong> effect.'],
        ['The report looks at things that affect health.', 'The report examines <strong>social and economic factors</strong> that affect health.']
      ],
      stepsTitle: 'How to do it',
      steps: [
        ['Spot the vague word.', 'Watch for: thing(s), stuff, lots, a lot, big, good, bad, get, very.'],
        ['Ask "what exactly?"', 'Which things? How many? Big in what way: size, seriousness, cost?'],
        ['Name the category.', 'Useful general nouns: factors, aspects, effects, groups, practices.'],
        ['Check the register.', "Look the new word up in a learner's dictionary before you use it."]
      ],
      watch: 'Precise does not mean impressive. Choose the plainest word that is exact; an unusual word used slightly wrongly is worse than a simple one.',
      activity: {
        title: 'Activity: sharpen the vague word',
        items: [
          { id: 'pv_a', prompt: 'a) The policy changed a lot of things in schools.', ph: '',
            check: function (t) { return t.trim() && !/lot|things/.test(low(t)) ? [true, 'Clearer. Check that the new word says exactly what changed.'] : [false, '"A lot of things" is still vague. What exactly changed: rules, practices, outcomes?']; } },
          { id: 'pv_b', prompt: 'b) Pollution is a big issue for cities.', ph: '',
            check: function (t) { return t.trim() && !/\bbig\b/.test(low(t)) ? [true, 'Better. Is your word about size, seriousness or urgency?'] : [false, 'Replace "big" with a word that says how it is a problem: serious, persistent, costly…']; } }
        ],
        answers: [
          'a) The policy changed assessment practices in many schools.',
          'b) Pollution is a persistent public health problem for cities.'
        ]
      },
      yours: 'Spots V1–V3. For each one, ask "what exactly?" before you choose a new word.',
      reflect: 'Reflect: which vague words do you tend to reach for when you write quickly?'
    },
    cv: {
      kicker: 'Mini-lesson · Concision',
      title: 'Concision: every word earns its place',
      intro: "Concise writing isn't simply short. It says the same thing with no wasted words, so the reader's attention goes to your ideas. With word limits on most assignments, it is an essential skill.",
      why: [
        'It frees up words for analysis and evidence.',
        'It makes your argument easier to follow.',
        'Wordiness can hide a weak point; concision makes your thinking visible.'
      ],
      compareLabels: ['Wordy', 'Concise'],
      compare: [
        ['Due to the fact that the sample was small in size…', '<strong>Because</strong> the sample was <strong>small</strong>…'],
        ['It is important to note that the results show a decline.', 'The results show a decline.']
      ],
      stepsTitle: 'Three checks',
      steps: [
        ['Wordy phrases.', 'Can several words become one? (<em>in order to</em> → <em>to</em>; <em>due to the fact that</em> → <em>because</em>)'],
        ['Repetition.', 'Does a word repeat what another already says? (<em>small in size</em>, <em>final outcome</em>)'],
        ['Empty openers.', 'Does the sentence start with words that carry no meaning? (<em>It is important to note that…</em>)']
      ],
      watch: 'Cutting too much can remove useful hedging or links between ideas. After each cut, check that the meaning and the flow survive.',
      activity: {
        title: 'Activity: cut without losing meaning',
        items: [
          { id: 'cv_a', prompt: 'a) In order to understand the problem, we need to look at the history of it.', ph: '',
            check: function (t) { return t.trim() && words(t) < 15 && !/in order/.test(low(t)) ? [true, 'Down from 15 words to ' + words(t) + '. Is the meaning the same?'] : [false, 'The original has 15 words. Start with the wordy phrase "In order to".']; } },
          { id: 'cv_b', prompt: 'b) The final outcome was a result that nobody expected.', ph: '',
            check: function (t) { return t.trim() && !/final outcome/.test(low(t)) && words(t) < 9 ? [true, 'Good: no repetition, and ' + words(t) + ' words instead of 9.'] : [false, '"Final outcome" and "result" repeat each other. Keep only what is needed.']; } }
        ],
        answers: [
          "a) Understanding the problem requires examining its history. (7 words)",
          'b) Nobody expected the outcome. (4 words)'
        ]
      },
      yours: 'Spots C1 and C2. Which of the three checks applies to each? Count your words before and after.',
      reflect: 'Reflect: where in your writing do extra words creep in: openings, links between ideas, or conclusions?'
    }
  };

  // Sidebar structure. Only skills with a lesson key are wired to highlights.
  var CRITERIA = [
    { name: 'Academic style', tone: 'blue', subs: [
      { name: 'Noun phrases', key: 'np' },
      { name: 'Precise vocabulary', key: 'pv' },
      { name: 'Hedging' },
      { name: "Writer's voice" }
    ] },
    { name: 'Concision', tone: 'teal', key: 'cv', subs: [
      { name: 'Wordy phrases', on: true },
      { name: 'Repetition', on: true },
      { name: 'Empty openers' }
    ] },
    { name: 'Argumentation' },
    { name: 'Cohesion and flow' },
    { name: 'Use of sources' },
    { name: 'Paragraph structure' }
  ];

  // ---------- State ----------

  var state = {
    doc: null,           // { title, label, paragraphs, sample: bool }
    on: { np: true, pv: true, cv: true },
    tab: 'np',
    ans: {},
    checked: {},
    reveal: {}
  };

  // ---------- Helpers ----------

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function activeTab() {
    if (!state.doc || !state.doc.sample) return null;
    if (state.on[state.tab]) return state.tab;
    return ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; })[0] || null;
  }
  function countSpots(key) {
    var n = 0;
    SAMPLE.paragraphs.forEach(function (p) { p.forEach(function (seg) { if (typeof seg !== 'string' && seg.s === key) n++; }); });
    return n;
  }

  // ---------- Screens ----------

  function showWorkspace(doc) {
    state.doc = doc;
    state.tab = 'np';
    $('intro').hidden = true;
    $('workspace').hidden = false;
    $('doc-label').textContent = doc.label;
    renderAll();
    window.scrollTo(0, 0);
  }

  function showIntro() {
    $('workspace').hidden = true;
    $('intro').hidden = false;
    window.scrollTo(0, 0);
  }

  // ---------- Render: sidebar ----------

  function renderFocus() {
    var html = '';
    CRITERIA.forEach(function (c, i) {
      var checked = c.key ? state.on[c.key] : (c.subs ? c.subs.some(function (s) { return s.key && state.on[s.key]; }) : false);
      var cls = checked ? (c.tone === 'teal' ? ' on-teal' : ' on-blue') : '';
      var attr = c.key ? ' data-key="' + c.key + '"' : (c.subs ? ' data-group="' + i + '"' : '');
      html += '<label class="crit' + cls + '"><input type="checkbox"' + (checked ? ' checked' : '') + attr + '>' + esc(c.name) + '</label>';
      if (c.subs && checked) {
        html += '<div class="subs">';
        c.subs.forEach(function (s) {
          var on = s.key ? state.on[s.key] : !!s.on;
          html += '<label class="sub' + (c.tone === 'teal' ? ' teal' : '') + (on ? '' : ' off') + '"><input type="checkbox"' + (on ? ' checked' : '') + (s.key ? ' data-key="' + s.key + '"' : '') + '>' + esc(s.name) + '</label>';
        });
        html += '</div>';
      }
    });
    $('focus').innerHTML = html;
  }

  // ---------- Render: draft ----------

  function renderLegend() {
    if (!state.doc.sample) { $('legend').innerHTML = ''; return; }
    $('legend').innerHTML = ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; }).map(function (k) {
      return '<span><span class="chip bg-' + k + '">' + SKILLS[k].letter + '</span>' + SKILLS[k].name + '</span>';
    }).join('');
  }

  function renderDraft() {
    var d = state.doc;
    var html = d.title ? '<h1>' + esc(d.title) + '</h1>' : '';
    if (d.sample) {
      d.paragraphs.forEach(function (p) {
        html += '<p>' + p.map(function (seg) {
          if (typeof seg === 'string') return esc(seg);
          if (!state.on[seg.s]) return esc(seg.t);
          var label = SKILLS[seg.s].letter + seg.n;
          return '<mark class="hl hl-' + seg.s + '">' + esc(seg.t) + '</mark>' +
            '<button type="button" class="marker bg-' + seg.s + '" data-tab="' + seg.s + '" aria-label="' + SKILLS[seg.s].name + ', spot ' + seg.n + '">' + label + '</button>';
        }).join('') + '</p>';
      });
    } else {
      d.paragraphs.forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
    }
    $('draft').innerHTML = html;

    var notice = $('notice');
    if (!d.sample) {
      notice.hidden = false;
      notice.innerHTML = 'This prototype isn\'t connected to the analysis service yet, so it can\'t find learning points in your own draft. <button type="button" class="btn btn-ghost" id="load-sample" style="min-height:36px;margin-left:6px">Load the sample draft</button>';
    } else {
      notice.hidden = true;
    }
  }

  // ---------- Render: lessons ----------

  function renderTabs() {
    var tab = activeTab();
    if (!state.doc.sample) { $('tabs').innerHTML = ''; return; }
    $('tabs').innerHTML = ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; }).map(function (k) {
      return '<button type="button" role="tab" class="tab t-' + k + '" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + SKILLS[k].tab + ' · ' + countSpots(k) + '</button>';
    }).join('');
  }

  function renderLesson() {
    var el = $('lesson');
    var tab = activeTab();
    el.className = 'lesson';
    if (!state.doc.sample) {
      el.innerHTML = '<div class="lesson-empty">Mini-lessons appear here once your draft has been analysed. Load the sample draft to see how they work.</div>';
      return;
    }
    if (!tab) {
      el.innerHTML = '<div class="lesson-empty">Tick a skill in <strong>Focus on</strong> to see its learning points and mini-lesson.</div>';
      return;
    }
    var L = LESSONS[tab];
    var color = SKILLS[tab].color;
    el.className = 'lesson ' + tab;
    var h = '';
    h += '<div><div class="lk" style="color:' + (tab === 'np' ? 'var(--amber-dark)' : tab === 'pv' ? 'var(--blue-dark)' : 'var(--teal-dark)') + '">' + L.kicker + '</div>';
    h += '<h2>' + L.title + '</h2><p class="intro-p">' + L.intro + '</p></div>';
    h += '<div><h3>Why it matters</h3><ul>' + L.why.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul></div>';
    h += '<div><h3>Compare</h3><div class="compare">';
    L.compare.forEach(function (row, i) {
      h += '<div>' + (i === 0 ? '<div class="cl">' + L.compareLabels[0] + '</div>' : '') + row[0] + '</div>';
      h += '<div class="good">' + (i === 0 ? '<div class="cl">' + L.compareLabels[1] + '</div>' : '') + row[1] + '</div>';
    });
    h += '</div></div>';
    h += '<div><h3>' + L.stepsTitle + '</h3><ol class="steps">';
    L.steps.forEach(function (s, i) {
      h += '<li><span class="n" style="background:' + color + '">' + (i + 1) + '</span><span><strong>' + s[0] + '</strong> ' + s[1] + '</span></li>';
    });
    h += '</ol></div>';
    h += '<div class="watch"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A3F06" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v5M12 16.5v.5"></path></svg><span><strong>Watch out:</strong> ' + L.watch + '</span></div>';

    var A = L.activity;
    h += '<div class="activity"><h3>' + A.title + '</h3>';
    A.items.forEach(function (it) {
      var v = state.ans[it.id] || '';
      var r = state.checked[it.id] && v.trim() ? it.check(v) : null;
      var cls = r ? (r[0] ? 'ok' : 'bad') : '';
      h += '<div class="item"><label for="' + it.id + '">' + esc(it.prompt) + '</label>' +
        '<input id="' + it.id + '" data-ans="' + it.id + '" class="' + cls + '" value="' + esc(v) + '"' + (it.ph ? ' placeholder="' + esc(it.ph) + '"' : '') + ' autocomplete="off">' +
        (r ? '<div class="fb ' + cls + '" role="status">' + esc(r[1]) + '</div>' : '') + '</div>';
    });
    h += '<div class="row"><button type="button" class="btn btn-dark" data-check="' + tab + '">Check my answers</button>' +
      '<button type="button" class="btn btn-ghost" style="min-height:40px;font-size:13px" data-reveal="' + tab + '">' + (state.reveal[tab] ? 'Hide suggested answers' : 'Show suggested answers') + '</button></div>';
    if (state.reveal[tab]) h += '<div class="answers">' + A.answers.map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('') + '</div>';
    h += '</div>';

    var n = countSpots(tab);
    h += '<div class="yours"><h3>Now look at your draft</h3><p>' + L.yours + '</p>';
    for (var i = 1; i <= n; i++) {
      h += '<label class="check"><input type="checkbox" style="accent-color:' + color + '">' + SKILLS[tab].letter + i + ' rewritten</label>';
    }
    h += '</div>';
    h += '<label class="reflect"><span>' + L.reflect + '</span><textarea rows="3"></textarea></label>';
    el.innerHTML = h;
  }

  function renderAll() {
    renderFocus();
    renderLegend();
    renderDraft();
    renderTabs();
    renderLesson();
  }

  // ---------- Loading drafts ----------

  function sampleDoc() {
    return { title: SAMPLE.title, label: SAMPLE.label, paragraphs: SAMPLE.paragraphs, sample: true };
  }

  function userDoc(title, text) {
    var paras = text.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    return { title: title.trim(), label: (title.trim() || 'My draft') + ' · ' + words(text) + ' words', paragraphs: paras, sample: false };
  }

  // ---------- Events ----------

  $('use-sample').addEventListener('click', function () { showWorkspace(sampleDoc()); });

  $('intro-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('draft-text').value;
    if (!text.trim()) {
      $('draft-text').focus();
      $('draft-text').setAttribute('aria-invalid', 'true');
      $('draft-text').placeholder = 'Paste your draft here first, or try the sample draft below.';
      return;
    }
    showWorkspace(userDoc($('draft-title').value, text));
  });

  // ---------- Reading uploaded work (.docx, .pdf, .txt) ----------
  // The parsers are loaded from a CDN only when a Word or PDF file is chosen.

  var MAMMOTH_URL = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
  var PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
  var PDFJS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('load')); };
      document.head.appendChild(s);
    });
  }

  function fileExt(name) { var m = /\.([^.]+)$/.exec(name || ''); return m ? m[1].toLowerCase() : ''; }

  function readDocx(f) {
    var lib = window.mammoth ? Promise.resolve() : loadScript(MAMMOTH_URL);
    return Promise.all([lib, f.arrayBuffer()]).then(function (r) {
      return window.mammoth.extractRawText({ arrayBuffer: r[1] });
    }).then(function (res) { return res.value; });
  }

  // Rebuilds paragraphs from a PDF: lines are joined, and a larger vertical gap
  // (or an indented first line) starts a new paragraph.
  function readPdf(f) {
    return Promise.all([import(PDFJS_URL), f.arrayBuffer()]).then(function (r) {
      var pdfjs = r[0];
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      return pdfjs.getDocument({ data: r[1] }).promise;
    }).then(function (pdf) {
      var pages = [];
      for (var i = 1; i <= pdf.numPages; i++) {
        pages.push(pdf.getPage(i).then(function (p) { return p.getTextContent(); }));
      }
      return Promise.all(pages);
    }).then(function (contents) {
      var lines = [];
      contents.forEach(function (c, pageIndex) {
        var cur = null, firstOnPage = pageIndex > 0;
        function endLine() {
          if (cur && cur.text.trim()) { cur.newPage = firstOnPage; firstOnPage = false; lines.push(cur); }
          cur = null;
        }
        c.items.forEach(function (it) {
          if (typeof it.str !== 'string') return;
          if (it.str) {
            var y = it.transform[5], x = it.transform[4], h = Math.abs(it.transform[3]) || it.height || 10;
            if (cur && Math.abs(y - cur.y) > h * 0.5) endLine();
            if (!cur) cur = { y: y, x: x, h: h, right: x, text: '' };
            cur.text += it.str;
            cur.right = Math.max(cur.right, x + (it.width || 0));
          }
          if (it.hasEOL) endLine();
        });
        endLine();
      });
      if (!lines.length) return '';

      var gaps = [], xs = [], rights = [];
      for (var i = 1; i < lines.length; i++) {
        var g = lines[i - 1].y - lines[i].y;
        if (!lines[i].newPage && g > 0) gaps.push(g);
      }
      lines.forEach(function (l) { xs.push(l.x); rights.push(l.right); });
      gaps.sort(function (a, b) { return a - b; });
      xs.sort(function (a, b) { return a - b; });
      rights.sort(function (a, b) { return a - b; });
      var rightX = rights[Math.floor(rights.length * 3 / 4)];
      var lineGap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 14;
      var leftX = xs[Math.floor(xs.length / 4)];

      var out = lines[0].text.trim();
      for (var j = 1; j < lines.length; j++) {
        var prev = lines[j - 1], l = lines[j], t = l.text.trim();
        var gap = prev.y - l.y;
        var shortEnd = /[.?!:"'\u201D\u2019)]$/.test(prev.text.trim()) && rightX - prev.right > prev.h * 4;
        var breakPara = (!l.newPage && (gap > lineGap * 1.4 || gap < 0)) || (l.x - leftX > l.h * 1.2) || shortEnd;
        if (breakPara) out += '\n\n' + t;
        else if (/[A-Za-z]-$/.test(out) && /^[a-z]/.test(t)) out = out.slice(0, -1) + t;
        else out += ' ' + t;
      }
      return out;
    });
  }

  function friendly(msg) { var e = new Error(msg); e.friendly = true; return e; }

  function readFileText(f) {
    var ext = fileExt(f.name);
    if (ext === 'docx' || f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return readDocx(f);
    if (ext === 'pdf' || f.type === 'application/pdf') return readPdf(f);
    if (ext === 'doc' || f.type === 'application/msword') {
      return Promise.reject(friendly("Older .doc files can't be read. In Word, choose Save As, pick .docx or PDF, then upload that."));
    }
    return f.text();
  }

  $('draft-file').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var status = $('file-name');
    status.classList.remove('file-error');
    status.textContent = 'Reading ' + f.name + '…';
    readFileText(f).then(function (text) {
      text = String(text || '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      if (!text) throw friendly("We couldn't find any text in " + f.name + '. If it is a scanned PDF, try the Word version or paste your draft instead.');
      $('draft-text').value = text;
      $('draft-text').removeAttribute('aria-invalid');
      status.textContent = f.name;
    }).catch(function (err) {
      status.classList.add('file-error');
      status.textContent = err && err.friendly
        ? err.message
        : "Sorry, we couldn't read " + f.name + '. Try saving it as .docx or PDF again, or paste your draft instead.';
    }).then(function () { e.target.value = ''; });
  });

  $('back').addEventListener('click', showIntro);

  $('find').addEventListener('click', function () {
    if (!state.doc.sample) { showWorkspace(sampleDoc()); return; }
    state.on = { np: true, pv: true, cv: true };
    renderAll();
  });

  $('focus').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.key) {
      state.on[t.dataset.key] = t.checked;
      if (t.checked) state.tab = t.dataset.key;
    } else if (t.dataset.group) {
      CRITERIA[+t.dataset.group].subs.forEach(function (s) { if (s.key) state.on[s.key] = t.checked; });
    } else {
      return; // unwired criteria are visual only in this prototype
    }
    renderAll();
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-check],[data-reveal],#load-sample');
    if (!t) return;
    if (t.id === 'load-sample') { showWorkspace(sampleDoc()); return; }
    if (t.dataset.tab) {
      state.tab = t.dataset.tab;
      renderTabs(); renderLesson();
      if (t.classList.contains('marker') && window.innerWidth < 1100) $('tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (t.dataset.check) {
      LESSONS[t.dataset.check].activity.items.forEach(function (it) { state.checked[it.id] = true; });
      renderLesson();
    } else if (t.dataset.reveal) {
      state.reveal[t.dataset.reveal] = !state.reveal[t.dataset.reveal];
      renderLesson();
    }
  });

  $('lesson').addEventListener('input', function (e) {
    var id = e.target.dataset.ans;
    if (!id) return;
    state.ans[id] = e.target.value;
    if (state.checked[id]) {
      state.checked[id] = false;
      e.target.className = '';
      var fb = e.target.parentNode.querySelector('.fb');
      if (fb) fb.remove();
    }
  });
})();
