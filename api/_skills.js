// The aspects of academic writing Draft Lab can give feedback on.
// Shared by /api/analyse, /api/lesson and /api/check.

'use strict';

var SKILLS = {
  np: {
    name: 'Noun phrases',
    look: 'Noun phrases (nominalisation): places where an event or action is expressed as a full clause (someone does something, often introduced by when / because / if) that an academic writer would more typically compress into a noun phrase (e.g. "when prices rise quickly" -> "a rapid rise in prices").',
    task: 'Rewrite the sentence so that the action in the clause becomes a noun phrase (nominalisation), e.g. "When prices rise quickly, families struggle" -> "A rapid rise in prices places pressure on families."'
  },
  pv: {
    name: 'Precise vocabulary',
    look: 'Precise vocabulary: vague or informal words and quantities that leave the reader guessing, such as thing(s), stuff, lots of, a lot of, big, good, bad, get, very, really, nice.',
    task: 'Rewrite the sentence, replacing the vague word(s) (a lot of, things, big, etc.) with precise academic vocabulary.'
  },
  hd: {
    name: 'Hedging',
    look: 'Hedging: claims stated with more certainty than the evidence allows (always, never, proves, everyone, definitely, clearly), or, less often, claims hedged so heavily that the point is lost. Good hedging uses may, might, could, suggests, tends to, appears to, likely.'
  },
  wv: {
    name: "Writer's voice",
    look: "Writer's voice: places where the writer's own position is unclear or hidden behind summary, where personal opinion is stated in an unsupported or overly informal way (\"In my opinion\", \"I think\", \"I feel\"), or where it is unclear whose view is being presented (the writer's or a source's)."
  },
  cv: {
    name: 'Concision',
    look: 'Concision: wordy phrases that could be one or two words (in order to, due to the fact that, and this means that), repetition or redundancy (final outcome, small in size, the same as theirs), and empty openers (It is important to note that…, There are many…).',
    task: 'Rewrite the sentence more concisely, removing wordy phrases, repetition and empty openers without losing meaning.',
    refine: {
      wordy: 'wordy phrases that could be one or two words',
      repetition: 'repetition and redundancy',
      openers: 'empty openers (It is important to note that…, There are…)'
    }
  },
  ar: {
    name: 'Argumentation',
    look: 'Argumentation: claims without a reason or evidence, a missing or unclear overall position, counter-arguments that are ignored or not responded to, and conclusions that do not follow from what came before.'
  },
  co: {
    name: 'Cohesion and flow',
    look: 'Cohesion and flow: jumps between ideas with no link, linking words that are missing, repeated or misused (Also, And, So at sentence starts; However used without a contrast), and unclear reference words (this, it, they) whose meaning the reader has to guess.'
  },
  so: {
    name: 'Use of sources',
    look: 'Use of sources: claims that need a source but have none ("researchers think", "studies show"), sources that are mentioned but not integrated or evaluated, and over-reliance on description of sources instead of using them to support a point.'
  },
  ps: {
    name: 'Paragraph structure',
    look: 'Paragraph structure: paragraphs without a clear topic sentence, paragraphs that cover more than one main idea, missing development (a point made but not explained or supported), and paragraphs that end without connecting back to the argument. Quote the words where the issue shows, e.g. the opening or closing words of the paragraph.'
  }
};

module.exports = SKILLS;
