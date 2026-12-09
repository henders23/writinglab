# Draft Lab (writinglab)

A prototype app that helps university students learn from their own draft writing.

Students add a draft and choose what to focus on (academic style, concision, argumentation and so on). The app highlights places in the draft that are worth a second look, then teaches the skill behind them in a short **mini-lesson**: why it matters, examples compared side by side, how to do it, a practice activity, a checklist for the student's own draft, and a reflection question.

The app never rewrites the student's text. Practice uses new sentences; the student applies the skill to their own writing.

## Screens

1. **Intro**: what the app does, plus a form to paste or upload a draft (or try the sample). Uploads can be Word (.docx), PDF or plain text. The text is extracted in the browser: Word and PDF parsers ([mammoth](https://github.com/mwilliamson/mammoth.js) and [PDF.js](https://mozilla.github.io/pdf.js/)) load from jsDelivr only when such a file is chosen. Older .doc files and scanned PDFs can't be read; the app says so.
2. **My draft**: focus sidebar, the draft with coloured markers, and the mini-lesson panel.

A second mode, **Tutor feedback** (learning from tutors' comments), is planned.

## Run it

It is deployed on Vercel, which builds every push to `main`. There is no build step: static files plus two functions in `api/`.

To run it locally with the AI functions, use the Vercel CLI (`vercel dev`) with `ANTHROPIC_API_KEY` set. Opening `index.html` directly also works, but without AI analysis.

## AI analysis (Anthropic API)

Two serverless functions in `api/` call Claude. The API key lives only on the server.

- `POST /api/analyse` finds places in a student's draft for each skill (noun phrases, precise vocabulary, concision). Each spot is an exact quote plus one guiding question. Claude is told never to rewrite the student's words, and quotes that don't appear in the draft are discarded.
- `POST /api/check` judges answers to the practice activities and gives short feedback with a hint, not the full answer.

Setup on Vercel: Project › Settings › Environment Variables

| Name | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | your key (required) |
| `ANTHROPIC_MODEL` | optional: model for draft analysis, default `claude-sonnet-5-5` |
| `ANTHROPIC_CHECK_MODEL` | optional: model for checking practice answers, default `claude-haiku-5-5` |

Draft analysis uses Sonnet because it needs careful judgement; checking short practice answers is simpler, so it uses the faster, cheaper Haiku. Redeploy after adding or changing a variable.

Without a key, the app still runs. The sample draft works, a student's own draft shows a "not set up yet" message, and practice answers are checked with simple keyword rules.

## Prototype limits

- The mini-lessons themselves are hand-written (`LESSONS` in `app.js`). The AI finds examples in the student's draft and judges practice answers.
- Only Noun phrases, Precise vocabulary and Concision are wired up. The other focus areas are placeholders.
- The API endpoints are public, so anyone with the link can use your API credits. Add a sign-in or an access code before sharing widely.
- Drafts are sent to Anthropic for analysis and aren't stored by the app.
