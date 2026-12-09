/* Draft Lab – the "My draft" mode.
 * Students choose which aspects of their writing they want feedback on. Claude
 * (via /api/analyse) marks places worth a second look, each with a guiding
 * question, notes what is working well, and suggests lessons. Lessons for
 * noun phrases, vocabulary and concision are hand-written; the others are
 * written by Claude (/api/lesson). The sample draft's default feedback is
 * hand-written so it works without the API. */
(function () {
  'use strict';

  // ---------- Content ----------

  // c = marker colour, t = tint, d = dark text colour (all pass contrast checks).
  var SKILLS = {
    np: { name: 'Noun phrases', tab: 'Noun phrases', letter: 'N', group: 'Academic style', c: '#B45309', t: '#FCE7C2', d: '#8A3F06' },
    pv: { name: 'Precise vocabulary', tab: 'Vocabulary', letter: 'V', group: 'Academic style', c: '#2D5BD1', t: '#E4ECFB', d: '#1E3F99' },
    hd: { name: 'Hedging', tab: 'Hedging', letter: 'H', group: 'Academic style', c: '#7C3AED', t: '#EDE6FD', d: '#5B21B6' },
    wv: { name: "Writer's voice", tab: 'Voice', letter: 'W', group: 'Academic style', c: '#BE185D', t: '#FBE4EE', d: '#9D174D' },
    cv: { name: 'Concision', tab: 'Concision', letter: 'C', group: 'Concision', c: '#0F766E', t: '#E3F3F0', d: '#0B5C55' },
    ar: { name: 'Argumentation', tab: 'Argument', letter: 'A', group: 'Argumentation', c: '#B91C1C', t: '#FBE3E3', d: '#7F1D1D' },
    co: { name: 'Cohesion and flow', tab: 'Cohesion', letter: 'F', group: 'Cohesion and flow', c: '#0E7490', t: '#DDF1F5', d: '#155E75' },
    so: { name: 'Use of sources', tab: 'Sources', letter: 'S', group: 'Use of sources', c: '#475569', t: '#E8ECF1', d: '#334155' },
    ps: { name: 'Paragraph structure', tab: 'Paragraphs', letter: 'P', group: 'Paragraph structure', c: '#4D7C0F', t: '#ECF3DC', d: '#3F6212' }
  };
  var ORDER = ['np', 'pv', 'hd', 'wv', 'cv', 'ar', 'co', 'so', 'ps'];

  // Student-facing descriptions for the "What would you like feedback on?" step.
  var DESCRIBE = {
    np: { desc: 'Turning actions into compact ideas, so you can write about processes and concepts.', eg: '“when prices rise quickly” → “a rapid rise in prices”' },
    pv: { desc: 'Replacing vague words with exact ones, so the reader knows precisely what you mean.', eg: '“a lot of things”, “big”, “stuff”' },
    hd: { desc: 'Claiming as much as your evidence allows: not too certain, not too cautious.', eg: '“proves” or “suggests”? “always” or “often”?' },
    wv: { desc: 'Making your own position clear, and showing whose view is whose.', eg: '“I think…” or “This essay argues…”' },
    cv: { desc: 'Saying it in fewer words, so your ideas stand out and you stay within word limits.', eg: '“due to the fact that” → “because”' },
    ar: { desc: 'Clear claims backed by reasons and evidence, with other views considered.', eg: 'Is each claim supported? Is your overall position clear?' },
    co: { desc: 'Linking ideas so the reader can follow from one sentence and paragraph to the next.', eg: 'Linking words, and what “this” or “it” refers to' },
    so: { desc: 'Supporting your points with sources, and weaving them into your own argument.', eg: '“Studies show…” Which studies?' },
    ps: { desc: 'Clear topic sentences, one main idea per paragraph, and each point developed.', eg: 'Does each paragraph have a clear job?' }
  };
  // One-line hints for areas a student adds by hand.
  var SHORT = {
    np: 'Turning actions into compact ideas',
    pv: 'Replacing vague words with exact ones',
    hd: 'Claiming as much as your evidence allows',
    wv: 'Making your own position clear',
    cv: 'Saying it in fewer words',
    ar: 'Claims backed by reasons and evidence',
    co: 'Linking ideas so the reader can follow',
    so: 'Supporting points with your reading',
    ps: 'One clear job for each paragraph'
  };

  // Step 2: plain-language worries, each mapped to the areas it covers.
  var CONCERNS = [
    { id: 'academic', title: '“It doesn\'t sound academic enough”', sub: 'Wording, tone and how certain you sound', areas: ['np', 'pv', 'hd'] },
    { id: 'wordy', title: '“It\'s too long, or wordy”', sub: 'Saying the same thing in fewer words', areas: ['cv'] },
    { id: 'argument', title: '“My argument isn\'t clear”', sub: 'Claims, evidence and how ideas connect', areas: ['ar', 'co'] },
    { id: 'sources', title: '“I\'m not sure I\'m using sources well”', sub: 'Backing up points with your reading', areas: ['so'] },
    { id: 'unsure', title: '“I don\'t know. Suggest something for me”', sub: 'We\'ll start with three areas most students find useful', areas: ['pv', 'cv', 'ar'], dashed: true }
  ];
  var GOOD = { c: '#1E7B3A', t: '#E6F4EA', d: '#14532D' };

  // Types of writing (keys match api/_context.js).
  var GENRES = {
    other: 'Not sure / other',
    essay: 'Essay',
    report: 'Lab or research report',
    reflective: 'Reflective writing',
    case: 'Case study',
    review: 'Literature review',
    dissertation: 'Dissertation or thesis chapter'
  };

  var SAMPLE = {
    title: "How has social media changed young people's political participation?",
    label: 'Sample draft · POLI1002 · Social media and youth participation',
    ctx: { subject: 'Politics', genre: 'essay' },
    paragraphs: [
      'Social media has changed a lot of things about how young people get involved in politics. Lots of young people use platforms like TikTok and Instagram every day, and this means that they see political content more often than older people do.',
      'When young people share political posts, it can make their friends more interested in elections. However, because the algorithms decide what people see, users often only see opinions that are the same as theirs. This is a big problem because it makes people more divided.',
      'Also, when governments try to control what is posted online, it affects how freely people can discuss politics. Overall, social media is mostly positive for democracy, but it needs to be regulated carefully.'
    ],
    // Hand-written feedback for the default aspects (np, pv, cv).
    spots: [
      { skill: 'pv', quote: 'a lot of things', question: 'Which things, exactly, has social media changed? Could you name them?' },
      { skill: 'pv', quote: 'Lots of', question: 'How many young people? Is there a figure, or a more precise word?' },
      { skill: 'cv', quote: 'and this means that', question: 'Could a shorter link do the work of these four words?' },
      { skill: 'np', quote: 'When young people share political posts', question: 'Who does what here? Which word could name the act of sharing?' },
      { skill: 'np', quote: 'because the algorithms decide what people see', question: 'What action is described? Could it become a noun phrase that leads the sentence?' },
      { skill: 'cv', quote: 'opinions that are the same as theirs', question: 'Is there one word that means "the same as theirs"?' },
      { skill: 'pv', quote: 'a big problem', question: 'Big in what way: serious, widespread, long-lasting?' },
      { skill: 'np', quote: 'when governments try to control what is posted online', question: 'Which noun names the act of controlling? What does that idea then do?' }
    ],
    strengths: [
      { skill: 'pv', quote: 'political content', comment: '"Political content" is precise: it names exactly what young people see, so the reader doesn\'t have to guess.' },
      { skill: 'cv', quote: 'it needs to be regulated carefully', comment: 'This closing clause is short and direct, so your final point lands clearly.' }
    ],
    rationale: {
      np: 'You often describe events as full clauses ("When young people share…", "because the algorithms decide…"). You might consider whether turning some into noun phrases could make your argument sound more analytical.',
      pv: 'A few phrases, such as "a lot of things" and "a big problem", might leave a reader guessing. Perhaps consider naming exactly what you mean; it could make your claims clearer and easier to check.',
      cv: 'There may be a couple of places where an idea could be expressed in fewer words. Tightening them might free up words for analysis and make your argument easier to follow.'
    }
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

  // Used when the analysis gives no rationale for an aspect.
  var RATIONALE_FALLBACK = {
    np: 'We noticed {n} in your draft where an event is written as a full clause. You might consider whether a noun phrase could help you write about ideas, not just events.',
    pv: 'We noticed {n} in your draft where a word might leave the reader guessing. Perhaps consider whether a more precise word could make your claim clearer.',
    cv: 'We noticed {n} in your draft where the idea could perhaps be said in fewer words. A little tightening might leave more room for analysis.'
  };

  // Sidebar: the aspects a student can ask for feedback on.
  var CRITERIA = [
    { name: 'Academic style', subs: ['np', 'pv', 'hd', 'wv'] },
    { key: 'cv', refine: [
      { id: 'wordy', name: 'Wordy phrases' },
      { id: 'repetition', name: 'Repetition' },
      { id: 'openers', name: 'Empty openers' }
    ] },
    { key: 'ar' },
    { key: 'co' },
    { key: 'so' },
    { key: 'ps' }
  ];

  // Aspects with hand-written sample feedback (so the sample works offline).
  var BUILT_IN = ['np', 'pv', 'cv'];

  // ---------- State ----------

  var state = {
    doc: null,           // { id, title, label, text, paragraphs: [segments], sample, status, error, skills, rationale, chosen, stale }
    focus: {},           // aspects to analyse: chosen on the selection screen, editable in the sidebar
    pending: null,       // the draft waiting on the selection screen
    concerns: {},        // step 2: worries ticked
    override: {},        // step 2: areas the student ticked or unticked by hand
    showMore: false,     // step 2: "Add another area" open
    refine: { wordy: true, repetition: true, openers: true },
    on: {},              // aspects shown while working (the student's picks)
    tab: null,
    ans: {},
    fb: {},              // activity item id -> [ok (true/false/null), feedback]
    checking: {},        // aspect -> true while answers are being checked
    reveal: {},
    picks: {},           // aspects ticked in "What we found"
    lessons: {},         // aspect|context -> { status: 'loading'|'done'|'error', lesson }
    notes: {},           // aspect|context -> { status, note }: "In your discipline" notes for hand-written lessons
    ctx: { subject: '', genre: 'other' }   // the student's subject and type of writing
  };

  var API_ANALYSE = '/api/analyse';
  var API_CHECK = '/api/check';
  var API_LESSON = '/api/lesson';

  // ---------- Helpers ----------

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sv(k) { var s = k === 'good' ? GOOD : SKILLS[k]; return '--c:' + s.c + ';--t:' + s.t + ';--d:' + s.d; }
  function chip(k) { return '<span class="chip" style="background:' + SKILLS[k].c + '">' + SKILLS[k].letter + '</span>'; }
  function focusList() { return ORDER.filter(function (k) { return state.focus[k]; }); }
  function docSkills() { return (state.doc && state.doc.skills) || []; }
  function ready() { return !!state.doc && state.doc.status === 'done'; }
  // After analysis the student first picks suggestions; lessons open once they have.
  function working() { return ready() && !!state.doc.chosen; }
  function activeTab() {
    if (!working()) return null;
    if (state.on[state.tab]) return state.tab;
    return suggestionList().map(function (x) { return x.k; }).filter(function (k) { return state.on[k]; })[0] || null;
  }
  function segs(filter) {
    var out = [];
    if (!state.doc) return out;
    state.doc.paragraphs.forEach(function (p) { p.forEach(function (seg) { if (typeof seg !== 'string' && filter(seg)) out.push(seg); }); });
    return out;
  }
  function spotsFor(k) { return segs(function (s) { return !s.good && s.s === k; }); }
  function goodFor(k) { return segs(function (s) { return s.good && s.s === k; }); }
  function allGood() { return segs(function (s) { return s.good; }); }
  function countSpots(k) { return spotsFor(k).length; }
  function shorten(t, n) { return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  function places(n) { return n === 1 ? '1 place' : n + ' places'; }
  function docCtx() { return (state.doc && state.doc.ctx) || state.ctx; }
  function ctxKey(c) { c = c || docCtx(); return (c.subject || '').trim().toLowerCase() + '|' + c.genre; }
  function ctxKnown(c) { c = c || docCtx(); return !!(c.subject || '').trim() || c.genre !== 'other'; }
  function ctxText(c) {
    c = c || docCtx();
    var parts = [];
    if ((c.subject || '').trim()) parts.push(c.subject.trim());
    if (c.genre !== 'other') parts.push(GENRES[c.genre].toLowerCase());
    return parts.join(' · ');
  }
  function sameCtx(a, b) { return ctxKey(a) === ctxKey(b); }
  function readCtx(subjectEl, genreEl) {
    return { subject: $(subjectEl).value.replace(/\s+/g, ' ').trim().slice(0, 80), genre: GENRES[$(genreEl).value] ? $(genreEl).value : 'other' };
  }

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

  // Step 2: "What are you unsure about?" Nothing is pre-selected.
  function showSelect(doc) {
    state.pending = doc;
    state.focus = {};
    state.concerns = {};
    state.override = {};
    state.showMore = false;
    state.refine = { wordy: true, repetition: true, openers: true };
    $('intro').hidden = true;
    $('workspace').hidden = true;
    $('select').hidden = false;
    var c = ctxText(state.ctx);
    $('select-doc').innerHTML = (doc.sample ? '<strong>Sample draft</strong>' : '<strong>' + esc(doc.baseLabel) + '</strong>') + (c ? ' · ' + esc(c) : '');
    renderSelect();
    window.scrollTo(0, 0);
    $('select-title').focus();
  }

  // Areas suggested by the ticked worries.
  function concernAreas() {
    var set = {};
    CONCERNS.forEach(function (c) { if (state.concerns[c.id]) c.areas.forEach(function (k) { set[k] = true; }); });
    return set;
  }

  // The areas that will be analysed: suggested ones, adjusted by hand.
  function updateFocusFromConcerns() {
    var base = concernAreas();
    state.focus = {};
    ORDER.forEach(function (k) {
      var on = k in state.override ? state.override[k] : !!base[k];
      if (on) state.focus[k] = true;
    });
  }

  function lookRow(k, hint) {
    var on = !!state.focus[k];
    var h = '<label class="look-row' + (on ? '' : ' off') + '" style="' + sv(k) + '" title="' + esc(DESCRIBE[k].desc) + '"><input type="checkbox" data-area="' + k + '"' + (on ? ' checked' : '') + '>' + chip(k) +
      '<span class="look-text"><span class="look-name">' + esc(SKILLS[k].name) + '</span>' + (hint ? '<span class="look-desc">' + esc(SHORT[k]) + '</span>' : '') + '</span></label>';
    if (k === 'cv' && on) {
      h += '<div class="look-refine" role="group" aria-label="Concision: what to look for">' + CRITERIA[1].refine.map(function (r) {
        return '<label><input type="checkbox" data-refine="' + r.id + '"' + (state.refine[r.id] ? ' checked' : '') + '>' + esc(r.name) + '</label>';
      }).join('') + '</div>';
    }
    return h;
  }

  function renderSelect() {
    updateFocusFromConcerns();
    $('concerns').innerHTML = '<legend class="visually-hidden">Your concerns</legend>' + CONCERNS.map(function (c) {
      var on = !!state.concerns[c.id];
      return '<label class="concern' + (on ? ' on' : '') + (c.dashed ? ' dashed' : '') + '"><input type="checkbox" data-concern="' + c.id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="concern-body"><span class="concern-title">' + c.title + '</span><span class="concern-sub">' + c.sub + '</span></span></label>';
    }).join('');

    var base = concernAreas();
    // Listed: suggested by a worry, or added by hand.
    var listed = ORDER.filter(function (k) { return base[k] || state.override[k] === true; });
    var others = ORDER.filter(function (k) { return listed.indexOf(k) === -1; });
    var h = '';
    if (listed.length) {
      h += '<p class="look-hint">Untick anything you\'d rather skip.</p>' + listed.map(function (k) { return lookRow(k, false); }).join('');
    } else {
      h += '<p class="look-empty">Choose anything on the left that sounds like you, or add an area yourself.</p>';
    }
    if (others.length) {
      h += '<div class="look-more"><button type="button" class="link-btn" data-more="1" aria-expanded="' + state.showMore + '">' +
        (state.showMore ? 'Hide other areas' : 'Add another area') + '</button>';
      if (state.showMore) h += '<div class="look-more-list">' + others.map(function (k) { return lookRow(k, true); }).join('') + '</div>';
      h += '</div>';
    }
    $('look-list').innerHTML = h;

    var n = focusList().length;
    $('select-go').disabled = !n;
    $('select-go').textContent = n ? 'Get feedback on ' + n + (n === 1 ? ' area' : ' areas') : 'Choose something to look at';
  }

  function showWorkspace(doc) {
    state.doc = doc;
    $('select').hidden = true;
    $('intro').hidden = true;
    $('workspace').hidden = false;
    $('doc-label').textContent = doc.label;
    window.scrollTo(0, 0);
    runAnalysis(doc);
  }

  function showIntro() {
    $('workspace').hidden = true;
    $('select').hidden = true;
    $('intro').hidden = false;
    window.scrollTo(0, 0);
  }

  // ---------- Analysis ----------

  function sampleDoc() {
    return {
      id: Date.now(), title: SAMPLE.title, label: 'Sample draft', baseLabel: 'Sample draft', text: SAMPLE.paragraphs.join('\n\n'),
      paragraphs: SAMPLE.paragraphs.map(function (p) { return [p]; }), sample: true, status: 'idle'
    };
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
      baseLabel: (title.trim() || 'My draft') + ' · ' + words(text) + ' words',
      text: paras.join('\n\n'),
      paragraphs: paras.map(function (p) { return [p]; }),
      sample: false,
      status: 'idle'
    };
  }

  // Analyses the draft for the ticked aspects. The sample uses its hand-written
  // feedback when only those aspects are ticked; anything else goes to Claude.
  function runAnalysis(doc) {
    var skills = focusList();
    doc.ctx = { subject: state.ctx.subject, genre: state.ctx.genre };
    var c = ctxText(doc.ctx);
    doc.label = (doc.sample ? 'Sample draft' : doc.baseLabel) + (c ? ' · ' + c : '');
    $('doc-label').textContent = doc.label;
    doc.chosen = false;
    doc.stale = false;
    state.picks = {};
    state.on = {};
    state.tab = null;
    if (!skills.length) {
      doc.status = 'idle';
      doc.paragraphs = splitParas(doc.text).map(function (p) { return [p]; });
      renderAll();
      return;
    }
    if (doc.sample && sameCtx(doc.ctx, SAMPLE.ctx) && skills.every(function (k) { return BUILT_IN.indexOf(k) !== -1; })) {
      applyResult(doc, {
        skills: skills,
        spots: SAMPLE.spots.filter(function (s) { return skills.indexOf(s.skill) !== -1; }),
        strengths: SAMPLE.strengths.filter(function (s) { return skills.indexOf(s.skill) !== -1; }),
        rationale: SAMPLE.rationale
      });
      renderAll();
      return;
    }
    analyse(doc, skills);
  }

  function applyResult(doc, res) {
    var skills = (res.skills || []).filter(function (k) { return SKILLS[k]; });
    doc.skills = ORDER.filter(function (k) { return skills.indexOf(k) !== -1; });
    doc.paragraphs = buildSegments(doc.text, res.spots || [], res.strengths || []);
    doc.rationale = res.rationale || {};
    doc.status = 'done';
    doc.error = null;
  }

  function analyse(doc, skills) {
    doc.status = 'loading';
    doc.error = null;
    renderAll();
    var body = { title: doc.title, text: doc.text, skills: skills, subject: doc.ctx.subject, genre: doc.ctx.genre };
    if (skills.indexOf('cv') !== -1) body.concision = Object.keys(state.refine).filter(function (r) { return state.refine[r]; });
    postJSON(API_ANALYSE, body)
      .then(function (res) { applyResult(doc, { skills: res.skills || skills, spots: res.spots, strengths: res.strengths, rationale: res.rationale }); })
      .catch(function (err) { doc.status = 'error'; doc.error = err && err.code; })
      .then(function () { if (state.doc === doc) renderAll(); });
  }

  // Turns spots and strengths into highlighted segments. Each quote is matched
  // to its first free (non-overlapping) place in the draft; spots are numbered
  // per aspect, strengths in one sequence, in reading order.
  function buildSegments(text, spots, strengths) {
    var paras = splitParas(text);
    var taken = paras.map(function () { return []; });
    var items = spots.map(function (s) { return { skill: s.skill, quote: s.quote, q: s.question, good: false }; })
      .concat(strengths.map(function (s) { return { skill: s.skill, quote: s.quote, q: s.comment, good: true }; }));
    var hits = [];
    items.forEach(function (it) {
      if (!SKILLS[it.skill] || !it.quote) return;
      for (var p = 0; p < paras.length; p++) {
        var from = 0, idx;
        while ((idx = paras[p].indexOf(it.quote, from)) !== -1) {
          var end = idx + it.quote.length;
          var clash = taken[p].some(function (r) { return idx < r[1] && end > r[0]; });
          if (!clash) {
            taken[p].push([idx, end]);
            hits.push({ p: p, start: idx, end: end, s: it.skill, q: it.q, good: it.good });
            return;
          }
          from = idx + 1;
        }
      }
    });
    hits.sort(function (a, b) { return a.p - b.p || a.start - b.start; });
    var counts = {}, goodCount = 0;
    hits.forEach(function (h) { h.n = h.good ? ++goodCount : (counts[h.s] = (counts[h.s] || 0) + 1); });
    return paras.map(function (para, p) {
      var out = [], pos = 0;
      hits.filter(function (h) { return h.p === p; }).forEach(function (h) {
        if (h.start > pos) out.push(para.slice(pos, h.start));
        out.push({ t: para.slice(h.start, h.end), s: h.s, n: h.n, q: h.q, good: h.good });
        pos = h.end;
      });
      if (pos < para.length) out.push(para.slice(pos));
      return out;
    });
  }

  // ---------- Render: sidebar ----------

  function renderFocus() {
    var html = '';
    function sub(attr, on, label, colour) {
      return '<label class="sub' + (on ? '' : ' off') + '"><input type="checkbox" ' + attr + (on ? ' checked' : '') +
        ' style="accent-color:' + colour + '">' + esc(label) + '</label>';
    }
    CRITERIA.forEach(function (c, i) {
      if (c.subs) {
        var any = c.subs.some(function (k) { return state.focus[k]; });
        html += '<label class="crit' + (any ? ' on' : '') + '"><input type="checkbox" data-group="' + i + '"' + (any ? ' checked' : '') + '>' + esc(c.name) + '</label>';
        html += '<div class="subs">' + c.subs.map(function (k) { return sub('data-key="' + k + '"', state.focus[k], SKILLS[k].name, SKILLS[k].c); }).join('') + '</div>';
      } else {
        var on = !!state.focus[c.key];
        html += '<label class="crit' + (on ? ' on' : '') + '" style="' + sv(c.key) + '"><input type="checkbox" data-key="' + c.key + '"' + (on ? ' checked' : '') +
          ' style="accent-color:' + SKILLS[c.key].c + '">' + esc(SKILLS[c.key].name) + '</label>';
        if (c.refine && on) {
          html += '<div class="subs">' + c.refine.map(function (r) { return sub('data-refine="' + r.id + '"', state.refine[r.id], r.name, SKILLS[c.key].c); }).join('') + '</div>';
        }
      }
    });
    $('focus').innerHTML = html;
    if (document.activeElement !== $('ws-subject')) $('ws-subject').value = state.ctx.subject;
    if (document.activeElement !== $('ws-genre')) $('ws-genre').value = state.ctx.genre;
    var busy = state.doc && state.doc.status === 'loading';
    var none = !focusList().length;
    var stale = state.doc && state.doc.stale;
    var btn = $('find');
    btn.disabled = busy || none;
    btn.classList.toggle('btn-attn', !!stale && !busy && !none);
    btn.textContent = busy ? 'Finding learning points…' : none ? 'Tick at least one aspect' : stale ? 'Update feedback' : 'Find learning points';
  }

  // ---------- Render: draft ----------

  function shownSkills() {
    if (!ready()) return [];
    return working() ? docSkills().filter(function (k) { return state.on[k]; }) : docSkills();
  }

  function renderLegend() {
    var list = shownSkills();
    var html = list.map(function (k) { return '<span>' + chip(k) + SKILLS[k].name + '</span>'; }).join('');
    if (list.length && allGood().some(function (g) { return list.indexOf(g.s) !== -1; })) {
      html += '<span><span class="chip" style="background:' + GOOD.c + '">✓</span>Done well</span>';
    }
    $('legend').innerHTML = html;
  }

  function renderDraft() {
    var d = state.doc;
    var shown = shownSkills();
    var html = d.title ? '<h1>' + esc(d.title) + '</h1>' : '';
    d.paragraphs.forEach(function (p) {
      html += '<p>' + p.map(function (seg) {
        if (typeof seg === 'string') return esc(seg);
        if (shown.indexOf(seg.s) === -1) return esc(seg.t);
        if (seg.good) {
          return '<mark class="hl hl-good" data-s="' + seg.s + '" id="good-' + seg.n + '" style="' + sv('good') + '">' + esc(seg.t) + '</mark>' +
            '<button type="button" class="marker marker-good" data-s="' + seg.s + '" data-goodtab="' + seg.s + '" aria-label="Done well: ' + esc(seg.q) + '" title="' + esc(seg.q) + '" style="background:' + GOOD.c + '">✓</button>';
        }
        return '<mark class="hl" data-s="' + seg.s + '" id="spot-' + seg.s + '-' + seg.n + '" style="' + sv(seg.s) + '">' + esc(seg.t) + '</mark>' +
          '<button type="button" class="marker" data-s="' + seg.s + '" data-tab="' + seg.s + '" aria-label="' + esc(SKILLS[seg.s].name) + ', spot ' + seg.n + '"' +
          (seg.q ? ' title="' + esc(seg.q) + '"' : '') + ' style="background:' + SKILLS[seg.s].c + '">' + SKILLS[seg.s].letter + seg.n + '</button>';
      }).join('') + '</p>';
    });
    $('draft').innerHTML = html;
    updateFocus();

    var msg = '';
    if (d.status === 'loading') {
      msg = '<span class="spinner" aria-hidden="true"></span>Reading your draft for ' + focusList().map(function (k) { return SKILLS[k].name.toLowerCase(); }).join(', ') +
        (ctxText() ? ', with ' + esc(ctxText()) + ' conventions in mind' : '') + '. This usually takes 10 to 40 seconds.';
    } else if (d.status === 'error') {
      if (d.error === 'not_configured') msg = "The analysis service isn't set up yet, so we can't read your draft. (Site owner: add ANTHROPIC_API_KEY in the Vercel project settings.)";
      else if (d.error === 'too_long') msg = 'Your draft is too long to analyse in one go (the limit is about 30,000 characters). You might try a section of it.';
      else msg = "Sorry, we couldn't analyse your draft just now.";
      msg += ' <button type="button" class="btn btn-ghost" id="retry" style="min-height:36px;margin-left:6px">Try again</button>';
      if (!d.sample) msg += ' <button type="button" class="btn btn-ghost" id="load-sample" style="min-height:36px">Use the sample draft</button>';
    } else if (d.status === 'idle' && !focusList().length) {
      msg = 'Tick at least one aspect in <strong>Focus on</strong>, then press <strong>Find learning points</strong>.';
    } else if (d.stale) {
      msg = "You've changed what you'd like feedback on. Press <strong>Update feedback</strong> to look at your draft again.";
    } else if (ready() && !docSkills().some(function (k) { return countSpots(k); })) {
      msg = 'We didn\'t notice anything to work on for these aspects. You might look at what\'s working well, or try other aspects.';
    }
    var notice = $('notice');
    notice.hidden = !msg;
    notice.setAttribute('role', 'status');
    notice.innerHTML = msg;
  }

  // Circles one aspect's places in the draft and fades the rest.
  function paintFocus(k) {
    var d = $('draft');
    d.classList.toggle('focusing', !!k);
    Array.prototype.forEach.call(d.querySelectorAll('[data-s]'), function (m) {
      m.classList.toggle('on', !!k && m.getAttribute('data-s') === k);
      m.classList.remove('pulse');
    });
  }

  function updateFocus() {
    var tab = activeTab();
    var has = !!tab && (countSpots(tab) > 0 || goodFor(tab).length > 0);
    paintFocus(has ? tab : null);
    $('draft-hint').textContent = has
      ? 'The places this lesson is about are circled. Select a marker to switch lessons.'
      : ready() && !working()
        ? 'Choose what to work on from the suggestions. Selecting a marker adds it to your choices.'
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

  function rationaleFor(k) {
    var n = countSpots(k);
    if (!n) return 'We didn\'t notice this pattern in your draft, so you might treat this lesson as optional practice.';
    var r = state.doc.rationale && state.doc.rationale[k];
    if (r) return r;
    if (RATIONALE_FALLBACK[k]) return RATIONALE_FALLBACK[k].replace('{n}', places(n));
    return 'We noticed ' + places(n) + ' in your draft that might be worth a second look for ' + SKILLS[k].name.toLowerCase() + '. You might find the lesson below helpful.';
  }

  // ---------- Render: "What we found" ----------

  function suggestionList() {
    return docSkills().map(function (k, i) { return { k: k, n: countSpots(k), i: i }; })
      .sort(function (a, b) { return b.n - a.n || a.i - b.i; });
  }

  function goodList(goods) {
    return '<ul class="good-list">' + goods.map(function (g) {
      return '<li><span class="good-tick" aria-hidden="true">✓</span><div><span class="good-q">“' + esc(shorten(g.t, 90)) + '”</span>' +
        '<span class="good-c">' + esc(g.q) + '</span>' +
        '<span class="good-meta">' + esc(SKILLS[g.s].name) + ' · <button type="button" class="link-btn link-inline" data-goto="good-' + g.n + '">Show</button></span></div></li>';
    }).join('') + '</ul>';
  }

  function renderSuggest() {
    var el = $('suggest');
    if (!ready()) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    var list = suggestionList();
    var found = list.filter(function (x) { return x.n > 0; });
    var practice = list.filter(function (x) { return x.n === 0; });
    var goods = allGood();

    if (state.doc.chosen) {
      var chosen = list.filter(function (x) { return state.picks[x.k]; });
      el.className = 'suggest suggest-compact';
      el.innerHTML = '<span class="muted">Working on:</span>' +
        chosen.map(function (x) { return '<span class="pick-chip">' + chip(x.k) + esc(SKILLS[x.k].name) + '</span>'; }).join('') +
        (goods.length ? '<span class="pick-good">✓ ' + goods.length + ' done well</span>' : '') +
        '<button type="button" class="link-btn" data-change="1">Change</button>';
      return;
    }

    function item(x, top) {
      var on = !!state.picks[x.k];
      return '<label class="suggest-item' + (on ? ' picked' : '') + (x.n ? '' : ' practice') + '" data-preview="' + x.k + '" style="' + sv(x.k) + '">' +
        '<input type="checkbox" data-pick="' + x.k + '"' + (on ? ' checked' : '') + '>' +
        '<span class="si-body"><span class="si-head">' + chip(x.k) +
        '<strong>' + esc(SKILLS[x.k].name) + '</strong>' +
        '<span class="si-count">' + (x.n ? places(x.n) : 'practice only') + '</span>' +
        (top ? '<span class="si-top">Most frequent</span>' : '') + '</span>' +
        '<span class="si-why">' + esc(rationaleFor(x.k)) + '</span></span></label>';
    }

    var picked = list.filter(function (x) { return state.picks[x.k]; }).length;
    var h = '<h2>What we found in your draft</h2>';
    if (goods.length) h += '<div class="good-box"><h3>What\'s working well</h3>' + goodList(goods) + '</div>';
    h += '<h3 class="si-title">Suggestions to consider</h3>';
    h += found.length
      ? '<p class="muted">Choose the suggestions you\'d like to investigate. Hover over one to see where it is in your draft. You can change your choice later.</p>'
      : '<p class="muted">We didn\'t notice these patterns in your draft. You can still choose a lesson to practise.</p>';
    h += '<div class="si-list">' + found.map(function (x, i) { return item(x, i === 0 && found.length > 1 && x.n > found[1].n); }).join('') + '</div>';
    if (practice.length && found.length) h += '<div class="si-sub">Not noticed in your draft, available as practice</div>';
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
    state.on = {};
    order.forEach(function (k) { state.on[k] = true; });
    state.tab = order[0];
    renderAll();
    if (window.innerWidth < 1100) $('suggest').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function reopenSuggestions() {
    state.doc.chosen = false;
    renderAll();
  }

  // ---------- Render: lessons ----------

  function renderTabs() {
    var tab = activeTab();
    $('tabs').hidden = !working();
    if (!working()) { $('tabs').innerHTML = ''; return; }
    $('tabs').innerHTML = suggestionList().filter(function (x) { return state.on[x.k]; }).map(function (x) {
      return '<button type="button" role="tab" class="tab" style="' + sv(x.k) + '" data-tab="' + x.k + '" aria-selected="' + (tab === x.k) + '">' + SKILLS[x.k].tab + ' · ' + x.n + '</button>';
    }).join('');
  }

  // Hand-written lessons (HTML allowed) or AI-generated ones (plain text, escaped).
  function lessonKey(k) { return k + '|' + ctxKey(); }

  function lessonFor(k) {
    if (LESSONS[k]) return { L: LESSONS[k], html: true };
    var g = state.lessons[lessonKey(k)];
    return g && g.status === 'done' ? { L: g.lesson, html: false } : null;
  }

  function convertLesson(k, raw) {
    return {
      generated: true,
      kicker: 'Mini-lesson · ' + SKILLS[k].group + (ctxText() ? ' · for ' + ctxText() : ''),
      title: raw.title,
      intro: raw.intro,
      why: raw.why,
      compareLabels: raw.compare.labels,
      compare: raw.compare.rows,
      stepsTitle: raw.stepsTitle || 'How to do it',
      steps: raw.steps.map(function (s) { return [s.head, s.text]; }),
      watch: raw.watch,
      activity: {
        title: raw.activity.title,
        task: raw.activity.task,
        items: raw.activity.items.map(function (it, i) { return { id: k + '_' + i, prompt: it.prompt, ph: it.placeholder || '' }; }),
        answers: raw.activity.answers
      },
      yours: raw.yours || 'You might look again at the places marked in your draft with this in mind.',
      reflect: raw.reflect || 'Reflect: what will you look out for next time you write?'
    };
  }

  function loadLesson(k) {
    var lk = lessonKey(k);
    var cur = state.lessons[lk];
    if (cur && cur.status !== 'error') return;
    var key = 'draftlab-lesson-v2-' + lk;
    try {
      var cached = sessionStorage.getItem(key);
      if (cached) { state.lessons[lk] = { status: 'done', lesson: convertLesson(k, JSON.parse(cached)) }; return; }
    } catch (e) { /* storage unavailable */ }
    state.lessons[lk] = { status: 'loading' };
    var c = docCtx();
    postJSON(API_LESSON, { skill: k, subject: c.subject, genre: c.genre })
      .then(function (res) {
        state.lessons[lk] = { status: 'done', lesson: convertLesson(k, res.lesson) };
        try { sessionStorage.setItem(key, JSON.stringify(res.lesson)); } catch (e) { /* ignore */ }
      })
      .catch(function () { state.lessons[lk] = { status: 'error' }; })
      .then(function () { if (activeTab() === k && lessonKey(k) === lk) renderLesson(); });
  }

  // "In your discipline": a short AI note added to the hand-written lessons.
  function loadNote(k) {
    if (!ctxKnown()) return;
    var lk = lessonKey(k);
    var cur = state.notes[lk];
    if (cur && cur.status !== 'error') return;
    var key = 'draftlab-note-v1-' + lk;
    try {
      var cached = sessionStorage.getItem(key);
      if (cached !== null) { state.notes[lk] = { status: 'done', note: cached }; return; }
    } catch (e) { /* storage unavailable */ }
    state.notes[lk] = { status: 'loading' };
    var c = docCtx();
    postJSON(API_LESSON, { skill: k, subject: c.subject, genre: c.genre, note: true })
      .then(function (res) {
        state.notes[lk] = { status: 'done', note: res.note || '' };
        try { sessionStorage.setItem(key, res.note || ''); } catch (e) { /* ignore */ }
      })
      .catch(function () { state.notes[lk] = { status: 'error' }; })
      .then(function () { if (activeTab() === k && lessonKey(k) === lk) renderLesson(); });
  }

  function noteBox(k) {
    if (!ctxKnown()) return '';
    loadNote(k);
    var n = state.notes[lessonKey(k)];
    if (!n || n.status === 'error') return '';
    if (n.status === 'loading') return '<div class="field-note loading"><span class="spinner" aria-hidden="true"></span>Adding a note for ' + esc(ctxText()) + '…</div>';
    if (!n.note) return '';
    return '<div class="field-note" style="' + sv(k) + '"><div class="fn-label">In your discipline</div><p>' + esc(n.note) + '</p>' +
      '<div class="fn-meta">' + esc(ctxText()) + ' · written by AI. Conventions vary, so check your module guidance.</div></div>';
  }

  function whyBox(tab) {
    var first = spotsFor(tab)[0];
    return '<div class="why-box" style="' + sv(tab) + '"><div class="why-label">Why this lesson?</div><p>' + esc(rationaleFor(tab)) + '</p>' +
      (first ? '<button type="button" class="why-btn" data-goto="spot-' + tab + '-' + first.n + '">Show me in my draft</button>' : '') + '</div>';
  }

  function yoursBox(tab, L, f) {
    var spots = spotsFor(tab), goods = goodFor(tab);
    var h = '<div class="yours"><h3>Now look at your draft</h3>';
    if (spots.length) {
      h += '<p>' + f(L ? L.yours : 'While this lesson is being written, you might look again at these places.') + '</p>';
      spots.forEach(function (sp) {
        h += '<label class="check spot"><input type="checkbox" style="accent-color:' + SKILLS[tab].c + '">' +
          '<span><strong>' + SKILLS[tab].letter + sp.n + '</strong> “' + esc(shorten(sp.t, 70)) + '”' +
          (sp.q ? '<span class="spot-q">' + esc(sp.q) + '</span>' : '') + '</span>' +
          '<button type="button" class="show-link" data-goto="spot-' + tab + '-' + sp.n + '" aria-label="Show ' + SKILLS[tab].letter + sp.n + ' in my draft">Show</button></label>';
      });
    } else {
      h += '<p>We didn\'t notice this pattern in your draft. The practice above is still worth a go, and you can check your next draft.</p>';
    }
    if (goods.length) h += '<div class="done-well"><h4>Done well</h4>' + goodList(goods) + '</div>';
    return h + '</div>';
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
    if (!tab) { el.innerHTML = '<div class="lesson-empty">Choose a suggestion to see its mini-lesson.</div>'; return; }

    var got = lessonFor(tab);
    var h = whyBox(tab);
    if (!got) {
      loadLesson(tab);
      got = lessonFor(tab); // may have come from the session cache
    }
    if (!got) {
      var st = state.lessons[tab];
      h += st && st.status === 'error'
        ? '<div class="lesson-wait">Sorry, we couldn\'t write this lesson just now. <button type="button" class="btn btn-ghost" data-relesson="' + tab + '" style="min-height:36px;margin-left:6px">Try again</button></div>'
        : '<div class="lesson-wait"><span class="spinner" aria-hidden="true"></span>Writing a mini-lesson on ' + esc(SKILLS[tab].name.toLowerCase()) + '. This can take up to 30 seconds.</div>';
      h += yoursBox(tab, null, esc);
      el.className = 'lesson';
      el.innerHTML = h;
      return;
    }

    var L = got.L;
    var f = got.html ? function (x) { return x; } : esc;
    var color = SKILLS[tab].c;
    h += '<div><div class="lk" style="color:' + SKILLS[tab].d + '">' + f(L.kicker) + '</div>';
    h += '<h2>' + f(L.title) + '</h2>';
    if (L.generated) h += '<p class="gen-note">This lesson was written by AI for Draft Lab and may contain mistakes.</p>';
    h += '<p class="intro-p">' + f(L.intro) + '</p></div>';
    if (got.html) h += noteBox(tab);
    h += '<div><h3>Why it matters</h3><ul>' + L.why.map(function (w) { return '<li>' + f(w) + '</li>'; }).join('') + '</ul></div>';
    h += '<div><h3>Compare</h3><div class="compare" style="' + sv(tab) + '">';
    L.compare.forEach(function (row, i) {
      h += '<div>' + (i === 0 ? '<div class="cl">' + f(L.compareLabels[0]) + '</div>' : '') + f(row[0]) + '</div>';
      h += '<div class="good">' + (i === 0 ? '<div class="cl">' + f(L.compareLabels[1]) + '</div>' : '') + f(row[1]) + '</div>';
    });
    h += '</div></div>';
    h += '<div><h3>' + f(L.stepsTitle) + '</h3><ol class="steps">';
    L.steps.forEach(function (s, i) {
      h += '<li><span class="n" style="background:' + color + '">' + (i + 1) + '</span><span><strong>' + f(s[0]) + '</strong> ' + f(s[1]) + '</span></li>';
    });
    h += '</ol></div>';
    if (L.watch) h += '<div class="watch"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A3F06" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v5M12 16.5v.5"></path></svg><span><strong>Watch out:</strong> ' + f(L.watch) + '</span></div>';

    var A = L.activity;
    var busy = !!state.checking[tab];
    h += '<div class="activity"><h3>' + f(A.title) + '</h3>';
    A.items.forEach(function (it) {
      var v = state.ans[it.id] || '';
      var r = state.fb[it.id] || null;
      var cls = r ? (r[0] === true ? 'ok' : r[0] === false ? 'bad' : 'info') : '';
      h += '<div class="item"><label for="' + it.id + '">' + esc(it.prompt) + '</label>' +
        '<input id="' + it.id + '" data-ans="' + it.id + '" class="' + cls + '" value="' + esc(v) + '"' + (it.ph ? ' placeholder="' + esc(it.ph) + '"' : '') + ' autocomplete="off">' +
        (r ? '<div class="fb ' + cls + '" role="status">' + esc(r[1]) + '</div>' : '') + '</div>';
    });
    h += '<div class="row"><button type="button" class="btn btn-dark" data-check="' + tab + '"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Checking…' : 'Check my answers') + '</button>' +
      '<button type="button" class="btn btn-ghost" style="min-height:40px;font-size:13px" data-reveal="' + tab + '">' + (state.reveal[tab] ? 'Hide suggested answers' : 'Show suggested answers') + '</button></div>';
    if (state.reveal[tab]) h += '<div class="answers">' + A.answers.map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('') + '</div>';
    h += '<p class="small muted">Answers are checked by AI, which can make mistakes.</p></div>';

    h += yoursBox(tab, L, f);
    h += '<label class="reflect"><span>' + f(L.reflect) + '</span><textarea rows="3"></textarea></label>';
    el.className = 'lesson';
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

  // ---------- Checking practice answers ----------
  // Uses Claude via /api/check. If the service can't be reached, hand-written
  // lessons fall back to simple keyword rules; generated ones say so.

  function checkAnswers(k) {
    var got = lessonFor(k);
    if (!got) return;
    var A = got.L.activity;
    var items = A.items.filter(function (it) { return (state.ans[it.id] || '').trim(); });
    items.forEach(function (it) { delete state.fb[it.id]; });
    if (!items.length) { renderLesson(); return; }
    state.checking[k] = true;
    renderLesson();
    var body = { skill: k, items: items.map(function (it) { return { prompt: it.prompt.replace(/^[a-z]\)\s*/, ''), answer: state.ans[it.id] }; }) };
    if (got.L.generated) body.task = A.task;
    body.subject = docCtx().subject;
    body.genre = docCtx().genre;
    postJSON(API_CHECK, body)
      .then(function (res) {
        items.forEach(function (it, i) { var r = res.results[i]; state.fb[it.id] = [r.ok, r.feedback]; });
      })
      .catch(function () {
        items.forEach(function (it) {
          state.fb[it.id] = it.check ? it.check(state.ans[it.id])
            : [null, "We couldn't check this just now. You might compare your answer with the suggested answers."];
        });
      })
      .then(function () {
        state.checking[k] = false;
        renderLesson();
      });
  }

  // ---------- Events ----------

  $('use-sample').addEventListener('click', function () {
    state.ctx = { subject: SAMPLE.ctx.subject, genre: SAMPLE.ctx.genre };
    $('draft-subject').value = SAMPLE.ctx.subject;
    $('draft-genre').value = SAMPLE.ctx.genre;
    showSelect(sampleDoc());
  });

  $('intro-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('draft-text').value;
    if (!text.trim()) {
      $('draft-text').focus();
      $('draft-text').setAttribute('aria-invalid', 'true');
      $('draft-text').placeholder = 'Paste your draft here first, or try the sample draft below.';
      return;
    }
    state.ctx = readCtx('draft-subject', 'draft-genre');
    showSelect(userDoc($('draft-title').value, text));
  });

  // ---------- Step 2 events ----------

  function refocus(sel) { var el = document.querySelector(sel); if (el) el.focus(); }

  $('concerns').addEventListener('change', function (e) {
    var id = e.target.dataset.concern;
    if (!id) return;
    state.concerns[id] = e.target.checked;
    renderSelect();
    refocus('[data-concern="' + id + '"]');
  });

  $('look-list').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.area) state.override[t.dataset.area] = t.checked;
    else if (t.dataset.refine) state.refine[t.dataset.refine] = t.checked;
    else return;
    var sel = t.dataset.area ? '[data-area="' + t.dataset.area + '"]' : '[data-refine="' + t.dataset.refine + '"]';
    renderSelect();
    refocus('#look-list ' + sel);
  });

  $('look-list').addEventListener('click', function (e) {
    if (!e.target.closest('[data-more]')) return;
    state.showMore = !state.showMore;
    renderSelect();
    refocus('#look-list [data-more]');
  });

  $('select-back').addEventListener('click', showIntro);
  $('select-go').addEventListener('click', function () {
    if (!focusList().length || !state.pending) return;
    showWorkspace(state.pending);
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

  $('find').addEventListener('click', function () { runAnalysis(state.doc); });

  // Sidebar ticks choose what the next analysis covers.
  $('focus').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.key) state.focus[t.dataset.key] = t.checked;
    else if (t.dataset.group) CRITERIA[+t.dataset.group].subs.forEach(function (k) { state.focus[k] = t.checked; });
    else if (t.dataset.refine) state.refine[t.dataset.refine] = t.checked;
    else return;
    var d = state.doc;
    if (d && (d.status === 'done' || d.status === 'error')) d.stale = true;
    renderFocus();
    renderDraft();
  });

  function ctxChanged() {
    state.ctx = readCtx('ws-subject', 'ws-genre');
    var d = state.doc;
    if (d && (d.status === 'done' || d.status === 'error')) d.stale = !sameCtx(state.ctx, d.ctx) || d.stale;
    renderFocus();
    renderDraft();
  }
  $('ws-subject').addEventListener('change', ctxChanged);
  $('ws-genre').addEventListener('change', ctxChanged);

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-goodtab],[data-check],[data-reveal],[data-goto],[data-relesson],#load-sample,#retry');
    if (!t) return;
    if (t.id === 'load-sample') { $('use-sample').click(); return; }
    if (t.id === 'retry') { runAnalysis(state.doc); return; }
    if (t.dataset.goto) { e.preventDefault(); goToSpot(t.dataset.goto); return; }
    if (t.dataset.relesson) { state.lessons[lessonKey(t.dataset.relesson)] = null; renderLesson(); return; }
    var k = t.dataset.tab || t.dataset.goodtab;
    if (k) {
      if (!working()) {
        // Before lessons open, a marker adds its aspect to the student's choices.
        if (t.dataset.tab) { state.picks[k] = true; renderSuggest(); }
        if (window.innerWidth < 1100) $('suggest').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (!state.on[k]) return;
      state.tab = k;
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
    paintFocus(k && countSpots(k) ? k : null);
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
