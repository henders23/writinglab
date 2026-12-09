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
    rationale: {
      np: 'You often describe events as full clauses ("When young people share…", "because the algorithms decide…"). You might consider whether turning some into noun phrases could make your argument sound more analytical.',
      pv: 'A few phrases, such as "a lot of things" and "a big problem", might leave a reader guessing. Perhaps consider naming exactly what you mean; it could make your claims clearer and easier to check.',
      cv: 'There may be a couple of places where an idea could be expressed in fewer words. Tightening them might free up words for analysis and make your argument easier to follow.'
    },
    // Each paragraph is a list of plain strings and highlighted spots.
    paragraphs: [
      ['Social media has changed ', { t: 'a lot of things', s: 'pv', n: 1, q: 'Which things, exactly, has social media changed? Could you name them?' }, ' about how young people get involved in politics. ', { t: 'Lots of', s: 'pv', n: 2, q: 'How many young people? Is there a figure, or a more precise word?' }, ' young people use platforms like TikTok and Instagram every day, ', { t: 'and this means that', s: 'cv', n: 1, q: 'Could a shorter link do the work of these four words?' }, ' they see political content more often than older people do.'],
      [{ t: 'When young people share political posts', s: 'np', n: 1, q: 'Who does what here? Which word could name the act of sharing?' }, ', it can make their friends more interested in elections. However, ', { t: 'because the algorithms decide what people see', s: 'np', n: 2, q: 'What action is described? Could it become a noun phrase that leads the sentence?' }, ', users often only see ', { t: 'opinions that are the same as theirs', s: 'cv', n: 2, q: 'Is there one word that means "the same as theirs"?' }, '. This is ', { t: 'a big problem', s: 'pv', n: 3, q: 'Big in what way: serious, widespread, long-lasting?' }, ' because it makes people more divided.'],
      ['Also, ', { t: 'when governments try to control what is posted online', s: 'np', n: 3, q: 'Which noun names the act of controlling? What does that idea then do?' }, ', it affects how freely people can discuss politics. Overall, social media is mostly positive for democracy, but it needs to be regulated carefully.']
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
      yours: 'Each spot below describes an event as a full clause. Try the four steps on each one yourself.',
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
      yours: 'For each spot below, ask "what exactly?" before you choose a new word.',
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
      yours: 'Which of the three checks applies to each spot below? Count your words before and after.',
      reflect: 'Reflect: where in your writing do extra words creep in: openings, links between ideas, or conclusions?'
    }
  };

  // Used when the analysis gives no rationale for a skill.
  var RATIONALE_FALLBACK = {
    np: 'We noticed {n} in your draft where an event is written as a full clause. You might consider whether a noun phrase could help you write about ideas, not just events.',
    pv: 'We noticed {n} in your draft where a word might leave the reader guessing. Perhaps consider whether a more precise word could make your claim clearer.',
    cv: 'We noticed {n} in your draft where the idea could perhaps be said in fewer words. A little tightening might leave more room for analysis.'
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
    doc: null,           // { id, title, label, text, paragraphs: [segments], sample, status, error }
    on: { np: true, pv: true, cv: true },
    tab: 'np',
    ans: {},
    fb: {},              // activity item id -> [ok, feedback]
    checking: {},        // skill -> true while answers are being checked
    reveal: {},
    picks: {}            // skills the student ticked in "What we found"
  };

  var API_ANALYSE = '/api/analyse';
  var API_CHECK = '/api/check';

  // ---------- Helpers ----------

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ready() { return !!state.doc && (state.doc.sample || state.doc.status === 'done'); }
  // After analysis the student first picks suggestions; lessons open once they have.
  function working() { return ready() && !!state.doc.chosen; }
  function activeTab() {
    if (!working()) return null;
    if (state.on[state.tab]) return state.tab;
    return ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; })[0] || null;
  }
  function spotsFor(key) {
    var out = [];
    state.doc.paragraphs.forEach(function (p) { p.forEach(function (seg) { if (typeof seg !== 'string' && seg.s === key) out.push(seg); }); });
    return out;
  }
  function countSpots(key) { return spotsFor(key).length; }
  function shorten(t, n) { return t.length > n ? t.slice(0, n - 1) + '…' : t; }

  function postJSON(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error || ('HTTP ' + r.status)); e.code = j.error || 'http'; throw e; }
        return j;
      });
    });
  }

  // ---------- Screens ----------

  function showWorkspace(doc) {
    state.doc = doc;
    state.tab = 'np';
    state.picks = {};
    state.on = { np: true, pv: true, cv: true };
    $('intro').hidden = true;
    $('workspace').hidden = false;
    $('doc-label').textContent = doc.label;
    renderAll();
    window.scrollTo(0, 0);
    if (!doc.sample) analyse(doc);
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
    var busy = state.doc && state.doc.status === 'loading';
    $('find').disabled = busy;
    $('find').textContent = busy ? 'Finding learning points…' : 'Find learning points';
  }

  // ---------- Render: draft ----------

  function renderLegend() {
    if (!ready()) { $('legend').innerHTML = ''; return; }
    $('legend').innerHTML = ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; }).map(function (k) {
      return '<span><span class="chip bg-' + k + '">' + SKILLS[k].letter + '</span>' + SKILLS[k].name + '</span>';
    }).join('');
  }

  function renderDraft() {
    var d = state.doc;
    var html = d.title ? '<h1>' + esc(d.title) + '</h1>' : '';
    d.paragraphs.forEach(function (p) {
      html += '<p>' + p.map(function (seg) {
        if (typeof seg === 'string') return esc(seg);
        if (!state.on[seg.s]) return esc(seg.t);
        var label = SKILLS[seg.s].letter + seg.n;
        return '<mark class="hl hl-' + seg.s + '" id="spot-' + seg.s + '-' + seg.n + '">' + esc(seg.t) + '</mark>' +
          '<button type="button" class="marker bg-' + seg.s + '" data-tab="' + seg.s + '" aria-label="' + SKILLS[seg.s].name + ', spot ' + seg.n + '"' + (seg.q ? ' title="' + esc(seg.q) + '"' : '') + '>' + label + '</button>';
      }).join('') + '</p>';
    });
    $('draft').innerHTML = html;
    updateFocus();

    var notice = $('notice');
    var msg = '';
    if (!d.sample) {
      if (d.status === 'loading') {
        msg = '<span class="spinner" aria-hidden="true"></span>Reading your draft for learning points. This usually takes 10 to 30 seconds.';
      } else if (d.status === 'error') {
        if (d.error === 'not_configured') msg = "The analysis service isn't set up yet, so we can't read your draft. (Site owner: add ANTHROPIC_API_KEY in the Vercel project settings.)";
        else if (d.error === 'too_long') msg = 'Your draft is too long to analyse in one go (the limit is about 30,000 characters). Try a section of it.';
        else msg = "Sorry, we couldn't analyse your draft just now.";
        msg += ' <button type="button" class="btn btn-ghost" id="retry" style="min-height:36px;margin-left:6px">Try again</button>' +
          ' <button type="button" class="btn btn-ghost" id="load-sample" style="min-height:36px">Use the sample draft</button>';
      } else if (d.status === 'done' && !['np', 'pv', 'cv'].some(function (k) { return countSpots(k); })) {
        msg = 'No learning points found for these skills in your draft. The mini-lessons are still worth a look.';
      }
    }
    notice.hidden = !msg;
    notice.setAttribute('role', 'status');
    notice.innerHTML = msg;
  }

  // The open lesson's spots are circled in the draft; other skills fade back.
  function updateFocus() {
    var tab = activeTab();
    var hasSpots = !!tab && countSpots(tab) > 0;
    $('draft').className = 'draft' + (hasSpots ? ' focus-' + tab : '');
    Array.prototype.forEach.call($('draft').querySelectorAll('.hl.pulse'), function (m) { m.classList.remove('pulse'); });
    $('draft-hint').textContent = hasSpots
      ? 'The places this lesson is about are circled. Select a marker to switch lessons.'
      : ready() && !working()
        ? 'Choose what to work on from the suggestions.'
        : 'Select a marker in your draft to open its mini-lesson.';
  }

  function goToSpot(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('pulse');
    void el.offsetWidth; // restart the animation
    el.classList.add('pulse');
    setTimeout(function () { el.classList.remove('pulse'); }, 2600);
  }

  function rationaleFor(tab) {
    var n = countSpots(tab);
    if (!n) return 'We didn\'t notice this pattern in your draft, so you might treat this lesson as optional practice.';
    var r = state.doc.rationale && state.doc.rationale[tab];
    return r || RATIONALE_FALLBACK[tab].replace('{n}', n === 1 ? '1 place' : n + ' places');
  }

  // ---------- Render: lessons ----------

  // ---------- Render: "What we found" suggestions ----------

  function suggestionList() {
    return ['np', 'pv', 'cv'].map(function (k) { return { k: k, n: countSpots(k) }; })
      .sort(function (a, b) { return b.n - a.n; });
  }

  function renderSuggest() {
    var el = $('suggest');
    if (!ready()) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    var list = suggestionList();
    var found = list.filter(function (x) { return x.n > 0; });
    var practice = list.filter(function (x) { return x.n === 0; });

    if (state.doc.chosen) {
      var chosen = list.filter(function (x) { return state.picks[x.k]; });
      el.className = 'suggest suggest-compact';
      el.innerHTML = '<span class="muted">Working on:</span>' +
        chosen.map(function (x) { return '<span class="pick-chip"><span class="chip bg-' + x.k + '">' + SKILLS[x.k].letter + '</span>' + SKILLS[x.k].name + '</span>'; }).join('') +
        '<button type="button" class="link-btn" data-change="1">Change</button>';
      return;
    }

    function item(x, top) {
      var on = !!state.picks[x.k];
      return '<label class="suggest-item' + (on ? ' picked' : '') + (x.n ? '' : ' practice') + '" data-preview="' + x.k + '">' +
        '<input type="checkbox" data-pick="' + x.k + '"' + (on ? ' checked' : '') + '>' +
        '<span class="si-body"><span class="si-head"><span class="chip bg-' + x.k + '">' + SKILLS[x.k].letter + '</span>' +
        '<strong>' + SKILLS[x.k].name + '</strong>' +
        '<span class="si-count">' + (x.n ? (x.n === 1 ? '1 place' : x.n + ' places') : 'practice only') + '</span>' +
        (top ? '<span class="si-top">Most frequent</span>' : '') + '</span>' +
        '<span class="si-why">' + esc(rationaleFor(x.k)) + '</span></span></label>';
    }

    var picked = list.filter(function (x) { return state.picks[x.k]; }).length;
    var h = '<h2>What we found in your draft</h2>';
    h += found.length
      ? '<p class="muted">Choose the suggestions you\'d like to investigate. Hover over one to see where it is in your draft. You can change your choice later.</p>'
      : '<p class="muted">We didn\'t find these patterns in your draft. You can still choose a lesson to practise.</p>';
    h += '<div class="si-list">' + found.map(function (x, i) { return item(x, i === 0 && found.length > 1 && x.n > found[1].n); }).join('') + '</div>';
    if (practice.length && found.length) h += '<div class="si-sub">Not found in your draft, available as practice</div>';
    if (practice.length) h += '<div class="si-list">' + practice.map(function (x) { return item(x, false); }).join('') + '</div>';
    h += '<button type="button" class="btn btn-primary btn-wide" data-start="1"' + (picked ? '' : ' disabled') + '>' +
      (picked ? 'Investigate selected (' + picked + ')' : 'Choose at least one suggestion') + '</button>';
    el.className = 'suggest';
    el.innerHTML = h;
  }

  function startWorking() {
    var order = suggestionList().map(function (x) { return x.k; }).filter(function (k) { return state.picks[k]; });
    if (!order.length) return;
    state.doc.chosen = true;
    state.on = { np: !!state.picks.np, pv: !!state.picks.pv, cv: !!state.picks.cv };
    state.tab = order[0];
    renderAll();
    if (window.innerWidth < 1100) $('suggest').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function reopenSuggestions() {
    state.doc.chosen = false;
    state.on = { np: true, pv: true, cv: true };
    renderAll();
  }

  function renderTabs() {
    var tab = activeTab();
    $('tabs').hidden = !working();
    if (!working()) { $('tabs').innerHTML = ''; return; }
    $('tabs').innerHTML = ['np', 'pv', 'cv'].filter(function (k) { return state.on[k]; }).map(function (k) {
      return '<button type="button" role="tab" class="tab t-' + k + '" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + SKILLS[k].tab + ' · ' + countSpots(k) + '</button>';
    }).join('');
  }

  function renderLesson() {
    var el = $('lesson');
    var tab = activeTab();
    el.className = 'lesson';
    el.hidden = ready() && !working();
    if (el.hidden) { el.innerHTML = ''; return; }
    if (!ready()) {
      el.innerHTML = state.doc.status === 'loading'
        ? '<div class="lesson-empty">Finding learning points in your draft…</div>'
        : '<div class="lesson-empty">Mini-lessons appear here once your draft has been analysed.</div>';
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
    var first = spotsFor(tab)[0];
    h += '<div class="why-box why-' + tab + '"><div class="why-label">Why this lesson?</div><p>' + esc(rationaleFor(tab)) + '</p>' +
      (first ? '<button type="button" class="why-btn" data-goto="spot-' + tab + '-' + first.n + '">Show me in my draft</button>' : '') + '</div>';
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
    var busy = !!state.checking[tab];
    h += '<div class="activity"><h3>' + A.title + '</h3>';
    A.items.forEach(function (it) {
      var v = state.ans[it.id] || '';
      var r = state.fb[it.id] || null;
      var cls = r ? (r[0] ? 'ok' : 'bad') : '';
      h += '<div class="item"><label for="' + it.id + '">' + esc(it.prompt) + '</label>' +
        '<input id="' + it.id + '" data-ans="' + it.id + '" class="' + cls + '" value="' + esc(v) + '"' + (it.ph ? ' placeholder="' + esc(it.ph) + '"' : '') + ' autocomplete="off">' +
        (r ? '<div class="fb ' + cls + '" role="status">' + esc(r[1]) + '</div>' : '') + '</div>';
    });
    h += '<div class="row"><button type="button" class="btn btn-dark" data-check="' + tab + '"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Checking…' : 'Check my answers') + '</button>' +
      '<button type="button" class="btn btn-ghost" style="min-height:40px;font-size:13px" data-reveal="' + tab + '">' + (state.reveal[tab] ? 'Hide suggested answers' : 'Show suggested answers') + '</button></div>';
    if (state.reveal[tab]) h += '<div class="answers">' + A.answers.map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('') + '</div>';
    h += '</div>';

    var spots = spotsFor(tab);
    h += '<div class="yours"><h3>Now look at your draft</h3>';
    if (spots.length) {
      h += '<p>' + L.yours + '</p>';
      spots.forEach(function (sp) {
        h += '<label class="check spot"><input type="checkbox" style="accent-color:' + color + '">' +
          '<span><strong>' + SKILLS[tab].letter + sp.n + '</strong> “' + esc(shorten(sp.t, 70)) + '”' +
          (sp.q ? '<span class="spot-q">' + esc(sp.q) + '</span>' : '') + '</span>' +
          '<button type="button" class="show-link" data-goto="spot-' + tab + '-' + sp.n + '" aria-label="Show ' + SKILLS[tab].letter + sp.n + ' in my draft">Show</button></label>';
      });
    } else {
      h += '<p>No spots for this skill were found in your draft. The practice above is still worth a go, and you can check your next draft.</p>';
    }
    h += '</div>';
    h += '<label class="reflect"><span>' + L.reflect + '</span><textarea rows="3"></textarea></label>';
    el.innerHTML = h;
  }

  function renderAll() {
    renderFocus();
    renderLegend();
    renderDraft();
    renderSuggest();
    renderTabs();
    renderLesson();
  }

  // ---------- Loading drafts ----------

  function sampleDoc() {
    return { id: Date.now(), title: SAMPLE.title, label: SAMPLE.label, paragraphs: SAMPLE.paragraphs, rationale: SAMPLE.rationale, sample: true, status: 'done' };
  }

  function splitParas(text) {
    return text.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
  }

  function userDoc(title, text) {
    var paras = splitParas(text);
    return {
      id: Date.now(),
      title: title.trim(),
      label: (title.trim() || 'My draft') + ' · ' + words(text) + ' words',
      text: paras.join('\n\n'),
      paragraphs: paras.map(function (p) { return [p]; }),
      sample: false,
      status: 'idle'
    };
  }

  // Turns the spots returned by the API into highlighted segments.
  // Each quote is matched to its first free (non-overlapping) place in the draft,
  // and spots are numbered per skill in reading order.
  function buildSegments(text, spots) {
    var paras = splitParas(text);
    var taken = paras.map(function () { return []; });
    var hits = [];
    spots.forEach(function (sp) {
      for (var p = 0; p < paras.length; p++) {
        var from = 0, idx;
        while ((idx = paras[p].indexOf(sp.quote, from)) !== -1) {
          var end = idx + sp.quote.length;
          var clash = taken[p].some(function (r) { return idx < r[1] && end > r[0]; });
          if (!clash) {
            taken[p].push([idx, end]);
            hits.push({ p: p, start: idx, end: end, s: sp.skill, q: sp.question });
            return;
          }
          from = idx + 1;
        }
      }
    });
    hits.sort(function (a, b) { return a.p - b.p || a.start - b.start; });
    var counts = { np: 0, pv: 0, cv: 0 };
    hits.forEach(function (h) { h.n = ++counts[h.s]; });
    return paras.map(function (para, p) {
      var segs = [], pos = 0;
      hits.filter(function (h) { return h.p === p; }).forEach(function (h) {
        if (h.start > pos) segs.push(para.slice(pos, h.start));
        segs.push({ t: para.slice(h.start, h.end), s: h.s, n: h.n, q: h.q });
        pos = h.end;
      });
      if (pos < para.length) segs.push(para.slice(pos));
      return segs;
    });
  }

  function analyse(doc) {
    doc.status = 'loading';
    doc.error = null;
    doc.chosen = false;
    state.picks = {};
    renderAll();
    postJSON(API_ANALYSE, { title: doc.title, text: doc.text, skills: ['np', 'pv', 'cv'] })
      .then(function (res) {
        doc.paragraphs = buildSegments(doc.text, res.spots || []);
        doc.rationale = res.rationale || {};
        doc.status = 'done';
      })
      .catch(function (err) {
        doc.status = 'error';
        doc.error = err && err.code;
      })
      .then(function () {
        if (state.doc === doc) renderAll();
      });
  }

  // ---------- Checking practice answers ----------
  // Uses Claude via /api/check; falls back to simple keyword rules if the
  // service can't be reached (e.g. when the page is opened as a local file).

  function checkAnswers(skill) {
    var items = LESSONS[skill].activity.items.filter(function (it) { return (state.ans[it.id] || '').trim(); });
    items.forEach(function (it) { delete state.fb[it.id]; });
    if (!items.length) { renderLesson(); return; }
    state.checking[skill] = true;
    renderLesson();
    postJSON(API_CHECK, { skill: skill, items: items.map(function (it) { return { prompt: it.prompt.replace(/^[a-z]\)\s*/, ''), answer: state.ans[it.id] }; }) })
      .then(function (res) {
        items.forEach(function (it, i) { var r = res.results[i]; state.fb[it.id] = [r.ok, r.feedback]; });
      })
      .catch(function () {
        items.forEach(function (it) { state.fb[it.id] = it.check(state.ans[it.id]); });
      })
      .then(function () {
        state.checking[skill] = false;
        renderLesson();
      });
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
    state.on = { np: true, pv: true, cv: true };
    if (state.doc.sample) { state.doc.chosen = false; state.picks = {}; renderAll(); return; }
    analyse(state.doc);
  });

  $('focus').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.key) {
      state.on[t.dataset.key] = t.checked;
      state.picks[t.dataset.key] = t.checked;
      if (t.checked) state.tab = t.dataset.key;
    } else if (t.dataset.group) {
      CRITERIA[+t.dataset.group].subs.forEach(function (s) { if (s.key) state.on[s.key] = t.checked; });
    } else {
      return; // unwired criteria are visual only in this prototype
    }
    renderAll();
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-check],[data-reveal],[data-goto],#load-sample,#retry');
    if (!t) return;
    if (t.id === 'load-sample') { showWorkspace(sampleDoc()); return; }
    if (t.id === 'retry') { analyse(state.doc); return; }
    if (t.dataset.goto) { e.preventDefault(); goToSpot(t.dataset.goto); return; }
    if (t.dataset.tab) {
      state.tab = t.dataset.tab;
      renderTabs(); renderLesson(); updateFocus();
      if (t.classList.contains('marker') && window.innerWidth < 1100) $('tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (t.dataset.check) {
      checkAnswers(t.dataset.check);
    } else if (t.dataset.reveal) {
      state.reveal[t.dataset.reveal] = !state.reveal[t.dataset.reveal];
      renderLesson();
    }
  });

  $('suggest').addEventListener('change', function (e) {
    var k = e.target.dataset.pick;
    if (!k) return;
    state.picks[k] = e.target.checked;
    renderSuggest();
  });

  $('suggest').addEventListener('click', function (e) {
    if (e.target.closest('[data-start]')) startWorking();
    else if (e.target.closest('[data-change]')) reopenSuggestions();
  });

  // Hovering (or focusing) a suggestion circles its places in the draft.
  function preview(k) {
    if (working()) return;
    $('draft').className = 'draft' + (k && countSpots(k) ? ' focus-' + k : '');
  }
  $('suggest').addEventListener('mouseover', function (e) { var it = e.target.closest('[data-preview]'); preview(it && it.dataset.preview); });
  $('suggest').addEventListener('mouseleave', function () { preview(null); });
  $('suggest').addEventListener('focusin', function (e) { var it = e.target.closest('[data-preview]'); preview(it && it.dataset.preview); });
  $('suggest').addEventListener('focusout', function () { preview(null); });

  $('lesson').addEventListener('input', function (e) {
    var id = e.target.dataset.ans;
    if (!id) return;
    state.ans[id] = e.target.value;
    if (state.fb[id]) {
      delete state.fb[id];
      e.target.className = '';
      var fb = e.target.parentNode.querySelector('.fb');
      if (fb) fb.remove();
    }
  });
})();
