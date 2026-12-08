# Draft Lab (writinglab)

A prototype app that helps university students learn from their own draft writing.

Students add a draft and choose what to focus on (academic style, concision, argumentation and so on). The app highlights places in the draft that are worth a second look, then teaches the skill behind them in a short **mini-lesson**: why it matters, examples compared side by side, how to do it, a practice activity, a checklist for the student's own draft, and a reflection question.

The app never rewrites the student's text. Practice uses new sentences; the student applies the skill to their own writing.

## Screens

1. **Intro**: what the app does, plus a form to paste or upload a draft (or try the sample). Uploads can be Word (.docx), PDF or plain text. The text is extracted in the browser: Word and PDF parsers ([mammoth](https://github.com/mwilliamson/mammoth.js) and [PDF.js](https://mozilla.github.io/pdf.js/)) load from jsDelivr only when such a file is chosen. Older .doc files and scanned PDFs can't be read; the app says so.
2. **My draft**: focus sidebar, the draft with coloured markers, and the mini-lesson panel.

A second mode, **Tutor feedback** (learning from tutors' comments), is planned.

## Run it

It is a static site with no build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

To publish it, enable GitHub Pages for the `main` branch.

## Prototype limits

- Learning points and lessons are hand-written for the sample draft (`app.js`, `SAMPLE` and `LESSONS`). A pasted draft is shown, but not analysed.
- Activity answers are checked with simple keyword rules. In the full version an AI service would return the spots and judge the answers, using the same data shapes.
- Only Noun phrases, Precise vocabulary and Concision are wired up. The other focus areas are placeholders.
