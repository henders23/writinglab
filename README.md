# Draft Lab (writinglab)

A prototype app that helps university students learn from their own draft writing.

Students add a draft and choose what to focus on (academic style, concision, argumentation and so on). The app notes what is working well, highlights places in the draft that are worth a second look, then teaches the skill behind them in a short **mini-lesson**: why it matters, examples compared side by side, how to do it, a practice activity, a checklist for the student's own draft, and a reflection question.

The app never rewrites the student's text. Practice uses new sentences; the student applies the skill to their own writing.

## Screens

1. **Intro**: what the app does, plus a form to paste or upload a draft (or try the sample). Uploads can be Word (.docx), PDF or plain text. The text is extracted in the browser: Word and PDF parsers ([mammoth](https://github.com/mwilliamson/mammoth.js) and [PDF.js](https://mozilla.github.io/pdf.js/)) load from jsDelivr only when such a file is chosen. Older .doc files and scanned PDFs can't be read; the app says so.
2. **What are you unsure about in this draft?**: the student ticks plain-language worries ("It doesn't sound academic enough", "It's too long, or wordy", "My argument isn't clear", "I'm not sure I'm using sources well", or "I don't know. Suggest something for me"). A "We'll look at" panel shows the areas each worry maps to; students can untick any, or add others via "Add another area". Nothing is pre-selected.
3. **My draft**: the analysis. Sidebar (subject, type of writing and areas, all editable), the draft with coloured markers, "What we found", and the mini-lessons.

A second mode, **Tutor feedback** (learning from tutors' comments), is planned.

## Run it

It is deployed on Vercel, which builds every push to `main`. There is no build step: static files plus three functions in `api/`.

To run it locally with the AI functions, use the Vercel CLI (`vercel dev`) with `ANTHROPIC_API_KEY` set. Opening `index.html` directly also works, but without AI analysis.

## What students can get feedback on

Students choose the aspects they want on the "What are you unsure about?" screen (and can change them later in the **Focus on** sidebar):

| Group | Aspects | Lesson |
| --- | --- | --- |
| Academic style | Noun phrases, Precise vocabulary | hand-written |
| | Hedging, Writer's voice | written by Claude |
| Concision | Concision (with wordy phrases, repetition and empty openers as optional focuses) | hand-written |
| | Argumentation, Cohesion and flow, Use of sources, Paragraph structure | written by Claude |

After analysis, "What we found" shows **what's working well** (specific strengths anchored in the student's words) and **suggestions to consider** (each with how many places it affects and a tentative "why"). Students choose which suggestions to investigate; each one opens a mini-lesson, with the relevant places circled in the draft.

The sample draft has hand-written feedback for the three default aspects, so it works without the API. Ticking any other aspect sends it to Claude.

## Subject and type of writing

Students can give their **subject** (free text, with suggestions) and **type of writing** (essay, lab or research report, reflective writing, case study, literature review, dissertation or thesis chapter, or not sure). Both can be changed later in the sidebar.

They shape the feedback: Claude judges the draft against the conventions typical of that field and genre (first person, hedging, citation practice, reporting verbs, noun-phrase density, structure), says so tentatively, defers to module guidance, and doesn't flag the field's technical terms. Strengths can name a convention handled well. AI-written lessons draw their examples and practice from the student's field, and hand-written lessons gain a short AI-written "In your discipline" note. Lessons and notes are cached per aspect, subject and type.

## AI analysis (Anthropic API)

Three serverless functions in `api/` call Claude. The API key lives only on the server; aspect definitions are shared in `api/_skills.js`, and subject and type handling in `api/_context.js`.

- `POST /api/analyse` gives feedback on the chosen aspects: places worth a second look (an exact quote plus a guiding question), strengths (a quote plus what works), and a tentatively worded rationale per aspect. Claude is told never to rewrite the student's words, and quotes that don't appear in the draft are discarded.
- `POST /api/lesson` writes a mini-lesson (or, with `note: true`, a short discipline note for a hand-written lesson) in the same format as the hand-written ones, for aspects without one. It never sees the student's draft. Lessons are cached in the browser for the session.
- `POST /api/check` judges answers to the practice activities and gives short feedback with a hint, not the full answer.

Setup on Vercel: Project › Settings › Environment Variables

| Name | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | your key (required) |
| `ANTHROPIC_MODEL` | optional: model for analysis and lessons, default `claude-sonnet-5-5` |
| `ANTHROPIC_CHECK_MODEL` | optional: model for checking practice answers, default `claude-haiku-5-5` |

Analysis and lesson writing use Sonnet because they need careful judgement; checking short practice answers is simpler, so it uses the faster, cheaper Haiku. Redeploy after adding or changing a variable.

Without a key, the app still runs: the sample draft works for the default aspects, other requests show a "not set up yet" message, and hand-written practice answers are checked with simple keyword rules.

## Health warning

The intro screen and a banner on the draft screen say that AI can make mistakes and that all feedback, comments and lessons are for information only. AI-written lessons and AI-checked answers carry their own short notes.

## Prototype limits

- The API endpoints are public, so anyone with the link can use your API credits. Add a sign-in or an access code before sharing widely.
- Drafts are sent to Anthropic for analysis and aren't stored by the app.
- The Tutor feedback mode is not built yet.
